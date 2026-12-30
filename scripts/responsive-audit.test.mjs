import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('auditoria de responsividade confirma proteções de tablet e celular', () => {
  const run = spawnSync(process.execPath, ['scripts/responsive-audit.mjs'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /Resultado: 8\/8 aprovados/);
});
