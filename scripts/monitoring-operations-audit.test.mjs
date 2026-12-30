import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("monitoring operations audit passes", () => {
  const result = spawnSync(process.execPath, ["scripts/monitoring-operations-audit.mjs"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /10\/10 verificações aprovadas/);
});
