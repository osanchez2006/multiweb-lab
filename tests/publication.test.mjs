import test from 'node:test';
import assert from 'node:assert/strict';
import { approvedOrigin } from '../src/lib/publication.mjs';
const approved = {
  WORK_TOOLKIT_INDEXABLE: 'true', WORKERS_CI_BRANCH: 'main',
  WORK_TOOLKIT_SITE_URL: 'https://work-toolkit.example',
  WORK_TOOLKIT_PUBLISH_ORIGIN: 'https://work-toolkit.example',
  WORK_TOOLKIT_CONTENT_REVIEWED: 'true', WORK_TOOLKIT_OWNER: 'Example operator',
  WORK_TOOLKIT_CONTACT: 'contact@work-toolkit.example',
};
test('missing branch and preview branches cannot index', () => {
  assert.equal(approvedOrigin({}), undefined);
  for (const branch of [undefined, 'develop/work-toolkit', 'review/multiweb-layout-with-work']) {
    assert.equal(approvedOrigin({ ...approved, WORKERS_CI_BRANCH: branch }), undefined);
  }
  assert.equal(approvedOrigin({ ...approved, WORK_TOOLKIT_INDEXABLE: 'false' }), undefined);
});
test('explicit approval permits a commercial origin', () => {
  assert.equal(approvedOrigin(approved), approved.WORK_TOOLKIT_SITE_URL);
});
test('production must have reviewed content and valid operator contact', () => {
  for (const key of ['WORK_TOOLKIT_PUBLISH_ORIGIN', 'WORK_TOOLKIT_SITE_URL', 'WORK_TOOLKIT_CONTENT_REVIEWED', 'WORK_TOOLKIT_OWNER', 'WORK_TOOLKIT_CONTACT']) {
    assert.throws(() => approvedOrigin({ ...approved, [key]: undefined }));
  }
  assert.throws(() => approvedOrigin({ ...approved, WORK_TOOLKIT_CONTACT: 'invalid' }));
  assert.throws(() => approvedOrigin({ ...approved, WORK_TOOLKIT_PUBLISH_ORIGIN: 'https://wrong.example' }));
});
test('preview, local and malformed origins cannot index', () => {
  for (const origin of ['https://work.workers.dev', 'https://work.pages.dev', 'https://localhost', 'https://127.0.0.1', 'https://example.com/', 'https://example.com/path', 'https://example.com:8443', 'http://example.com', 'https://user@example.com']) {
    assert.throws(() => approvedOrigin({ ...approved, WORK_TOOLKIT_SITE_URL: origin, WORK_TOOLKIT_PUBLISH_ORIGIN: origin }));
  }
});
