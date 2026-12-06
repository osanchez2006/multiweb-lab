import { chromium } from 'playwright';

const origin = process.argv[2] ?? 'http://127.0.0.1:4419';
const browser = await chromium.launch();
const routes = new Map([['/', null], ['/planner/', '#next-month'], ['/tools/work-hours-calculator/', 'form[data-calculator] button[type=submit]']]);
try {
  for (const [route, buttonSelector] of routes) {
    const samples = [];
    for (let run = 0; run < 3; run += 1) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2, hasTouch: true });
      const page = await context.newPage();
      let transfer = 0;
      let script = 0;
      const domains = new Set();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750, connectionType: 'cellular3g',
      });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const scripts = new Set();
      cdp.on('Network.responseReceived', ({ type, requestId, response }) => {
        const resource = new URL(response.url);
        if (resource.protocol === 'https:' || resource.protocol === 'http:') domains.add(resource.origin);
        if (type === 'Script') scripts.add(requestId);
      });
      cdp.on('Network.loadingFinished', ({ encodedDataLength, requestId }) => {
        transfer += encodedDataLength;
        if (scripts.has(requestId)) script += encodedDataLength;
      });
      await page.addInitScript(() => {
        window.sample = { lcp: 0, cls: 0 };
        let current = 0;
        let first = 0;
        let previous = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) window.sample.lcp = entry.startTime;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.hadRecentInput) continue;
            if (current && entry.startTime - previous < 1000 && entry.startTime - first < 5000) current += entry.value;
            else { current = entry.value; first = entry.startTime; }
            previous = entry.startTime;
            window.sample.cls = Math.max(window.sample.cls, current);
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(new URL(route, origin).href, { waitUntil: 'networkidle' });
      const timing = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        return { lcpMs: Math.round(window.sample.lcp), cls: window.sample.cls, loadMs: Math.round(nav.loadEventEnd) };
      });
      let interactionMs;
      if (buttonSelector) {
        interactionMs = await page.evaluate((selector) => new Promise((resolve) => {
          const button = document.querySelector(selector);
          if (!(button instanceof HTMLButtonElement) || button.matches(':disabled')) throw new Error('Interaction is unavailable');
          const start = performance.now();
          button.click();
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(Math.round(performance.now() - start))));
        }), buttonSelector);
      }
      samples.push({ ...timing, interactionMs, transferBytes: transfer, scriptBytes: script, origins: [...domains] });
      await context.close();
    }
    console.log(JSON.stringify({ route, samples }));
  }
} finally {
  await browser.close();
}
