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
  telemetry: false,
  integrations: [{
    name: 'build-toolkit-preview-headers',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (!site) await writeFile(new URL('_headers', dir), '/*\n  X-Robots-Tag: noindex, nofollow\n');
      },
    },
  }],
});
