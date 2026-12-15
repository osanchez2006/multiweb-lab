import type { APIRoute } from 'astro';
import { toolPath } from '../content/catalog';
import { verifiedContact, legalProfile } from '../lib/legal-profile.mjs';
import { guides } from '../content/guides';
import { slugs } from '../lib/tools';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/about/', '/how-it-works/', '/privacy/', '/limitations/', '/guides/', '/widgets/', '/guides/flooring-boxes/', ...guides.map((guide) => `/guides/${guide.slug}/`), ...slugs.map(toolPath)];
  if (verifiedContact(process.env)) paths.push('/contact/');
  if (legalProfile(process.env)) paths.push('/legal/');
  const entries = site ? paths.map((path) => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n') : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
