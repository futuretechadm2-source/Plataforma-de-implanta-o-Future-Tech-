import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('auditoria do modelo localiza o projeto pela URL do próprio script', () => {
  const source = readFileSync(new URL('./data-model-audit.mjs', import.meta.url), 'utf8');
  assert.match(source, /fileURLToPath\(import\.meta\.url\)/);
});

test('auditoria do modelo valida journal antes de analisar migrations', () => {
  const source = readFileSync(new URL('./data-model-audit.mjs', import.meta.url), 'utf8');
  assert.match(source, /Journal estruturalmente válido/);
  assert.match(source, /safeTag/);
  assert.match(source, /Migrations sem links ou caminhos externos/);
  assert.match(source, /stat\.isSymbolicLink\(\)/);
});

test('auditoria não executa SQL nem modifica o banco', () => {
  const source = readFileSync(new URL('./data-model-audit.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /drizzle-kit migrate|\.execute\(|\.query\(/);
});

test('auditoria do modelo funciona quando chamada de outro diretório', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const cwd = mkdtempSync(join(tmpdir(), 'ft-model-audit-cwd-'));
  try {
    const script = new URL('./data-model-audit.mjs', import.meta.url);
    const result = spawnSync(process.execPath, [script.pathname], { cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr + result.stdout);
    assert.match(result.stdout, /Schema não vazio/);
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});
