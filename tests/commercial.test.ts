import assert from 'node:assert/strict';
import test from 'node:test';
import { authorizedAds, authorizedAdsTxt, authorizedSeller, publishedContact } from '../src/lib/commercial.ts';

test('ad metadata is denied by default, on branch previews and on any other origin', () => {
  const site = 'https://example.test';
  const publisher = 'ca-pub-' + '0'.repeat(16);
  const calculatorSlot = '0'.repeat(10);
  const config = {
    ADSENSE_ENABLED: 'true', ADSENSE_ALLOWED_ORIGIN: site, ADSENSE_PUBLISHER: publisher,
    ADSENSE_CALCULATOR_SLOT: calculatorSlot, WORKERS_CI_BRANCH: 'main',
  };
  assert.equal(authorizedAds(site, {}), undefined);
  assert.equal(authorizedAds(site, { ...config, WORKERS_CI_BRANCH: 'develop/build-toolkit' }), undefined);
  assert.equal(authorizedAds('https://preview.example.test', config), undefined);
  assert.equal(authorizedAds(site, { ...config, ADSENSE_PUBLISHER: '' }), undefined);
  assert.equal(authorizedAds(site, { ...config, ADSENSE_CALCULATOR_SLOT: 'invalid' }), undefined);
  assert.deepEqual(authorizedAds(site, config), { origin: site, publisher, slots: { calculator: calculatorSlot } });
  assert.equal(authorizedSeller(publisher), `google.com, ${publisher.slice(3)}, DIRECT, f08c47fec0942fa0\n`);
  const verify = { ...config, ADSENSE_ENABLED: 'false', ADSENSE_VERIFY_SELLER: 'true', ADSENSE_CALCULATOR_SLOT: undefined };
  assert.equal(authorizedAds(site, verify), undefined);
  assert.equal(authorizedAdsTxt(site, verify), authorizedSeller(publisher));
  assert.equal(authorizedAdsTxt(site, { ...verify, WORKERS_CI_BRANCH: 'develop/build-toolkit' }), undefined);
  assert.equal(authorizedAdsTxt(site, { ...verify, ADSENSE_VERIFY_SELLER: 'false' }), undefined);
  assert.equal(authorizedAdsTxt('https://preview.example.test', verify), undefined);
});

test('contact can be built only with a real configuration option in a canonical build', () => {
  const site = 'https://example.test';
  assert.equal(publishedContact(undefined, 'team@example.test'), undefined);
  assert.equal(publishedContact(site, undefined), undefined);
  assert.equal(publishedContact(site, 'a@example.test\nhelp@example.test'), undefined);
  assert.equal(publishedContact(site, 'team@example.test'), 'team@example.test');
});

test('named release can verify seller independently but cannot activate advertisements', () => {
  const site = 'https://buildprepkit.com';
  const publisher = 'ca-pub-' + '0'.repeat(16);
  const release = { WORKERS_CI_BRANCH:'release/build-prep-kit', SITE_RELEASE_APPROVED:'true', SITE_URL:site, SITE_PUBLISH_ORIGIN:site, SITE_INDEXABLE:'true', SITE_CONTENT_REVIEWED:'true', SITE_PUBLIC_DOMAIN_BUILD:'true', SITE_CONTACT_VERIFIED:'true', SITE_CONTACT_EMAIL:'contact@buildprepkit.com', SITE_LEGAL_APPROVED:'true', SITE_OWNER:'Synthetic owner', SITE_OPERATOR_ADDRESS:'Synthetic address', SITE_OPERATOR_TAX_ID:'Synthetic ID', SITE_PRIVACY_DETAILS:'Synthetic disclosure', ADSENSE_ENABLED:'false', ADSENSE_VERIFY_SELLER:'true', ADSENSE_ALLOWED_ORIGIN:site, ADSENSE_PUBLISHER:publisher, ADSENSE_CALCULATOR_SLOT:'0000000000' };
  assert.equal(authorizedAdsTxt(site,release),authorizedSeller(publisher));
  assert.equal(authorizedAds(site,{...release,ADSENSE_ENABLED:'true'}),undefined);
  assert.equal(authorizedAdsTxt(site,{...release,ADSENSE_ENABLED:'true'}),undefined);
  assert.equal(authorizedAdsTxt(site,{...release,SITE_RELEASE_APPROVED:'false'}),undefined);
  assert.equal(authorizedAdsTxt(site,{...release,SITE_INDEXABLE:'false'}),undefined);
  assert.equal(authorizedAdsTxt('https://other.example',release),undefined);
});
