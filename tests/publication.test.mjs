import assert from 'node:assert/strict';
import test from 'node:test';
import { approvedOrigin } from '../src/lib/publication.mjs';
const approved = { SITE_INDEXABLE: 'true', WORKERS_CI_BRANCH: 'main', SITE_URL: 'https://build-toolkit.example', SITE_PUBLISH_ORIGIN: 'https://build-toolkit.example', SITE_CONTENT_REVIEWED: 'true', SITE_OWNER: 'Example operator', SITE_CONTACT_EMAIL: 'team@build-toolkit.example' };
test('preview is default even with commercial settings', () => {
  for (const branch of [undefined, 'develop/build-toolkit', 'review/multiweb-layout-with-work']) assert.equal(approvedOrigin({...approved, WORKERS_CI_BRANCH: branch}), undefined);
  assert.equal(approvedOrigin({}), undefined);
  assert.equal(approvedOrigin({...approved, SITE_INDEXABLE: 'false'}), undefined);
});
test('fully approved commercial origin can index', () => assert.equal(approvedOrigin(approved), approved.SITE_URL));
test('production approval must be complete', () => {
  for (const key of ['SITE_URL','SITE_PUBLISH_ORIGIN','SITE_CONTENT_REVIEWED','SITE_OWNER','SITE_CONTACT_EMAIL']) assert.throws(() => approvedOrigin({...approved, [key]: undefined}));
  assert.throws(() => approvedOrigin({...approved,SITE_CONTACT_EMAIL:'invalid'}));
  assert.throws(() => approvedOrigin({...approved,SITE_PUBLISH_ORIGIN:'https://other.example'}));
});
test('preview and malformed domains cannot index', () => {
  for (const url of ['https://build.workers.dev','https://build.pages.dev','https://localhost','https://127.0.0.1','https://example.com/','https://example.com/path','https://example.com:8443','http://example.com','https://user@example.com']) assert.throws(() => approvedOrigin({...approved,SITE_URL:url,SITE_PUBLISH_ORIGIN:url}));
});
