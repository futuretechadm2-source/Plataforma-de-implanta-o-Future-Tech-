import test from 'node:test';
import assert from 'node:assert/strict';
import { auditDependencyLock } from './dependency-lock-audit.mjs';

const pkg = { packageManager: 'pnpm@10.18.0', dependencies: { react: '^19.0.0' }, devDependencies: { vite: '^8.0.0' } };
const lock = `lockfileVersion: '9.0'\nsettings:\n  autoInstallPeers: true\nimporters:\n  .:\n    dependencies:\n      react:\n        specifier: ^19.0.0\n        version: 19.0.0\n    devDependencies:\n      vite:\n        specifier: ^8.0.0\n        version: 8.0.0\nsnapshots:\n`;

test('aceita lockfile com versão e specifiers correspondentes', () => assert.deepEqual(auditDependencyLock(pkg, lock), []));
test('detecta dependência ausente no lockfile', () => assert.match(auditDependencyLock({ ...pkg, dependencies: { react: '^19.0.0', zod: '^4.0.0' } }, lock).join(' '), /zod/));
test('detecta specifier divergente', () => assert.match(auditDependencyLock(pkg, lock.replace('^19.0.0', '^18.0.0')).join(' '), /divergente/));
test('detecta lockfile incompatível com versão principal do pnpm', () => assert.match(auditDependencyLock(pkg, lock.replace("'9.0'", "'6.0'")).join(' '), /incompatível/));
test('recusa lockfile vazio e versão pnpm não fixada', () => {
  assert.match(auditDependencyLock(pkg, '').join(' '), /vazio/);
  assert.match(auditDependencyLock({ ...pkg, packageManager: 'pnpm@latest' }, lock).join(' '), /versão exata/);
});
