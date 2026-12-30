import test from "node:test";
import assert from "node:assert/strict";
import { isStorageGatewayKeyAllowed } from "./storageProxyPath.mjs";

test("allows normalized public keys and enforces strict public mode", () => {
  assert.equal(isStorageGatewayKeyAllowed("public/images/logo.png", "strict_public_only"), true);
  assert.equal(isStorageGatewayKeyAllowed("private/docs/file.pdf", "legacy_all"), false);
  assert.equal(isStorageGatewayKeyAllowed("docs/file.pdf", "legacy_all"), true);
});

test("blocks traversal after single, double, triple and deeper encoding", () => {
  for (const key of [
    "public/../private/secret",
    "public/%2e%2e/private/secret",
    "public/%252e%252e/private/secret",
    "public/%25252e%25252e/private/secret",
    "public/%252525252e%252525252e/private/secret",
  ]) {
    assert.equal(isStorageGatewayKeyAllowed(key, "legacy_all"), false, key);
  }
});

test("rejects malformed, ambiguous and unsupported paths", () => {
  for (const key of ["", "public/%2fprivate/file", "public/%5cprivate/file", "public/%", "public/a//b", "public/a\\b"]) {
    assert.equal(isStorageGatewayKeyAllowed(key, "legacy_all"), false, key);
  }
  assert.equal(isStorageGatewayKeyAllowed("public/a.png", "unknown_mode"), false);
});
