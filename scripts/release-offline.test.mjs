import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(resolve('scripts/release-offline.mjs'), 'utf8');

test('pipeline offline inclui testes e auditorias essenciais de release', () => {
  for (const required of [
    'scripts/access-control-audit.test.mjs',
    'scripts/access-control-audit.mjs',
    'scripts/release-preflight.test.mjs',
    'scripts/database-integrity.test.mjs',
    'scripts/data-model-audit.test.mjs',
    'scripts/storage-security-boundaries.test.mjs',
    'scripts/security-audit.mjs',
    'scripts/database-integrity.mjs',
    'scripts/data-model-audit.mjs',
    'scripts/storage-controls-audit.mjs',
    'scripts/storage-retention-audit.mjs',
    'scripts/release-preflight.mjs',
  ]) assert.ok(source.includes(required), `pipeline deve incluir ${required}`);
});

test('pipeline offline informa limites de validação completa', () => {
  assert.match(source, /TypeScript, testes Vitest, build e serviços externos ainda precisam/);
});

test('pipeline interrompe aprovação quando qualquer etapa falha', () => {
  assert.match(source, /if \(result\.error \|\| result\.status !== 0\)/);
  assert.match(source, /if \(failed\) process\.exitCode = 1/);
});
