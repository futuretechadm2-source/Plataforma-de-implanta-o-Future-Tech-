export function operationalLog(
  level: "info" | "warn" | "error",
  event: string,
  fields?: Record<string, string | number | undefined>,
): Record<string, string | number>;
