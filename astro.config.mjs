import { defineConfig } from 'astro/config';
import { writeFile } from 'node:fs/promises';

const site = process.env.WORK_TOOLKIT_SITE_URL?.trim();
const indexable = process.env.WORK_TOOLKIT_INDEXABLE === 'true';
if (site) {
  const origin = new URL(site);
  if (origin.protocol !== 'https:' || origin.href !== origin.origin + '/') {
    throw new Error('WORK_TOOLKIT_SITE_URL must be an HTTPS origin without a path.');
  }
}
if (indexable && (!site || new URL(site).hostname.endsWith('.workers.dev'))) {
  throw new Error('An indexable build requires an explicit commercial HTTPS origin.');
}
if (indexable && process.env.WORKERS_CI_BRANCH && process.env.WORKERS_CI_BRANCH !== 'main') {
  throw new Error('Workers Builds previews must be noindex.');
}

export default defineConfig({
  site, output: 'static', trailingSlash: 'always',
  integrations: [{
    name: 'work-toolkit-static-headers',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const headers = [
          '/*', '  X-Content-Type-Options: nosniff', '  Referrer-Policy: strict-origin-when-cross-origin',
          '  X-Frame-Options: DENY', '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
        ];
        if (!indexable) headers.push('  X-Robots-Tag: noindex, nofollow');
        await writeFile(new URL('_headers', dir), headers.join('\n') + '\n');
      },
    },
  }],
});
