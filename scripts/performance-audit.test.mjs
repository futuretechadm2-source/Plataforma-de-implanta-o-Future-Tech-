import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('auditoria de desempenho confirma cache e polling moderado', () => {
  const run = spawnSync(process.execPath, ['scripts/performance-audit.mjs'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /Resultado: 8\/8 aprovados/);
});
