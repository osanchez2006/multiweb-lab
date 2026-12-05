import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';

const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:4351').origin;
const routes = ['/', '/projects/', ...['paint', 'flooring', 'tile', 'concrete', 'pavers', 'brick', 'gravel', 'wallpaper']
  .map((tool) => `/calculators/${tool}/`)];
const viewport = { width: 390, height: 844 };
const browser = await chromium.launch();
const results = [];
const external = new Set();
const median = (values) => [...values].sort((a, b) => a - b)[1];

try {
  for (const route of routes) {
    const samples = [];
    for (let run = 0; run < 3; run++) {
      const context = await browser.newContext({ ...devices['Pixel 7'], viewport, deviceScaleFactor: 1 });
      try {
        await context.route('**/*', (request) => {
          const target = new URL(request.request().url());
          if (target.origin === origin) return request.continue();
          external.add(target.origin);
          return request.abort();
        });
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditions', {
          offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 93_750,
        });
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        await page.addInitScript(() => {
          window.measurement = { lcp: 0, shift: 0, interaction: undefined };
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) window.measurement.lcp = entry.startTime;
          }).observe({ type: 'largest-contentful-paint', buffered: true });

          let sessionStart = -Infinity;
          let lastShiftTime = -Infinity;
          let sessionScore = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (entry.hadRecentInput) continue;
              if (entry.startTime - lastShiftTime >= 1000 || entry.startTime - sessionStart >= 5000) {
                sessionStart = entry.startTime;
                sessionScore = 0;
              }
              lastShiftTime = entry.startTime;
              sessionScore += entry.value;
              window.measurement.shift = Math.max(window.measurement.shift, sessionScore);
            }
          }).observe({ type: 'layout-shift', buffered: true });

          document.addEventListener('click', (event) => {
            requestAnimationFrame(() => requestAnimationFrame(() => {
              window.measurement.interaction = performance.now() - event.timeStamp;
            }));
          }, { capture: true, once: true });
        });
        assert.equal((await page.goto(origin + route, { waitUntil: 'load' }))?.status(), 200);
        assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex');
        await page.waitForFunction(() => window.measurement.lcp > 0);
        const sample = await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise((resolve) => setTimeout(resolve, 600));
          const navigation = performance.getEntriesByType('navigation')[0];
          const resources = performance.getEntriesByType('resource');
          return {
            lcp: Math.round(window.measurement.lcp), shift: Number(window.measurement.shift.toFixed(5)),
            load: Math.round(navigation.loadEventEnd),
            javascript: resources.filter(({ name }) => new URL(name).pathname.endsWith('.js'))
              .reduce((sum, { encodedBodySize }) => sum + encodedBodySize, 0),
            transfer: [navigation, ...resources].reduce((sum, entry) => sum + entry.transferSize, 0),
            fits: document.documentElement.scrollWidth <= innerWidth,
          };
        });
        assert.ok(sample.fits, `Horizontal overflow at ${route}`);
        if (route !== '/') {
          const action = route === '/projects/' ? 'New project' : 'Update estimate';
          await page.getByRole('button', { name: action, exact: true }).click();
          await page.waitForFunction(() => window.measurement.interaction !== undefined);
          sample.interaction = Math.round(await page.evaluate(() => window.measurement.interaction));
          if (route === '/projects/') assert.ok(await page.getByRole('dialog').isVisible());
        }
        samples.push(sample);
      } finally {
        await context.close();
      }
    }
    results.push({
      route, lcpMs: median(samples.map(({ lcp }) => lcp)), cls: Math.max(...samples.map(({ shift }) => shift)),
      loadMs: median(samples.map(({ load }) => load)), jsBytes: median(samples.map(({ javascript }) => javascript)),
      transferredBytes: median(samples.map(({ transfer }) => transfer)),
      clickToTwoFramesMs: route === '/' ? null : median(samples.map(({ interaction }) => interaction)),
    });
  }
} finally {
  await browser.close();
}

console.table(results);
assert.deepEqual([...external], [], 'Development should not request third-party resources');
