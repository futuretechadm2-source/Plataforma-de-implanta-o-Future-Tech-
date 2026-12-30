import test from "node:test";
import assert from "node:assert/strict";
import { operationalLog } from "./operationalLogger.mjs";

test("emits structured operational events with allowlisted fields", () => {
  const output = [];
  const sink = { log: value => output.push(value), warn: value => output.push(value), error: value => output.push(value) };
  const result = operationalLog("info", "monitoring.completed", { component: "monitoring", processed: 4, failed: 1 }, sink);
  assert.equal(output.length, 1);
  assert.equal(JSON.parse(output[0]).event, "monitoring.completed");
  assert.equal(result.processed, 4);
  assert.equal(result.failed, 1);
});

test("drops secrets, URLs, arbitrary objects and unapproved fields", () => {
  let line = "";
  const sink = { log: value => { line = value; }, warn: value => { line = value; }, error: value => { line = value; } };
  operationalLog("warn", "monitoring.failed", { token: "secret", endpoint: "https://private.invalid/?key=x", error: "sensitive", deploymentId: 9 }, sink);
  const parsed = JSON.parse(line);
  assert.equal(parsed.deploymentId, 9);
  assert.equal("token" in parsed, false);
  assert.equal("endpoint" in parsed, false);
  assert.equal("error" in parsed, false);
});

test("rejects invalid levels and event names", () => {
  assert.throws(() => operationalLog("debug", "x", {}, console), /Nível/);
  assert.throws(() => operationalLog("info", "invalid event", {}, console), /Evento/);
});
