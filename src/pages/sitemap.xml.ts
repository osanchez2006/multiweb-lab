import type { APIRoute } from 'astro';
import { toolPath } from '../content/catalog';
import { publishedContact } from '../lib/commercial';
import { slugs } from '../lib/tools';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/about/', '/how-it-works/', '/privacy/', '/limitations/', '/guides/flooring-boxes/', ...slugs.map(toolPath)];
  if (publishedContact(site?.href, process.env.SITE_CONTACT_EMAIL)) paths.push('/contact/');
  const entries = site ? paths.map((path) => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n') : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
