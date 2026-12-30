import test from 'node:test';
import assert from 'node:assert/strict';
import { isAvailableBackupStatus, isUploadExpired } from '../server/backupLifecycle.mjs';

test('upload permanece válido antes do vencimento', () => {
  const expiry = 1_000;
  assert.equal(isUploadExpired(expiry, 999), false);
});

test('upload expira exatamente no instante limite', () => {
  const expiry = 1_000;
  assert.equal(isUploadExpired(expiry, 1_000), true);
});

test('upload expirado não volta a ser válido depois do limite', () => {
  assert.equal(isUploadExpired(1_000, 1_001), true);
});

test('datas inválidas são tratadas como expiradas', () => {
  assert.equal(isUploadExpired(Number.NaN, 1_000), true);
});

test('somente pacotes atuais ou arquivados estão disponíveis para recuperação', () => {
  assert.equal(isAvailableBackupStatus('atual'), true);
  assert.equal(isAvailableBackupStatus('arquivada'), true);
  for (const status of ['pendente', 'cancelada', 'desconhecida', '']) {
    assert.equal(isAvailableBackupStatus(status), false, status);
  }
});
