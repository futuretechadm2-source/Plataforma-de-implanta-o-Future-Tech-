import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runTechnicalAudit } from './technical-audit.mjs';

test('auditoria técnica reconhece configuração estrutural válida e alerta de snapshot ausente', () => {
  const root = mkdtempSync(join(tmpdir(), 'ft-technical-'));
  try {
    mkdirSync(join(root, 'drizzle/meta'), { recursive: true });
    for (const file of ['vitest.config.ts', 'vite.config.ts', 'drizzle.config.ts', 'scripts/release-offline.mjs', 'scripts/homologation-evidence.mjs']) {
      mkdirSync(join(root, file.split('/').slice(0, -1).join('/')), { recursive: true });
      writeFileSync(join(root, file), '// fixture');
    }
    writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: { check: 'tsc', test: 'vitest', build: 'vite build', 'validate:offline': 'node', 'audit:homologation-evidence': 'node' } }));
    writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true } }));
    writeFileSync(join(root, 'drizzle/meta/_journal.json'), JSON.stringify({ entries: [{ idx: 0, tag: '0001_initial' }] }));
    const result = runTechnicalAudit(root);
    assert.equal(result.summary.failed, 0);
    assert.equal(result.alerts.length, 1);
    assert.match(result.alerts[0], /Snapshot .* ausente/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('auditoria técnica reprova scripts obrigatórios ausentes', () => {
  const root = mkdtempSync(join(tmpdir(), 'ft-technical-'));
  try {
    mkdirSync(join(root, 'drizzle/meta'), { recursive: true });
    for (const file of ['vitest.config.ts', 'vite.config.ts', 'drizzle.config.ts', 'scripts/release-offline.mjs', 'scripts/homologation-evidence.mjs']) {
      mkdirSync(join(root, file.split('/').slice(0, -1).join('/')), { recursive: true });
      writeFileSync(join(root, file), '// fixture');
    }
    writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: {} }));
    writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true } }));
    writeFileSync(join(root, 'drizzle/meta/_journal.json'), JSON.stringify({ entries: [{ idx: 0, tag: '0001_initial' }] }));
    const result = runTechnicalAudit(root);
    assert.ok(result.summary.failed >= 5);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
