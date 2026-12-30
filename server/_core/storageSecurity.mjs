/** Decode path segments repeatedly so encoded traversal cannot reach storage APIs. */
function hasUnsafePathSegments(rawPath) {
  let current = rawPath;
  let stable = false;
  for (let i = 0; i < 8; i++) {
    let decoded;
    try {
      decoded = decodeURIComponent(current);
    } catch {
      return true;
    }
    if (/[\\\0\r\n]/.test(decoded)) return true;
    const segments = decoded.split('/');
    if (segments.some((segment) => !segment || segment === '.' || segment === '..')) return true;
    // A decoded separator changes the path structure and must be rejected.
    if (segments.some((segment) => segment.includes('\\'))) return true;
    if (decoded === current) {
      stable = true;
      break;
    }
    current = decoded;
  }
  return !stable;
}

/** Validate object keys before they are sent to the storage provider. */
export function isSafePrivateStorageKey(rawKey) {
  if (typeof rawKey !== 'string' || !rawKey.startsWith('private/')) return false;
  if (rawKey.length > 1024 || hasUnsafePathSegments(rawKey)) return false;
  return true;
}

/** Signed URLs are redirects or direct browser destinations: require HTTPS and no embedded credentials. */
export function isSafeSignedStorageUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Validate caller-supplied relative paths before a generated object key is built. */
export function isSafeStorageRelativePath(rawPath) {
  if (typeof rawPath !== 'string' || !rawPath || rawPath.length > 900) return false;
  if (rawPath.startsWith('/') || hasUnsafePathSegments(rawPath)) return false;
  // Relative paths must not introduce an absolute path after decoding either.
  let decoded = rawPath;
  try {
    for (let i = 0; i < 8; i++) {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }
  } catch {
    return false;
  }
  return !decoded.startsWith('/');
}
