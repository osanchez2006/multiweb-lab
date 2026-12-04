import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');
const workersBranch = process.env.WORKERS_CI_BRANCH;
const configuredUrl = process.env.SITE_URL;
let site;

if (configuredUrl && (!workersBranch || workersBranch === 'main')) {
  const url = new URL(configuredUrl);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be an HTTPS origin, for example https://build-toolkit.example.');
  }
  site = url.origin;
}

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  telemetry: false,
});
