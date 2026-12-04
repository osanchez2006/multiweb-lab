import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';

if (existsSync('.env')) process.loadEnvFile('.env');

const branch = process.env.WORKERS_CI_BRANCH;
const indexable = process.env.CARGO_INDEXABLE === 'true' && (!branch || branch === 'main');
let site;

if (indexable) {
  const url = new URL(process.env.CARGO_SITE_URL ?? '');
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('CARGO_SITE_URL must be an HTTPS origin.');
  }
  site = url.origin;
}

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [{ name: 'cargo-static-headers', hooks: {
    'astro:build:done': async ({ dir }) => {
      const headers = [
        '/*',
        '  X-Content-Type-Options: nosniff',
        '  Referrer-Policy: strict-origin-when-cross-origin',
        '  X-Frame-Options: DENY',
        '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
      ];
      if (!site) headers.push('  X-Robots-Tag: noindex, nofollow');
      await writeFile(new URL('_headers', dir), `${headers.join('\n')}\n`);
    },
  } }],
  telemetry: false,
});
