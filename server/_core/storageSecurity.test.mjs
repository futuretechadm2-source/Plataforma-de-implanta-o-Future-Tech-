import test from 'node:test';
import assert from 'node:assert/strict';
import { isSafePrivateStorageKey, isSafeSignedStorageUrl } from './storageSecurity.mjs';

test('accepts only normalized private object keys', () => {
  assert.equal(isSafePrivateStorageKey('private/portal/customers/4/file.pdf'), true);
  for (const key of ['public/file.pdf', 'private/../secret', 'private/a//b', 'private/a/%2f/b', 'private/a\\b', 'private/a\nb']) {
    assert.equal(isSafePrivateStorageKey(key), false, key);
  }
});

test('signed storage destinations must be HTTPS without credentials', () => {
  assert.equal(isSafeSignedStorageUrl('https://storage.example/signed?token=x'), true);
  for (const url of ['http://storage.example/file', 'javascript:alert(1)', 'https://user:pass@storage.example/file', 'not a url']) {
    assert.equal(isSafeSignedStorageUrl(url), false, url);
  }
});

test('blocks multiply encoded traversal and encoded separators in storage keys', () => {
  for (const key of [
    'private/%2e%2e/secret',
    'private/%252e%252e/secret',
    'private/%25252e%25252e/secret',
    'private/folder%252f..%252fsecret',
    'private/folder%255c..%255csecret',
    'private/%',
  ]) {
    assert.equal(isSafePrivateStorageKey(key), false, key);
  }
});

test('blocks multiply encoded traversal in caller supplied relative paths', async () => {
  const { isSafeStorageRelativePath } = await import('./storageSecurity.mjs');
  for (const path of [
    '%2e%2e/secret',
    '%252e%252e/secret',
    'folder%252f..%252fsecret',
    'folder%255c..%255csecret',
    '%',
  ]) {
    assert.equal(isSafeStorageRelativePath(path), false, path);
  }
  assert.equal(isSafeStorageRelativePath('reports/2026/final.pdf'), true);
});
