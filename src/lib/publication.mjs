import { legalProfile } from './legal-profile.mjs';

/** Explicit local promotion, never a development preview. */
/** @param {Readonly<Record<string, string | undefined>>} env */
export function approvedReleaseContext(env) {
  return env.WORKERS_CI_BRANCH === 'release/build-prep-kit' &&
    env.SITE_RELEASE_APPROVED === 'true' &&
    env.SITE_URL === 'https://buildprepkit.com' &&
    env.SITE_PUBLISH_ORIGIN === 'https://buildprepkit.com';
}

/** Deny indexation unless production has been explicitly approved.
 * @param {Readonly<Record<string, string | undefined>>} env
 */
export function approvedOrigin(env) {
  if (env.SITE_INDEXABLE !== 'true' || (env.WORKERS_CI_BRANCH !== 'main' && !approvedReleaseContext(env))) return undefined;
  const raw = env.SITE_URL ?? '';
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.origin !== raw || url.port ||
      !url.hostname.includes('.') || /(^|\.)(workers\.dev|pages\.dev|localhost)$/.test(url.hostname) ||
      /^[\d.]+$/.test(url.hostname) || env.SITE_PUBLISH_ORIGIN !== raw) {
    throw new Error('Production requires a matching approved commercial HTTPS origin without a trailing slash.');
  }
  if (env.SITE_CONTENT_REVIEWED !== 'true' || !legalProfile(env) ||
      !env.SITE_CONTACT_EMAIL || env.SITE_CONTACT_EMAIL.length > 254 ||
      !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(env.SITE_CONTACT_EMAIL)) {
    throw new Error('Production requires reviewed content, an approved operator and a valid contact email.');
  }
  return url.origin;
}
