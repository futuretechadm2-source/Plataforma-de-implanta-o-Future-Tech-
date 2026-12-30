import "dotenv/config";
import express from "express";
import { securityHeaders } from "./securityHeaders.mjs";
import { timingSafeEqual } from "node:crypto";
import { runDueMonitoringChecks } from "../monitoring";
import { operationalLog } from "./operationalLogger.mjs";
import { createHeartbeatJob, listHeartbeatJobs, updateHeartbeatJob } from "./heartbeat";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

const MONITORING_JOB_NAME = "future-technologies-monitoring";

async function ensureMonitoringHeartbeat() {
  const secret = process.env.MONITORING_CALLBACK_SECRET ?? "";
  if (secret.length < 32) {
    console.warn("[Monitoring] Scheduler not configured: set MONITORING_CALLBACK_SECRET (32+ characters).");
    return;
  }
  const job = {
    name: MONITORING_JOB_NAME,
    cron: "0 */5 * * * *",
    path: "/api/scheduled/monitoring-checks",
    method: "POST" as const,
    payload: { secret },
    description: "Verifica endpoints de saúde HTTPS das implantações ativas do Portal Future Technologies.",
  };
  try {
    const existing = await listHeartbeatJobs("", { page: 1, pageSize: 100 });
    const current = existing.jobs.find(item => item.name === MONITORING_JOB_NAME);
    if (current) {
      await updateHeartbeatJob(current.taskUid, {
        cron: job.cron,
        path: job.path,
        method: job.method,
        payload: job.payload,
        description: job.description,
        enable: true,
      }, "");
      console.log("[Monitoring] Heartbeat scheduler reconciled.");
    } else {
      await createHeartbeatJob(job, "");
      console.log("[Monitoring] Heartbeat scheduler created.");
    }
  } catch (error) {
    // Platform errors can include request details; keep startup diagnostics non-sensitive.
    console.warn("[Monitoring] Could not configure heartbeat scheduler; verify platform configuration.");
  }
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.use(securityHeaders);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  // Called by the platform scheduler. The shared secret must be configured as a server-only env var.
  app.post("/api/scheduled/monitoring-checks", async (req, res) => {
    const configuredSecret = process.env.MONITORING_CALLBACK_SECRET ?? "";
    const supplied = req.header("authorization")?.replace(/^Bearer\s+/i, "") ??
      (typeof req.body?.secret === "string" ? req.body.secret : "");
    const expectedBuffer = Buffer.from(configuredSecret);
    const suppliedBuffer = Buffer.from(supplied);
    const authorized = configuredSecret.length >= 32 && expectedBuffer.length === suppliedBuffer.length &&
      timingSafeEqual(expectedBuffer, suppliedBuffer);
    if (!authorized) return res.status(401).json({ error: "Unauthorized" });
    try {
      const startedAt = Date.now();
      const result = await runDueMonitoringChecks(20);
      operationalLog("info", "monitoring.completed", {
        component: "monitoring",
        processed: result.processed,
        succeeded: result.results.filter(item => item.success).length,
        failed: result.results.filter(item => !item.success).length,
        durationMs: Date.now() - startedAt,
      });
      return res.json({ ok: true, ...result });
    } catch (error) {
      operationalLog("error", "monitoring.job_failed", { component: "monitoring" });
      return res.status(500).json({ error: "Monitoring job failed" });
    }
  });
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", () => { console.error("Server failed to bind the configured port."); process.exit(1); });
  server.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on port ${port}`);
    void ensureMonitoringHeartbeat();
  });
}

startServer().catch(() => { console.error("Server startup failed; inspect non-sensitive platform diagnostics."); process.exit(1); });
