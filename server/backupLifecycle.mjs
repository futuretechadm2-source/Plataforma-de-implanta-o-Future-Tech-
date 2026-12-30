/** True when an upload has reached or passed its expiry instant. */
export function isUploadExpired(expiresAt, now = Date.now()) {
  const expiry = expiresAt instanceof Date ? expiresAt.getTime() : Number(expiresAt);
  return !Number.isFinite(expiry) || expiry <= now;
}

/** Only completed artifacts may be downloaded or selected for recovery. */
export function isAvailableBackupStatus(status) {
  return status === 'atual' || status === 'arquivada';
}
