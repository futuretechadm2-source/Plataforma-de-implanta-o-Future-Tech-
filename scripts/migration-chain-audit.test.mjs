import test from 'node:test';
import assert from 'node:assert/strict';
import { auditMigrationChain } from './migration-chain-audit.mjs';

const journal = { dialect: 'mysql', entries: [{ idx: 0, tag: '0000_initial_users' }, { idx: 1, tag: '0001_more' }] };
const files = new Set(['drizzle/0000_initial_users.sql', 'drizzle/0001_more.sql', 'drizzle/meta/0000_snapshot.json']);
const exists = (path) => files.has(path);
const regular = (path) => exists(path);
const size = (path) => exists(path) ? 20 : 0;

test('valida SQL sequencial e sinaliza snapshot ausente sem inventá-lo', () => {
  const result = auditMigrationChain(journal, exists, regular, size);
  assert.deepEqual(result.errors, []);
  assert.match(result.warnings.join(' '), /0001_snapshot.json/);
});
test('reprova SQL ausente', () => {
  const result = auditMigrationChain(journal, (path) => path !== 'drizzle/0001_more.sql' && exists(path), regular, size);
  assert.match(result.errors.join(' '), /0001_more.sql/);
});
test('reprova journal fora de sequência e tag inválida', () => {
  const result = auditMigrationChain({ dialect: 'mysql', entries: [{ idx: 2, tag: '../unsafe' }] }, exists, regular, size);
  assert.match(result.errors.join(' '), /fora de sequência/);
});
test('reprova dialeto inesperado', () => assert.match(auditMigrationChain({ dialect: 'postgresql', entries: [] }, exists, regular, size).errors.join(' '), /Journal MySQL inválido/));

test('snapshot 0008 acompanha a migration de investigação e referencia o snapshot anterior', async () => {
  const { readFileSync } = await import('node:fs');
  const previous = JSON.parse(readFileSync(new URL('../drizzle/meta/0007_snapshot.json', import.meta.url), 'utf8'));
  const current = JSON.parse(readFileSync(new URL('../drizzle/meta/0008_snapshot.json', import.meta.url), 'utf8'));
  const migration = readFileSync(new URL('../drizzle/0008_support_ai_investigation.sql', import.meta.url), 'utf8');
  assert.equal(current.dialect, 'mysql');
  assert.equal(current.version, '5');
  assert.equal(current.prevId, previous.id);
  assert.equal(typeof current.id, 'string');
  assert.notEqual(current.id, previous.id);
  assert.equal(current.tables.support_tickets.columns.investigationReport.type, 'text');
  assert.equal(current.tables.support_tickets.columns.investigationReport.notNull, false);
  assert.equal(current.tables.support_tickets.columns.investigatedAt.type, 'timestamp');
  assert.equal(current.tables.support_tickets.columns.investigatedAt.notNull, false);
  assert.match(migration, /ADD COLUMN `investigationReport` text NULL/);
  assert.match(migration, /ADD COLUMN `investigatedAt` timestamp NULL/);
});
