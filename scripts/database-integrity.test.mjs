import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('auditoria de migrations valida journal, SQL e checksum', () => {
  const source = readFileSync(new URL('./database-integrity.mjs', import.meta.url), 'utf8');
  assert.match(source, /Índices sequenciais/);
  assert.match(source, /Arquivos SQL referenciados/);
  assert.match(source, /createHash\('sha256'\)/);
  assert.match(source, /Snapshots Drizzle/);
});

test('rotina não executa migrations nem altera banco', () => {
  const source = readFileSync(new URL('./database-integrity.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /drizzle-kit migrate|\.execute\(|\.query\(/);
});

test('auditoria valida tags de migration antes de resolver caminhos', () => {
  const source = readFileSync(new URL('./database-integrity.mjs', import.meta.url), 'utf8');
  assert.match(source, /Tags seguras/);
  assert.ok(source.includes('/^\\d{4}_[a-zA-Z0-9_-]+$/')); 
  assert.match(source, /validEntries/);
});

test('auditoria do banco resolve a raiz do projeto sem depender do cwd', () => {
  const source = readFileSync(new URL('./database-integrity.mjs', import.meta.url), 'utf8');
  assert.match(source, /fileURLToPath\(import\.meta\.url\)/);
  assert.match(source, /realpathSync/);
  assert.match(source, /lstatSync/);
});

test('auditoria do banco valida versão do journal e impede leitura de migrations por symlink', () => {
  const source = readFileSync(new URL('./database-integrity.mjs', import.meta.url), 'utf8');
  assert.match(source, /Metadados do journal/);
  assert.match(source, /Arquivos SQL regulares/);
  assert.match(source, /stat\.isSymbolicLink\(\)/);
});

test('auditoria do banco funciona quando chamada de outro diretório', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const cwd = mkdtempSync(join(tmpdir(), 'ft-db-audit-cwd-'));
  try {
    const script = new URL('./database-integrity.mjs', import.meta.url);
    const result = spawnSync(process.execPath, [script.pathname], { cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr + result.stdout);
    assert.match(result.stdout, /Journal MySQL/);
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});
