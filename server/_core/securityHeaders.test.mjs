import test from 'node:test';
import assert from 'node:assert/strict';
import { securityHeaders } from './securityHeaders.mjs';

test('aplica cabeçalhos básicos de segurança e continua a cadeia Express', () => {
  const headers = new Map();
  let continued = false;
  const res = { setHeader: (name, value) => headers.set(name, value) };
  securityHeaders({}, res, () => { continued = true; });
  assert.equal(headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(headers.get('X-Frame-Options'), 'DENY');
  assert.equal(headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.equal(headers.get('Permissions-Policy'), 'camera=(), microphone=(), geolocation=()');
  assert.equal(headers.get('X-Permitted-Cross-Domain-Policies'), 'none');
  assert.equal(continued, true);
});

test('não define CSP/HSTS implicitamente, evitando quebrar integrações sem conhecer proxy e origens', () => {
  const headers = new Map();
  securityHeaders({}, { setHeader: (name, value) => headers.set(name, value) }, () => {});
  assert.equal(headers.has('Content-Security-Policy'), false);
  assert.equal(headers.has('Strict-Transport-Security'), false);
});
