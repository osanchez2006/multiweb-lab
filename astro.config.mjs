import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { publication, readProduct } from './scripts/config.mjs';

const product = readProduct(JSON.parse(readFileSync(new URL('./toolkit.config.json', import.meta.url), 'utf8')));
const release = publication(product, process.env);
const version = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;
const sourceCommit = /^[a-f0-9]{40}$/.test(process.env.GITHUB_SHA ?? '') ? process.env.GITHUB_SHA : null;

export default defineConfig({
  site: release.origin,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  telemetry: false,
  integrations: [{
    name: 'multiweb-static-controls',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const headers = [
          '/*',
          '  X-Content-Type-Options: nosniff',
          '  Referrer-Policy: strict-origin-when-cross-origin',
          '  X-Frame-Options: DENY',
          ...(release.origin ? [] : ['  X-Robots-Tag: noindex, nofollow']),
        ].join('\n');
        const files = {
          '_headers': `${headers}\n`,
          'robots.txt': `User-agent: *\nAllow: /\n${release.origin ? `Sitemap: ${release.origin}/sitemap.xml\n` : ''}`,
        };
        if (!release.origin) files['release-info.json'] = JSON.stringify({ product: product.slug, version, commit: sourceCommit, stage: 'preview' }) + '\n';
        if (release.origin) {
          const routes = ['/', '/tools/', '/privacy/', '/guide/', ...product.tools.map(({ slug }) => `/tools/${slug}/`)];
          const urls = routes.map((route) => `  <url><loc>${release.origin}${route}</loc></url>`).join('\n');
          files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
        }
        if (release.seller) files['ads.txt'] = release.seller;
        await Promise.all(Object.entries(files).map(([name, body]) => writeFile(new URL(name, dir), body)));
      },
    },
  }],
});
