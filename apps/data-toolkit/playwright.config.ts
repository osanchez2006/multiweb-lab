import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.MULTIWEB_TEST_PORT ?? 4393);
const external = process.env.DATA_TOOLKIT_PREVIEW_URL;
const url = external ? new URL(external).origin : `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/browser',
  retries: 0,
  use: { baseURL: url, acceptDownloads: true },
  webServer: external ? undefined : {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --ignore-lock`,
    url,
    reuseExistingServer: process.env.MULTIWEB_REUSE_PREVIEW === '1',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
