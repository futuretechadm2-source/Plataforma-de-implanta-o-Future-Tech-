import test from "node:test";
import assert from "node:assert/strict";
import { storageProxyDiagnostic } from "./storageProxyDiagnostics.mjs";

test("storage proxy diagnostics expose only a validated HTTP status", () => {
  assert.equal(storageProxyDiagnostic(502), "upstream request failed (HTTP 502)");
  assert.equal(storageProxyDiagnostic(0), "upstream request failed");
  assert.equal(storageProxyDiagnostic("502"), "upstream request failed");
  assert.equal(storageProxyDiagnostic({ status: 502, body: "signed-url-secret" }), "upstream request failed");
});
