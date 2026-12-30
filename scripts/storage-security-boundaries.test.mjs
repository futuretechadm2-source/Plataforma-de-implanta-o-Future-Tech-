import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isSafePrivateStorageKey, isSafeSignedStorageUrl, isSafeStorageRelativePath } from '../server/_core/storageSecurity.mjs';

const storage = readFileSync('server/storage.ts', 'utf8');

test('relative storage paths reject traversal, absolute paths and encoded separators', () => {
  for (const path of ['avatars/a.png', 'generated/group/001.png', 'private/a/file.pdf']) assert.equal(isSafeStorageRelativePath(path), true, path);
  for (const path of ['', '/etc/passwd', '../secret', 'a/../secret', 'a/./b', 'a/%2f/b', 'a/%5C/b', 'a\\b', 'a\nfile']) assert.equal(isSafeStorageRelativePath(path), false, path);
});

test('private download validates the complete private namespace key', () => {
  assert.equal(isSafePrivateStorageKey('private/portal/12/file.pdf'), true);
  assert.equal(isSafePrivateStorageKey('private/../public/file.pdf'), false);
  assert.match(storage, /if\(!isSafePrivateStorageKey\(key\)\)throw new Error\("Valid private key required"\)/);
});

test('all generic upload presigned destinations are HTTPS validated before PUT', () => {
  assert.equal(isSafeSignedStorageUrl('https://upload.example/signed'), true);
  assert.equal(isSafeSignedStorageUrl('http://upload.example/signed'), false);
  assert.match(storage, /typeof json\.url !== "string" \|\| !isSafeSignedStorageUrl\(json\.url\)/);
});

test('generated object key builder validates its input path', () => {
  assert.match(storage, /if \(!isSafeStorageRelativePath\(path\)\) throw new Error\("Invalid storage path"\)/);
});
