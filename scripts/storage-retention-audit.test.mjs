import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('auditoria de retenção e ciclo de vida de anexos aprova controles documentados', () => {
  const run = spawnSync(process.execPath, ['scripts/storage-retention-audit.mjs'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /Resultado: 6\/6 aprovados/);
});
