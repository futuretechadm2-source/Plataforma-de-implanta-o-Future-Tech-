import { isSafePrivateStorageKey, isSafeSignedStorageUrl, isSafeStorageRelativePath } from "./_core/storageSecurity.mjs";
// Helpers for Manus managed object storage. Credentials remain server-side.
import { ENV } from "./_core/env";

function getForgeConfig() {
  const forgeUrl = ENV.forgeApiUrl;
  const forgeKey = ENV.forgeApiKey;
  if (!forgeUrl || !forgeKey) throw new Error("Storage config missing: set MANUS_API_URL and MANUS_API_KEY on the server");
  return { forgeUrl: forgeUrl.replace(/\/+$/, ""), forgeKey };
}
function normalizeKey(relKey: string): string { return relKey.replace(/^\/+/, ""); }
function uniqueKey(path: string, prefix: "public" | "private") {
  if (!isSafeStorageRelativePath(path)) throw new Error("Invalid storage path");
  const clean = normalizeKey(path);
  const slash = clean.lastIndexOf("/");
  const dir = slash >= 0 ? clean.slice(0, slash + 1) : "";
  const file = slash >= 0 ? clean.slice(slash + 1) : clean;
  const dot = file.lastIndexOf(".");
  const stem = dot > 0 ? file.slice(0, dot) : file;
  const ext = dot > 0 ? file.slice(dot) : "";
  const suffix = crypto.randomUUID().replaceAll("-", "").slice(0, 8);
  return `${prefix}/${dir}${stem}_${suffix}${ext}`;
}
async function put(path: string, body: string | Buffer | Uint8Array, contentType: string, visibility: "public" | "private") {
  const { forgeUrl, forgeKey } = getForgeConfig();
  const key = uniqueKey(path, visibility);
  const endpoint = new URL("v1/storage/presign/put", forgeUrl + "/");
  endpoint.searchParams.set("path", key);
  const signed = await fetch(endpoint, { headers: { Authorization: `Bearer ${forgeKey}` } });
  if (!signed.ok) throw new Error(`Storage presign failed (${signed.status})`);
  const json = await signed.json() as { url?: unknown };
  if (typeof json.url !== "string" || !isSafeSignedStorageUrl(json.url)) throw new Error("Storage did not return a safe HTTPS upload URL");
  const payload = new Blob([typeof body === "string" ? body : new Uint8Array(body)]);
  const upload = await fetch(json.url, { method: "PUT", body: payload, headers: { "Content-Type": contentType } });
  if (!upload.ok) throw new Error(`Storage upload failed (${upload.status})`);
  return visibility === "public" ? { key, url: `/manus-storage/${key}` } : { key };
}
export async function storagePutPublic(path: string, body: string | Buffer | Uint8Array, contentType: string) {
  return put(path, body, contentType, "public") as Promise<{ key: string; url: string }>;
}
export async function storagePutPrivate(path: string, body: string | Buffer | Uint8Array, contentType: string) {
  return put(path, body, contentType, "private") as Promise<{ key: string }>;
}
export async function createPrivateUploadUrl(relKey: string): Promise<string> {
  const {forgeUrl,forgeKey}=getForgeConfig();
  const key=normalizeKey(relKey);
  if(!isSafePrivateStorageKey(key)||/[^\x20-\x7E]/.test(key)) throw new Error("Invalid private storage key");
  const endpoint=new URL("v1/storage/presign/put",forgeUrl+"/");endpoint.searchParams.set("path",key);
  const response=await fetch(endpoint,{headers:{Authorization:`Bearer ${forgeKey}`}});
  if(!response.ok) throw new Error(`Storage presign failed (${response.status})`);
  const body=await response.json() as {url?:unknown};
  if(typeof body.url!=="string" || !isSafeSignedStorageUrl(body.url))throw new Error("Storage did not return a safe HTTPS upload URL");
  return body.url;
}
/** Issue a short-lived download URL; callers must authorize access first. */
export async function storageGetSignedUrl(relKey:string,expiresSeconds=300):Promise<string>{
 const {forgeUrl,forgeKey}=getForgeConfig();const key=normalizeKey(relKey);if(!isSafePrivateStorageKey(key))throw new Error("Valid private key required");
 const endpoint=new URL("v1/storage/presign/get",forgeUrl+"/");endpoint.searchParams.set("path",key);endpoint.searchParams.set("expires",String(Math.min(3600,Math.max(60,Math.floor(expiresSeconds)))));
 const response=await fetch(endpoint,{headers:{Authorization:`Bearer ${forgeKey}`}});if(!response.ok)throw new Error(`Storage signed URL failed (${response.status})`);const body=await response.json() as {url?:unknown};if(typeof body.url!=="string" || !isSafeSignedStorageUrl(body.url))throw new Error("Storage did not return a safe HTTPS download URL");return body.url;
}

/** Confirm that a private upload really reached object storage before the database marks it current.
 * A one-byte range avoids downloading large customer backups through the application server.
 */
export async function verifyPrivateObject(relKey: string, expectedSize: number): Promise<boolean> {
  if (!Number.isSafeInteger(expectedSize) || expectedSize <= 0) return false;
  const signedUrl = await storageGetSignedUrl(relKey, 120);
  const response = await fetch(signedUrl, { headers: { Range: "bytes=0-0" } });
  try {
    if (!response.ok) return false;
    const contentRange = response.headers.get("content-range");
    let actualSize: number | undefined;
    if (contentRange) {
      const match = contentRange.match(/^bytes\s+\d+-\d+\/(\d+)$/i);
      if (match) actualSize = Number(match[1]);
    }
    if (actualSize === undefined) {
      const length = response.headers.get("content-length");
      if (length && response.status === 200) actualSize = Number(length);
    }
    return actualSize === expectedSize;
  } finally {
    await response.body?.cancel().catch(() => undefined);
  }
}
