import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateProductionEnvironment, validateRollbackEvidence } from './production-release-gate.mjs';

const validEnv = () => ({ NODE_ENV: 'production', DATABASE_URL: 'mysql://release:secret@db.example/portal', MANUS_JWT_SECRET: 'x'.repeat(48), OWNER_OPEN_ID: 'owner-1' });

test('aprova variáveis mínimas válidas sem expor valores', () => assert.deepEqual(validateProductionEnvironment(validEnv()), []));
test('bloqueia ambiente incompleto e segredo fraco', () => {
  const errors = validateProductionEnvironment({ NODE_ENV: 'production', DATABASE_URL: 'mysql://db/portal', MANUS_JWT_SECRET: 'short' }).join('\n');
  assert.match(errors, /OWNER_OPEN_ID/);
  assert.match(errors, /32 caracteres/);
});
test('bloqueia banco inválido, ambiente não produtivo e integração incompleta', () => {
  const errors = validateProductionEnvironment({ ...validEnv(), NODE_ENV: 'development', DATABASE_URL: 'https://db/portal', MANUS_API_KEY: 'configured' }).join('\n');
  assert.match(errors, /NODE_ENV/);
  assert.match(errors, /MySQL/);
  assert.match(errors, /MANUS_API_URL/);
});
test('bloqueia endpoint de integração sem HTTPS ou com credenciais na URL', () => {
  const plainHttp = validateProductionEnvironment({ ...validEnv(), MANUS_API_KEY: 'key', MANUS_API_URL: 'http://api.example/v1' }).join(' ');
  assert.match(plainHttp, /HTTPS/);
  const embeddedCredentials = validateProductionEnvironment({ ...validEnv(), MANUS_API_URL: 'https://user:pass@api.example/v1' }).join(' ');
  assert.match(embeddedCredentials, /credenciais embutidas/);
});

test('aprova plano de rollback com backup local existente', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ft-rollback-'));
  try {
    mkdirSync(join(dir, 'evidence'));
    writeFileSync(join(dir, 'evidence/backup.enc'), 'backup-proof');
    writeFileSync(join(dir, 'rollback.json'), JSON.stringify({ backupArtifact: 'evidence/backup.enc', restoreProcedure: 'Restaurar em ambiente isolado e validar integridade.', rollbackOwner: 'Release owner', verifiedAt: '2026-12-29T10:00:00Z' }));
    assert.deepEqual(validateRollbackEvidence('rollback.json', dir), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('bloqueia backup ausente e caminho externo', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ft-rollback-'));
  try {
    writeFileSync(join(dir, 'rollback.json'), JSON.stringify({ backupArtifact: '../outside', restoreProcedure: 'restore', rollbackOwner: 'owner', verifiedAt: '2026-12-29T10:00:00Z' }));
    assert.match(validateRollbackEvidence('rollback.json', dir).join(' '), /fora da raiz/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('bloqueia artefato de backup que escapa da raiz por pasta simbólica', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ft-rollback-'));
  const outside = mkdtempSync(join(tmpdir(), 'ft-outside-'));
  try {
    writeFileSync(join(outside, 'backup.enc'), 'backup-proof');
    symlinkSync(outside, join(dir, 'evidence'));
    writeFileSync(join(dir, 'rollback.json'), JSON.stringify({ backupArtifact: 'evidence/backup.enc', restoreProcedure: 'restore', rollbackOwner: 'owner', verifiedAt: '2026-12-29T10:00:00Z' }));
    assert.match(validateRollbackEvidence('rollback.json', dir).join(' '), /resolve fora da raiz/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  }
});

test('bloqueia manifesto de rollback por link simbólico', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ft-rollback-'));
  try {
    writeFileSync(join(dir, 'real.json'), '{}');
    symlinkSync(join(dir, 'real.json'), join(dir, 'rollback.json'));
    assert.match(validateRollbackEvidence('rollback.json', dir).join(' '), /link simbólico/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
