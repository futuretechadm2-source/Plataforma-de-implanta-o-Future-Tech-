import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('auditoria de autenticação, autorização, mudança de papel e recuperação aprova o código atual', () => {
  const result = spawnSync(process.execPath, ['scripts/access-control-audit.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /12\/12 verificações aprovadas/);
});

test('auditoria de acesso não depende do diretório de execução', () => {
  const result = spawnSync(process.execPath, [resolve(root, 'scripts/access-control-audit.mjs')], { cwd: '/', encoding: 'utf8' });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});
