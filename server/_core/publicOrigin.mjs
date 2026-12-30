/** Resolve the public origin from proxy headers after validating the authority. */
export function publicOrigin(req) {
  const forwardedHost = req.headers["x-forwarded-host"];
  const rawHost = Array.isArray(forwardedHost)
    ? forwardedHost[0]
    : forwardedHost ?? req.headers.host;
  const host = String(rawHost ?? "").split(",")[0].trim();

  // Host headers are untrusted input. Accept only a hostname (or bracketed
  // IPv6 literal) with an optional numeric port; never allow URL syntax such
  // as credentials, paths, query strings, fragments, or whitespace.
  const hostname = String.raw`(?:localhost|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?))*|\[[0-9a-f:]+\])`;
  const match = new RegExp(`^${hostname}(?::([0-9]{1,5}))?$`, "i").exec(host);
  if (!match) throw new Error("Invalid public host header");
  if (match[1] && (Number(match[1]) < 1 || Number(match[1]) > 65535)) {
    throw new Error("Invalid public host port");
  }

  const protocol = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host) ? "http" : "https";
  const origin = new URL(`${protocol}://${host}`);
  if (origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) {
    throw new Error("Invalid public host authority");
  }
  return origin.origin;
}
