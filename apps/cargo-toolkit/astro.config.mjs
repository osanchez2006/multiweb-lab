import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { approvedOrigin } from './src/lib/publication.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');

const site = approvedOrigin(process.env);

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
