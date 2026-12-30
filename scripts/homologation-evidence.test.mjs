import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { validateEvidence } from './homologation-evidence.mjs';

const keys = ['typescript','vitest','productionBuild','drizzleSnapshot','migrationOnHomologation','backupRestore','e2eFlows','externalIntegrations','observability','releaseApproval'];
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'ft-evidence-'));
  mkdirSync(join(root, 'evidence'));
  const evidence = {};
  for (const key of keys) {
    const artifact = `evidence/${key}.txt`;
    writeFileSync(join(root, artifact), `proof:${key}`);
    evidence[key] = { status: 'passed', artifact, sha256: createHash('sha256').update(`proof:${key}`).digest('hex') };
  }
  const manifest = { version: 1, approver: 'Release Owner', approvedAt: '2026-12-29T12:00:00Z', evidence };
  writeFileSync(join(root, 'evidence.json'), JSON.stringify(manifest));
  return { root, manifest };
}

test('aprova somente manifesto completo com artefatos e hashes válidos', () => {
  const f = fixture();
  try { assert.deepEqual(validateEvidence('evidence.json', f.root), []); }
  finally { rmSync(f.root, { recursive: true, force: true }); }
});

test('bloqueia evidência ausente ou não aprovada', () => {
  const f = fixture();
  try {
    f.manifest.evidence.backupRestore.status = 'pending';
    delete f.manifest.evidence.vitest;
    writeFileSync(join(f.root, 'evidence.json'), JSON.stringify(f.manifest));
    const errors = validateEvidence('evidence.json', f.root).join('\n');
    assert.match(errors, /backupRestore/);
    assert.match(errors, /vitest/);
  } finally { rmSync(f.root, { recursive: true, force: true }); }
});

test('bloqueia traversal, hash divergente e artefato simbólico', () => {
  const f = fixture();
  try {
    f.manifest.evidence.typescript.artifact = '../outside.txt';
    f.manifest.evidence.vitest.sha256 = '0'.repeat(64);
    symlinkSync(join(f.root, 'evidence/productionBuild.txt'), join(f.root, 'evidence/link.txt'));
    f.manifest.evidence.productionBuild.artifact = 'evidence/link.txt';
    writeFileSync(join(f.root, 'evidence.json'), JSON.stringify(f.manifest));
    const errors = validateEvidence('evidence.json', f.root).join('\n');
    assert.match(errors, /fora da raiz/);
    assert.match(errors, /SHA-256 divergente/);
    assert.match(errors, /link simbólico/);
  } finally { rmSync(f.root, { recursive: true, force: true }); }
});

test('bloqueia manifesto ausente e caminho de manifesto externo', () => {
  const f = fixture();
  try {
    assert.match(validateEvidence('missing.json', f.root).join(' '), /indisponível/);
    assert.match(validateEvidence('../outside.json', f.root).join(' '), /fora da raiz/);
  } finally { rmSync(f.root, { recursive: true, force: true }); }
});
