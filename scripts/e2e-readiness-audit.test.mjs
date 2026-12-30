import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('auditoria de prontidão E2E valida isolamento e cobertura existente', () => {
  const run = spawnSync(process.execPath, ['scripts/e2e-readiness-audit.mjs'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /Resultado: 8\/8 aprovados/);
});
