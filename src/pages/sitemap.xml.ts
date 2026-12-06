import { routes } from '../lib/site';

export const GET = ({ site }: { site?: URL }) => new Response(
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${site ? routes.map((path) => `<url><loc>${new URL(path, site).href}</loc></url>`).join('') : ''}</urlset>`,
  { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
);
