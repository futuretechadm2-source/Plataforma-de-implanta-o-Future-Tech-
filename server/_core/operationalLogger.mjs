const ALLOWED_LEVELS = new Set(["info", "warn", "error"]);
const ALLOWED_FIELDS = new Set(["component", "event", "deploymentId", "processed", "succeeded", "failed", "durationMs", "statusCode"]);

export function operationalLog(level, event, fields = {}, sink = console) {
  if (!ALLOWED_LEVELS.has(level)) throw new TypeError("Nível de log inválido.");
  if (typeof event !== "string" || !/^[a-z0-9_.-]{1,80}$/i.test(event)) throw new TypeError("Evento de log inválido.");
  const safe = { timestamp: new Date().toISOString(), level, event };
  for (const [key, value] of Object.entries(fields ?? {})) {
    if (!ALLOWED_FIELDS.has(key)) continue;
    if (typeof value === "string") safe[key] = value.slice(0, 80);
    else if (typeof value === "number" && Number.isFinite(value)) safe[key] = value;
  }
  const line = JSON.stringify(safe);
  const method = level === "error" ? "error" : level === "warn" ? "warn" : "log";
  sink[method](line);
  return safe;
}
