/** @param {Readonly<Record<string, string | undefined>>} env */
export function verifiedContact(env) {
  return env.SITE_PUBLIC_DOMAIN_BUILD === 'true' && env.SITE_CONTACT_VERIFIED === 'true' &&
    env.SITE_CONTACT_EMAIL === 'contact@buildprepkit.com' ? env.SITE_CONTACT_EMAIL : undefined;
}
/** @param {Readonly<Record<string, string | undefined>>} env */
export function legalProfile(env) {
  const email = verifiedContact(env);
  const owner = env.SITE_OWNER?.trim();
  const address = env.SITE_OPERATOR_ADDRESS?.trim();
  const taxId = env.SITE_OPERATOR_TAX_ID?.trim();
  const privacyDetails = env.SITE_PRIVACY_DETAILS?.trim();
  if (env.SITE_LEGAL_APPROVED !== 'true' || !email || !owner || !address || !taxId || !privacyDetails) return undefined;
  return { owner, address, taxId, email, privacyDetails };
}
