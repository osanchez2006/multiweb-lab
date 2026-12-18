import { publicPaths } from '../lib/content';
import { indexable } from '../lib/site';

export function GET({ site }: { site?: URL }) {
  const urls = indexable && site ? publicPaths.map(path => '<url><loc>' + new URL(path, site).href + '</loc></url>') : [];
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>');
}
