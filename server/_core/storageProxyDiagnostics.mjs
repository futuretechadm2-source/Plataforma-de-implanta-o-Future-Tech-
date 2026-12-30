const isHttpStatus = value => Number.isInteger(value) && value >= 100 && value <= 599;

/** Build a diagnostic without including provider response bodies or request details. */
export function storageProxyDiagnostic(status) {
  return isHttpStatus(status)
    ? `upstream request failed (HTTP ${status})`
    : "upstream request failed";
}
