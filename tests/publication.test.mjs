import assert from 'node:assert/strict';
import test from 'node:test';
import { approvedOrigin } from '../src/lib/publication.mjs';
const approved = { SITE_INDEXABLE: 'true', WORKERS_CI_BRANCH: 'main', SITE_URL: 'https://build-toolkit.example', SITE_PUBLISH_ORIGIN: 'https://build-toolkit.example', SITE_CONTENT_REVIEWED: 'true', SITE_OWNER: 'Example operator', SITE_CONTACT_EMAIL: 'contact@buildprepkit.com', SITE_PUBLIC_DOMAIN_BUILD: 'true', SITE_CONTACT_VERIFIED: 'true', SITE_LEGAL_APPROVED: 'true', SITE_OPERATOR_ADDRESS: 'Synthetic address', SITE_OPERATOR_TAX_ID: 'Synthetic ID', SITE_PRIVACY_DETAILS: 'Synthetic privacy disclosure' };
test('preview is default even with commercial settings', () => {
  for (const branch of [undefined, 'develop/build-toolkit', 'review/multiweb-layout-with-work']) assert.equal(approvedOrigin({...approved, WORKERS_CI_BRANCH: branch}), undefined);
  assert.equal(approvedOrigin({}), undefined);
  assert.equal(approvedOrigin({...approved, SITE_INDEXABLE: 'false'}), undefined);
});
test('fully approved commercial origin can index', () => assert.equal(approvedOrigin(approved), approved.SITE_URL));
test('production approval must be complete', () => {
  for (const key of ['SITE_URL','SITE_PUBLISH_ORIGIN','SITE_CONTENT_REVIEWED','SITE_OWNER','SITE_CONTACT_EMAIL','SITE_CONTACT_VERIFIED','SITE_PUBLIC_DOMAIN_BUILD','SITE_LEGAL_APPROVED','SITE_OPERATOR_ADDRESS','SITE_OPERATOR_TAX_ID','SITE_PRIVACY_DETAILS']) assert.throws(() => approvedOrigin({...approved, [key]: undefined}));
  assert.throws(() => approvedOrigin({...approved,SITE_CONTACT_EMAIL:'invalid'}));
  assert.throws(() => approvedOrigin({...approved,SITE_PUBLISH_ORIGIN:'https://other.example'}));
});
test('preview and malformed domains cannot index', () => {
  for (const url of ['https://build.workers.dev','https://build.pages.dev','https://localhost','https://127.0.0.1','https://example.com/','https://example.com/path','https://example.com:8443','http://example.com','https://user@example.com']) assert.throws(() => approvedOrigin({...approved,SITE_URL:url,SITE_PUBLISH_ORIGIN:url}));
});

test('explicit named release promotion is limited to the exact production origin', () => {
  const release = {...approved, WORKERS_CI_BRANCH:'release/build-prep-kit', SITE_RELEASE_APPROVED:'true', SITE_URL:'https://buildprepkit.com', SITE_PUBLISH_ORIGIN:'https://buildprepkit.com'};
  assert.equal(approvedOrigin(release), release.SITE_URL);
  for (const patch of [{SITE_RELEASE_APPROVED:'false'}, {SITE_RELEASE_APPROVED:undefined}, {WORKERS_CI_BRANCH:'develop/build-toolkit'}, {SITE_URL:'https://other.example', SITE_PUBLISH_ORIGIN:'https://other.example'}, {SITE_INDEXABLE:'false'}]) assert.equal(approvedOrigin({...release,...patch}), undefined);
  assert.throws(() => approvedOrigin({...release,SITE_LEGAL_APPROVED:'false'}));
});
