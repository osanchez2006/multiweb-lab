import assert from 'node:assert/strict';
import test from 'node:test';
import { verifiedContact, legalProfile } from '../src/lib/legal-profile.mjs';
test('do not publish an unverified contact or incomplete legal details', () => {
  const contact = { SITE_PUBLIC_DOMAIN_BUILD:'true', SITE_CONTACT_VERIFIED:'true', SITE_CONTACT_EMAIL:'contact@buildprepkit.com' };
  assert.equal(verifiedContact({}), undefined);
  assert.equal(verifiedContact({...contact, SITE_CONTACT_VERIFIED:'false'}), undefined);
  assert.equal(verifiedContact({...contact, SITE_PUBLIC_DOMAIN_BUILD:'false'}), undefined);
  assert.equal(verifiedContact({...contact, SITE_CONTACT_EMAIL:'private@example.test'}), undefined);
  assert.equal(verifiedContact(contact), contact.SITE_CONTACT_EMAIL);
  assert.equal(legalProfile(contact), undefined);
  const legal = {...contact, SITE_LEGAL_APPROVED:'true', SITE_OWNER:'Synthetic owner', SITE_OPERATOR_ADDRESS:'Synthetic address', SITE_OPERATOR_TAX_ID:'Synthetic ID', SITE_PRIVACY_DETAILS:'Synthetic disclosure'};
  assert.equal(legalProfile(legal)?.owner, 'Synthetic owner');
  for (const key of ['SITE_OWNER','SITE_OPERATOR_ADDRESS','SITE_OPERATOR_TAX_ID','SITE_PRIVACY_DETAILS','SITE_LEGAL_APPROVED']) assert.equal(legalProfile({...legal,[key]:undefined}),undefined);
});
