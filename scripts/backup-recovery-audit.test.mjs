import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('auditoria de backup e recuperação confirma os controles do ciclo de vida', () => {
  const run = spawnSync(process.execPath, ['scripts/backup-recovery-audit.mjs'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /Resultado: 11\/11 aprovados/);
});
