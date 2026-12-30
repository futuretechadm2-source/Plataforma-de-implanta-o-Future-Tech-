export type PreventiveCheck = {
  deploymentId: number;
  success: number;
  responseTimeMs: number | null;
  checkedAt: Date | string;
  customerName: string;
  productName: string;
  environment: string;
};

export type PreventiveAlert = {
  deploymentId: number;
  status: string;
  openedAt: Date | string;
  customerName: string;
  productName: string;
  environment: string;
};

const percentile = (values: number[], p: number) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * p) - 1)];
};

const stats = (checks: PreventiveCheck[]) => {
  const times = checks
    .map(row => row.responseTimeMs)
    .filter((value): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0);
  const failures = checks.filter(row => row.success !== 1).length;
  return {
    checks: checks.length,
    failures,
    failureRate: checks.length ? Math.round((failures / checks.length) * 1000) / 10 : null,
    p95ResponseMs: percentile(times, 0.95),
  };
};

/** Rule-based trend flags, not an ML forecast or an SLA calculation. */
export function buildPreventiveInsights(
  checks: PreventiveCheck[],
  alerts: PreventiveAlert[],
  now = new Date(),
) {
  const currentStart = now.getTime() - 30 * 24 * 60 * 60 * 1000;
  const previousStart = now.getTime() - 60 * 24 * 60 * 60 * 1000;
  const currentChecks = checks.filter(row => new Date(row.checkedAt).getTime() >= currentStart);
  const previousChecks = checks.filter(row => {
    const timestamp = new Date(row.checkedAt).getTime();
    return timestamp >= previousStart && timestamp < currentStart;
  });
  const currentAlerts = alerts.filter(row => new Date(row.openedAt).getTime() >= currentStart);
  const ids = new Set([...currentChecks, ...previousChecks, ...currentAlerts].map(row => row.deploymentId));
  const insights = [...ids].map(deploymentId => {
    const recent = currentChecks.filter(row => row.deploymentId === deploymentId);
    const previous = previousChecks.filter(row => row.deploymentId === deploymentId);
    const alertRows = currentAlerts.filter(row => row.deploymentId === deploymentId);
    const current = stats(recent);
    const prior = stats(previous);
    const source = recent[0] || previous[0] || alertRows[0];
    const signals: string[] = [];
    if (current.checks >= 3 && current.failureRate !== null && current.failureRate >= 30) {
      signals.push(`Taxa de falha recente elevada (${current.failureRate.toFixed(1)}%).`);
    }
    if (current.checks >= 3 && prior.checks >= 3 && current.failureRate !== null && prior.failureRate !== null && current.failureRate - prior.failureRate >= 15) {
      signals.push(`Taxa de falha aumentou ${Math.round((current.failureRate - prior.failureRate) * 10) / 10} pontos percentuais em relação aos 30 dias anteriores.`);
    }
    if (current.p95ResponseMs !== null && prior.p95ResponseMs !== null && current.p95ResponseMs >= prior.p95ResponseMs * 1.5 && current.p95ResponseMs - prior.p95ResponseMs >= 100) {
      signals.push(`P95 de resposta aumentou de ${prior.p95ResponseMs} ms para ${current.p95ResponseMs} ms.`);
    }
    if (alertRows.filter(row => row.status === "aberto").length >= 2) {
      signals.push(`${alertRows.filter(row => row.status === "aberto").length} alertas permanecem abertos no período.`);
    }
    const level = signals.length >= 2 ? "prioridade_alta" : signals.length === 1 ? "atencao" : "sem_sinal";
    return {
      deploymentId,
      customerName: source.customerName,
      productName: source.productName,
      environment: source.environment,
      level,
      signals,
      current,
      previous: prior,
      openAlerts: alertRows.filter(row => row.status === "aberto").length,
      sampleSufficient: current.checks >= 3 && prior.checks >= 3,
    };
  }).sort((a, b) => {
    const rank = (level: string) => level === "prioridade_alta" ? 0 : level === "atencao" ? 1 : 2;
    return rank(a.level) - rank(b.level) || b.current.failures - a.current.failures;
  }).slice(0, 20);
  return {
    periodDays: 30,
    comparisonDays: 30,
    generatedAt: now,
    methodology: "Regras transparentes sobre registros existentes. Não é previsão estatística, garantia de falha ou SLA.",
    deploymentsAnalyzed: insights.length,
    highPriorityCount: insights.filter(row => row.level === "prioridade_alta").length,
    attentionCount: insights.filter(row => row.level === "atencao").length,
    insufficientSampleCount: insights.filter(row => !row.sampleSufficient).length,
    insights,
  };
}
