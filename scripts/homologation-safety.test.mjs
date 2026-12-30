import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateHomologationConfig } from './homologation-safety.mjs';

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'ft-homologation-'));
  writeFileSync(join(root, 'user.token'), 'isolated-user-token');
  const env = {
    MANUS_WEBDEV_TEST_ACTIVE: '1',
    MANUS_WEBDEV_TEST_ALLOW_MUTATIONS: '1',
    MANUS_WEBDEV_TEST_ENV: 'isolated',
    MANUS_WEBDEV_TEST_BASE_URL: 'https://staging.example.test',
    MANUS_WEBDEV_TEST_DATABASE_NAME: 'portal_homolog_test',
    DATABASE_URL: 'mysql://test_user:test_pass@staging-db.example.test:3306/portal_homolog_test',
    MANUS_PRODUCTION_DATABASE_URL: 'mysql://prod_user:prod_pass@prod-db.example.com:3306/portal_live',
    MANUS_E2E_AUTH_HEADER: 'Bearer admin-test-token',
    MANUS_E2E_USER_TOKEN_FILE: 'user.token',
    MANUS_PRODUCTION_URL: 'https://portal.example.com',
  };
  return { root, env, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

test('aceita somente configuração E2E explicitamente isolada', () => {
  const f = fixture();
  try { assert.deepEqual(validateHomologationConfig(f.env, f.root), []); }
  finally { f.cleanup(); }
});

test('bloqueia origem de produção mesmo com autorização de mutação', () => {
  const f = fixture();
  try {
    f.env.MANUS_WEBDEV_TEST_BASE_URL = f.env.MANUS_PRODUCTION_URL;
    assert.match(validateHomologationConfig(f.env, f.root).join(' '), /produção/);
  } finally { f.cleanup(); }
});

test('bloqueia banco sem identificação de isolamento', () => {
  const f = fixture();
  try {
    f.env.MANUS_WEBDEV_TEST_DATABASE_NAME = 'portal_live';
    assert.match(validateHomologationConfig(f.env, f.root).join(' '), /banco isolado/);
  } finally { f.cleanup(); }
});

test('bloqueia execução sem autorização explícita de gravação', () => {
  const f = fixture();
  try {
    delete f.env.MANUS_WEBDEV_TEST_ALLOW_MUTATIONS;
    assert.match(validateHomologationConfig(f.env, f.root).join(' '), /ALLOW_MUTATIONS/);
  } finally { f.cleanup(); }
});

test('exige URL de produção para impedir comparação omitida', () => {
  const f = fixture();
  try {
    delete f.env.MANUS_PRODUCTION_URL;
    assert.match(validateHomologationConfig(f.env, f.root).join(' '), /MANUS_PRODUCTION_URL é obrigatória/);
  } finally { f.cleanup(); }
});


test('bloqueia URL de banco que não corresponde ao nome declarado', () => {
  const f = fixture();
  try {
    f.env.DATABASE_URL = 'mysql://test_user:test_pass@staging-db.example.test:3306/portal_live';
    assert.match(validateHomologationConfig(f.env, f.root).join(' '), /não corresponde/);
  } finally { f.cleanup(); }
});

test('bloqueia conexão idêntica ao banco de produção', () => {
  const f = fixture();
  try {
    f.env.MANUS_PRODUCTION_DATABASE_URL = f.env.DATABASE_URL;
    assert.match(validateHomologationConfig(f.env, f.root).join(' '), /mesmo host e banco de produção/);
  } finally { f.cleanup(); }
});

test('bloqueia tokens administrativo e comum iguais', () => {
  const f = fixture();
  try {
    writeFileSync(join(f.root, 'user.token'), 'admin-test-token');
    assert.match(validateHomologationConfig(f.env, f.root).join(' '), /devem ser diferentes/);
  } finally { f.cleanup(); }
});

test('bloqueia DATABASE_URL ausente ou fora do protocolo MySQL', () => {
  const f = fixture();
  try {
    f.env.DATABASE_URL = 'https://staging-db.example.test/portal_homolog_test';
    assert.match(validateHomologationConfig(f.env, f.root).join(' '), /protocolo MySQL/);
  } finally { f.cleanup(); }
});
