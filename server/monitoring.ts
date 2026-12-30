import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { and, desc, eq, inArray, lt } from "drizzle-orm";
import { deployments, monitoringAlerts, monitoringChecks } from "../drizzle/schema";
import { getDb } from "./db";

type Db = NonNullable<Awaited<ReturnType<typeof getDb>>>;
function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
    (a === 192 && (b === 0 || b === 2)) || (a === 198 && (b === 18 || b === 19 || b === 51)) ||
    (a === 203 && b === 0);
}

function isPrivateAddress(address: string): boolean {
  const version = isIP(address);
  if (version === 4) return isPrivateIpv4(address);
  if (version === 6) {
    const normalized = address.toLowerCase();
    return normalized === "::" || normalized === "::1" || normalized.startsWith("fc") ||
      normalized.startsWith("fd") || normalized.startsWith("fe8") ||
      normalized.startsWith("fe9") || normalized.startsWith("fea") ||
      normalized.startsWith("feb") || normalized.startsWith("ff") || normalized.startsWith("2001:db8:") ||
      (normalized.startsWith("::ffff:") && isPrivateIpv4(normalized.slice(7).split(":").join(".")));
  }
  return true;
}

async function assertPublicHttpsEndpoint(raw: string): Promise<URL> {
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("O endpoint precisa ser HTTPS e não pode conter credenciais, query string ou fragmento na URL.");
  }
  const normalizedHost = url.hostname.toLowerCase().replace(/\.$/, "");
  if (normalizedHost === "localhost" || normalizedHost.endsWith(".localhost") || normalizedHost.endsWith(".local")) {
    throw new Error("Host local não permitido para monitoramento externo.");
  }
  const hostname = url.hostname.replace(/^\[|\]$/g, "");
  const normalizedHostname = hostname.toLowerCase();
  const addresses = isIP(hostname)
    ? [{ address: hostname }]
    : await lookup(normalizedHostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some(item => isPrivateAddress(item.address))) {
    throw new Error("O endpoint resolve para um endereço de rede privada ou não permitido.");
  }
  return url;
}

export async function performHttpCheck(endpoint: string): Promise<{
  success: boolean; httpStatus: number | null; responseTimeMs: number; errorMessage: string | null;
}> {
  const started = Date.now();
  try {
    await assertPublicHttpsEndpoint(endpoint);
    const response = await fetch(endpoint, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
      headers: { accept: "application/health+json, application/json, text/plain;q=0.9, */*;q=0.1", "user-agent": "FutureTechnologies-Monitor/1.0" },
    });
    const elapsed = Date.now() - started;
    await response.body?.cancel().catch(() => undefined);
    if (response.status >= 300 && response.status < 400) {
      return { success: false, httpStatus: response.status, responseTimeMs: elapsed, errorMessage: "Redirecionamento não permitido no health check." };
    }
    return {
      success: response.status >= 200 && response.status < 300,
      httpStatus: response.status,
      responseTimeMs: elapsed,
      errorMessage: response.status >= 200 && response.status < 300 ? null : `Endpoint respondeu HTTP ${response.status}.`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha de conexão.";
    return { success: false, httpStatus: null, responseTimeMs: Date.now() - started, errorMessage: message.slice(0, 500) };
  }
}

export async function checkDeployment(deploymentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível.");
  const [deployment] = await db.select().from(deployments).where(eq(deployments.id, deploymentId)).limit(1);
  if (!deployment) throw new Error("Implantação não encontrada.");
  if (deployment.status !== "ativa" || deployment.monitoringMethod !== "health_endpoint" || !deployment.monitoringEndpoint || deployment.health === "manutencao") {
    throw new Error("Implantação não está configurada para health check HTTPS.");
  }
  const result = await performHttpCheck(deployment.monitoringEndpoint);
  const checkedAt = new Date();
  const recorded = await db.transaction(async tx => {
    const [current] = await tx.select({
      status: deployments.status,
      monitoringMethod: deployments.monitoringMethod,
      monitoringEndpoint: deployments.monitoringEndpoint,
      health: deployments.health,
    }).from(deployments).where(eq(deployments.id, deploymentId)).for("update");
    if (!current || current.status !== "ativa" || current.monitoringMethod !== "health_endpoint" ||
      current.monitoringEndpoint !== deployment.monitoringEndpoint || current.health === "manutencao") {
      return false;
    }
    await tx.insert(monitoringChecks).values({
      deploymentId,
      success: result.success ? 1 : 0,
      httpStatus: result.httpStatus,
      responseTimeMs: result.responseTimeMs,
      errorMessage: result.errorMessage,
      checkedAt,
    });
    const recent = await tx.select({ success: monitoringChecks.success })
      .from(monitoringChecks)
      .where(eq(monitoringChecks.deploymentId, deploymentId))
      .orderBy(desc(monitoringChecks.checkedAt), desc(monitoringChecks.id))
      .limit(deployment.monitoringFailureThreshold);
    const consecutiveFailures = recent.length >= deployment.monitoringFailureThreshold &&
      recent.every(row => row.success === 0);
    const health = result.success ? "operando" : consecutiveFailures ? "indisponivel" : "degradado";
    if (result.success) {
      await tx.update(monitoringAlerts).set({ status: "resolvido", resolvedAt: checkedAt })
        .where(and(eq(monitoringAlerts.deploymentId, deploymentId), eq(monitoringAlerts.status, "aberto")));
    } else {
      const [openAlert] = await tx.select().from(monitoringAlerts)
        .where(and(eq(monitoringAlerts.deploymentId, deploymentId), eq(monitoringAlerts.status, "aberto")))
        .orderBy(desc(monitoringAlerts.openedAt)).limit(1);
      const alertSeverity: "indisponivel" | "degradado" = consecutiveFailures ? "indisponivel" : "degradado";
      const message = result.errorMessage || "O endpoint de saúde não respondeu com HTTP 2xx.";
      if (!openAlert) {
        await tx.insert(monitoringAlerts).values({ deploymentId, severity: alertSeverity, status: "aberto", message, openedAt: checkedAt, lastTriggeredAt: checkedAt });
      } else if (checkedAt.getTime() - new Date(openAlert.lastTriggeredAt).getTime() >= deployment.alertRepeatMinutes * 60_000 || openAlert.severity !== health) {
        await tx.update(monitoringAlerts).set({ severity: alertSeverity, message, lastTriggeredAt: checkedAt })
          .where(eq(monitoringAlerts.id, openAlert.id));
      }
    }
    await tx.update(deployments).set({
      health,
      healthUpdatedAt: checkedAt,
      healthUpdateSource: "monitoramento",
      monitoringStatus: "ativo",
    }).where(eq(deployments.id, deploymentId));
    return true;
  });
  return { deploymentId, ...result, checkedAt, recorded };
}

export async function runDueMonitoringChecks(limit = 20) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível.");
  // Keep the operational history bounded while retaining a useful 90-day window.
  const retentionCutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  await db.delete(monitoringChecks).where(lt(monitoringChecks.checkedAt, retentionCutoff));
  // Resolved alerts are retained for 180 days; open alerts are never removed by retention.
  const resolvedAlertCutoff = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000);
  await db.delete(monitoringAlerts).where(and(
    eq(monitoringAlerts.status, "resolvido"),
    lt(monitoringAlerts.resolvedAt, resolvedAlertCutoff),
  ));

  const rows = await db.select({
    id: deployments.id,
    monitoringEndpoint: deployments.monitoringEndpoint,
    monitoringIntervalMinutes: deployments.monitoringIntervalMinutes,
    monitoringFailureThreshold: deployments.monitoringFailureThreshold,
    monitoringStatus: deployments.monitoringStatus,
    monitoringMethod: deployments.monitoringMethod,
    health: deployments.health,
    healthUpdatedAt: deployments.healthUpdatedAt,
  }).from(deployments).where(and(
    eq(deployments.status, "ativa"),
    eq(deployments.monitoringMethod, "health_endpoint"),
    inArray(deployments.monitoringStatus, ["pendente", "ativo"]),
  )).orderBy(deployments.healthUpdatedAt).limit(1000);

  const now = Date.now();
  const due = rows.filter(row => row.health !== "manutencao" && (!row.healthUpdatedAt ||
    now - new Date(row.healthUpdatedAt).getTime() >= row.monitoringIntervalMinutes * 60_000)).slice(0, Math.min(Math.max(limit, 1), 50));
  const results: Array<{ deploymentId: number; success: boolean; error?: string }> = [];
  for (const row of due) {
    try {
      const result = await checkDeployment(row.id);
      results.push({ deploymentId: row.id, success: result.success });
    } catch (error) {
      results.push({ deploymentId: row.id, success: false, error: error instanceof Error ? error.message : "Falha desconhecida." });
    }
  }
  return { considered: rows.length, due: due.length, processed: results.length, results };
}

export async function getDeploymentMonitoringHistory(db: Db, deploymentId: number, limit = 50) {
  return db.select().from(monitoringChecks)
    .where(eq(monitoringChecks.deploymentId, deploymentId))
    .orderBy(desc(monitoringChecks.checkedAt), desc(monitoringChecks.id))
    .limit(Math.min(Math.max(limit, 1), 200));
}
