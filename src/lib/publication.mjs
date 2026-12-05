/** Fail closed: only an explicitly authorized production build can index.
 * @param {Record<string, string | undefined>} env
 */
export function approvedOrigin(env) {
  if (env.CARGO_INDEXABLE !== 'true' || env.WORKERS_CI_BRANCH !== 'main') return undefined;
  const raw = env.CARGO_SITE_URL ?? '';
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.origin !== raw || url.port ||
      !url.hostname.includes('.') || /(^|\.)(workers\.dev|pages\.dev|localhost)$/.test(url.hostname) ||
      /^[\d.]+$/.test(url.hostname) || env.CARGO_PUBLISH_ORIGIN !== raw) {
    throw new Error('Production requires an approved commercial HTTPS origin without a trailing slash.');
  }
  if (env.CARGO_CONTENT_REVIEWED !== 'true' || !env.CARGO_OWNER?.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(env.CARGO_CONTACT ?? '')) {
    throw new Error('Production requires reviewed content, an approved operator and a valid contact email.');
  }
  return url.origin;
}
