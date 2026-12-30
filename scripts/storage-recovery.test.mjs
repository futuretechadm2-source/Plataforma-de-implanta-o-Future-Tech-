import test from 'node:test';
import assert from 'node:assert/strict';
import { isSafePrivateStorageKey, isSafeSignedStorageUrl } from '../server/_core/storageSecurity.mjs';

test('chaves privadas permanecem dentro do namespace privado', () => {
  assert.equal(isSafePrivateStorageKey('private/portal/customers/12/docs/contrato.pdf'), true);
  for (const key of ['private/', 'private//file', 'private/./file', 'private/../file', 'private/a/%2F/file', 'private/a/%5c/file', 'private/a\\file', `private/${'x'.repeat(1025)}`]) {
    assert.equal(isSafePrivateStorageKey(key), false, key);
  }
});

test('destinos assinados rejeitam protocolos inseguros e credenciais', () => {
  assert.equal(isSafeSignedStorageUrl('https://objects.example/signed?signature=abc'), true);
  for (const url of ['http://objects.example/file', 'file:///etc/passwd', 'javascript:alert(1)', 'https://user:pass@objects.example/file', '', 'https://']) {
    assert.equal(isSafeSignedStorageUrl(url), false, url);
  }
});
