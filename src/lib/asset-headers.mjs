/** Static assets: keep search protection in beta, and trial CSP without blocking functionality.
 * @param {boolean} indexable
 */
export function assetHeaders(indexable) {
  const lines = ['/*', '  X-Content-Type-Options: nosniff', '  Referrer-Policy: strict-origin-when-cross-origin', '  X-Frame-Options: DENY', '  Permissions-Policy: camera=(), microphone=(), geolocation=()'];
  if (!indexable) lines.push('  X-Robots-Tag: noindex, nofollow', "  Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  return lines.join('\n') + '\n';
}
