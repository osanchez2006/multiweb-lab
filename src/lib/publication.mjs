/** Only explicitly authorized production builds may expose commercial metadata.
 * @param {Record<string, string | undefined>} env
 */
export function approvedOrigin(env) {
  if (env.WORK_TOOLKIT_INDEXABLE !== 'true' || env.WORKERS_CI_BRANCH !== 'main') return undefined;
  const raw = env.WORK_TOOLKIT_SITE_URL ?? '';
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.origin !== raw || url.port ||
      !url.hostname.includes('.') || /(^|\.)(workers\.dev|pages\.dev|localhost)$/.test(url.hostname) ||
      /^[\d.]+$/.test(url.hostname) || env.WORK_TOOLKIT_PUBLISH_ORIGIN !== raw) {
    throw new Error('Production requires a matching approved commercial HTTPS origin without a trailing slash.');
  }
  if (env.WORK_TOOLKIT_CONTENT_REVIEWED !== 'true' || !env.WORK_TOOLKIT_OWNER?.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(env.WORK_TOOLKIT_CONTACT ?? '')) {
    throw new Error('Production requires reviewed content, an approved operator and a valid contact email.');
  }
  return url.origin;
}
