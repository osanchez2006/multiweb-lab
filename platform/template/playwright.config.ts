import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.MULTIWEB_TEST_PORT ?? 4393);
const url = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/browser',
  retries: 0,
  use: { baseURL: url, acceptDownloads: true },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --ignore-lock`,
    url,
    reuseExistingServer: process.env.MULTIWEB_REUSE_PREVIEW === '1',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
