import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.BUILDTOOLKIT_TEST_PORT ?? '4321');
const external = process.env.BUILD_TOOLKIT_PREVIEW_URL;
const baseURL = external ? new URL(external).origin : `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  workers: 2,
  use: { baseURL },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 320, height: 760 } } },
  ],
  webServer: external ? undefined : {
    command: `node node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port ${port}`,
    url: baseURL,
    env: { ASTRO_TELEMETRY_DISABLED: '1' },
    reuseExistingServer: process.env.BUILDTOOLKIT_REUSE_PREVIEW === '1',
  },
});
