import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.CARGO_TEST_PORT ?? '4363');
const previewOrigin = process.env.CARGO_PREVIEW_TEST_ORIGIN;
const baseURL = previewOrigin ?? `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/browser',
  workers: 2,
  fullyParallel: true,
  use: { baseURL },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 320, height: 760 } } },
  ],
  webServer: previewOrigin ? undefined : {
    command: `node node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port ${port}`,
    url: baseURL,
    env: { ASTRO_TELEMETRY_DISABLED: '1' },
    reuseExistingServer: process.env.CARGO_REUSE_PREVIEW === '1',
  },
});
