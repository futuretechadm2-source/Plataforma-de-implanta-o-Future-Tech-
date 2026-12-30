import { isSafeSignedStorageUrl } from "./storageSecurity.mjs";
import type { Express } from "express";
import { ENV } from "./env";
import { storageProxyDiagnostic } from "./storageProxyDiagnostics.mjs";
import { isStorageGatewayKeyAllowed } from "./storageProxyPath.mjs";

export function registerStorageProxy(app: Express) {
  app.get("/manus-storage/*", async (req, res) => {
    const key = (req.params as Record<string, string>)[0];
    if (!key) {
      res.status(400).send("Missing storage key");
      return;
    }
    if (!isStorageGatewayKeyAllowed(key, process.env.MANUS_STORAGE_GATEWAY_MODE)) {
      res.set("Cache-Control", "no-store");
      res.status(404).send("Not Found");
      return;
    }

    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
    }

    try {
      const forgeUrl = new URL(
        "v1/storage/presign/get",
        ENV.forgeApiUrl.replace(/\/+$/, "") + "/",
      );
      forgeUrl.searchParams.set("path", key);

      const forgeResp = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` },
      });

      if (!forgeResp.ok) {
        // Provider bodies may contain signed URLs, tokens, or internal details.
        // Keep diagnostics to a validated status code only.
        console.error(`[StorageProxy] ${storageProxyDiagnostic(forgeResp.status)}`);
        res.status(502).send("Storage backend error");
        return;
      }

      const { url } = (await forgeResp.json()) as { url: string };
      if (!url || !isSafeSignedStorageUrl(url)) {
        res.status(502).send("Invalid signed URL from backend");
        return;
      }

      res.set("Cache-Control", "no-store");
      res.redirect(307, url);
    } catch {
      // Do not serialize arbitrary fetch/provider errors into application logs.
      console.error(`[StorageProxy] ${storageProxyDiagnostic(undefined)}`);
      res.status(502).send("Storage proxy error");
    }
  });
}
