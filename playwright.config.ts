import { defineConfig, devices } from '@playwright/test';

const port = process.env.WORK_TOOLKIT_E2E_PORT ?? '4419';
const external = process.env.WORK_TOOLKIT_PREVIEW_URL;
const baseURL = external ? new URL(external).origin : 'http://127.0.0.1:' + port;

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  workers: 2,
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: external ? undefined : {
    command: 'npm run preview -- --ignore-lock --host 127.0.0.1 --port ' + port,
    url: baseURL,
    timeout: 25_000,
  },
});
