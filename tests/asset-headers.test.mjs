import assert from 'node:assert/strict';
import test from 'node:test';
import { assetHeaders } from '../src/lib/asset-headers.mjs';

test('all builds include baseline asset protections', () => {
  for (const indexable of [false, true]) {
    const headers = assetHeaders(indexable);
    for (const value of ['X-Content-Type-Options: nosniff', 'Referrer-Policy: strict-origin-when-cross-origin', 'X-Frame-Options: DENY', 'Permissions-Policy: camera=(), microphone=(), geolocation=()']) assert.ok(headers.includes(value));
    assert.ok(!headers.includes('Strict-Transport-Security:'));
    assert.ok(!headers.includes('Content-Security-Policy:'));
  }
});
test('beta remains noindex and trials CSP without remote reporting or enforcement', () => {
  const beta = assetHeaders(false);
  assert.ok(beta.includes('X-Robots-Tag: noindex, nofollow'));
  assert.ok(beta.includes('Content-Security-Policy-Report-Only:'));
  assert.ok(!/report-uri|report-to/.test(beta));
  const commercial = assetHeaders(true);
  assert.ok(!commercial.includes('X-Robots-Tag:'));
  assert.ok(!commercial.includes('Content-Security-Policy-Report-Only:'));
});
