import test from 'node:test';
import assert from 'node:assert/strict';
import { approvedOrigin } from '../src/lib/publication.mjs';
const valid = {
  CARGO_INDEXABLE: 'true', WORKERS_CI_BRANCH: 'main',
  CARGO_SITE_URL: 'https://cargo-toolkit.example',
  CARGO_PUBLISH_ORIGIN: 'https://cargo-toolkit.example',
  CARGO_CONTENT_REVIEWED: 'true', CARGO_OWNER: 'Example operator',
  CARGO_CONTACT: 'contact@cargo-toolkit.example',
};
test('preview is default even with commercial values', () => {
  assert.equal(approvedOrigin({}), undefined);
  for (const branch of [undefined, 'develop/cargo-toolkit', 'refs/heads/main']) {
    assert.equal(approvedOrigin({ ...valid, WORKERS_CI_BRANCH: branch }), undefined);
  }
  assert.equal(approvedOrigin({ ...valid, CARGO_INDEXABLE: 'false' }), undefined);
});
test('explicitly approved commercial origin can be indexed', () => {
  assert.equal(approvedOrigin(valid), valid.CARGO_SITE_URL);
});
test('incomplete or mismatched approval fails closed', () => {
  for (const missing of ['CARGO_PUBLISH_ORIGIN', 'CARGO_SITE_URL', 'CARGO_CONTENT_REVIEWED', 'CARGO_OWNER', 'CARGO_CONTACT']) {
    assert.throws(() => approvedOrigin({ ...valid, [missing]: undefined }));
  }
  assert.throws(() => approvedOrigin({ ...valid, CARGO_CONTACT: 'not-an-email' }));
  assert.throws(() => approvedOrigin({ ...valid, CARGO_PUBLISH_ORIGIN: 'https://other.example' }));
});
test('preview domains, non-HTTPS and non-origin URLs cannot index', () => {
  for (const url of ['https://cargo.workers.dev', 'https://cargo.pages.dev', 'https://localhost', 'https://127.0.0.1', 'https://example.com/', 'https://example.com/path', 'https://example.com:8443', 'http://example.com', 'https://user@example.com']) {
    assert.throws(() => approvedOrigin({ ...valid, CARGO_SITE_URL: url, CARGO_PUBLISH_ORIGIN: url }));
  }
});
