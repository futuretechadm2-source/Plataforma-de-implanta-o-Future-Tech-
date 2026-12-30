/** Validate public proxy paths after repeated decoding to prevent encoded traversal. */
export function isStorageGatewayKeyAllowed(rawKey, modeRaw) {
  if (typeof rawKey !== "string" || !rawKey || rawKey.length > 4096) return false;

  let current = rawKey;
  let stable = false;
  for (let i = 0; i < 8; i++) {
    let decoded;
    try {
      decoded = decodeURIComponent(current);
    } catch {
      return false;
    }

    const cleaned = decoded.replace(/^\/+/, "");
    if (!cleaned || cleaned.includes("\\") || cleaned.includes("\0")) return false;
    const segments = cleaned.split("/");
    if (segments.some(segment => !segment || segment === "." || segment === "..")) return false;
    if (segments.some(segment => /%(?:2e|2f|5c)/i.test(segment))) return false;

    if (decoded === current) {
      current = decoded;
      stable = true;
      break;
    }
    current = decoded;
  }
  if (!stable) return false;

  const normalized = current.replace(/^\/+/, "");
  if (normalized.split("/")[0].toLowerCase() === "private") return false;
  const mode = (modeRaw ?? "").trim();
  if (mode === "" || mode === "legacy_all") return true;
  if (mode === "strict_public_only") return normalized.startsWith("public/");
  return false;
}
