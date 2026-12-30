import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const audit = fileURLToPath(new URL('./admin-access-audit.mjs', import.meta.url));
test('auditoria do painel administrativo aprova todas as proteções e controles', () => {
  const result = spawnSync(process.execPath, [audit], { encoding: 'utf8' });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /13\/13 verificações aprovadas/);
});
