import test from "node:test";
import assert from "node:assert/strict";
import { publicOrigin } from "./publicOrigin.mjs";

const request = headers => ({ headers });

test("uses the forwarded public hostname over the internal host", () => {
  assert.equal(publicOrigin(request({ "x-forwarded-host": "app.example", host: "internal:3000" })), "https://app.example");
});

test("uses HTTP only for local loopback development hosts", () => {
  assert.equal(publicOrigin(request({ host: "localhost:3000" })), "http://localhost:3000");
  assert.equal(publicOrigin(request({ host: "127.0.0.1:3000" })), "http://127.0.0.1:3000");
  assert.equal(publicOrigin(request({ host: "192.168.1.10:3000" })), "https://192.168.1.10:3000");
});

test("rejects paths, credentials, query strings, fragments and whitespace", () => {
  for (const host of [
    "app.example/path",
    "user:pass@app.example",
    "app.example?next=evil.example",
    "app.example#fragment",
    "app.example evil.example",
    "",
  ]) {
    assert.throws(() => publicOrigin(request({ "x-forwarded-host": host })), /Invalid public host/);
  }
});

test("rejects ports outside the valid TCP range", () => {
  for (const host of ["app.example:0", "app.example:65536", "app.example:70000"]) {
    assert.throws(() => publicOrigin(request({ "x-forwarded-host": host })), /Invalid public host port/);
  }
});

test("rejects malformed IPv6 authorities", () => {
  assert.throws(() => publicOrigin(request({ host: "[not-ipv6]" })), /Invalid public host/);
});
