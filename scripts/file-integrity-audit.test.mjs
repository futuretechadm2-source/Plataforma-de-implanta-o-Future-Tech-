import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const script = resolve(dirname(fileURLToPath(import.meta.url)), 'file-integrity-audit.mjs');
test('auditoria de integridade não segue links simbólicos para fora do projeto', () => {
  const root = mkdtempSync(join(tmpdir(), 'ft-integrity-'));
  const outside = mkdtempSync(join(tmpdir(), 'ft-outside-'));
  try {
    writeFileSync(join(root, 'inside.txt'), 'conteudo local');
    writeFileSync(join(outside, 'secret.txt'), 'nao incluir');
    symlinkSync(outside, join(root, 'external-link'), 'dir');
    const result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /inside\.txt/);
    assert.doesNotMatch(result.stdout, /secret\.txt|external-link/);
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  }
});
