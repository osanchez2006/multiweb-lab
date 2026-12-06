import { indexable } from '../lib/site';

export function GET({ site }: { site?: URL }) {
  const sitemap = indexable && site ? 'Sitemap: ' + new URL('/sitemap.xml', site).href + '\n' : '';
  return new Response('User-agent: *\nAllow: /\n' + sitemap);
}
