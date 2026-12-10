import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { approvedOrigin } from './src/lib/publication.mjs';
import { assetHeaders } from './src/lib/asset-headers.mjs';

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
        await writeFile(new URL('_headers', dir), assetHeaders(Boolean(site)));
      },
    },
  }],
});
