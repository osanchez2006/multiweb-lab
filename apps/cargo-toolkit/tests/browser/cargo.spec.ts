import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = ['/', '/tools/', '/shipment/', '/tools/cbm/', '/tools/dimensional-weight/', '/tools/pallet/', '/privacy/'];
const csv = 'sku,length,width,height,length_unit,weight,weight_unit,quantity\nIMPORTED,100,100,100,cm,12,kg,2\n';

test('links, index guards, response codes, horizontal fit and no third-party requests', async ({ page, request }) => {
  for (const route of routes) {
    const destinations = new Set<string>();
    const collect = (outgoing: { url(): string }) => destinations.add(new URL(outgoing.url()).origin);
    page.on('request', collect);
    const response = await page.goto(route);
    await page.waitForLoadState('networkidle');
    page.off('request', collect);
    expect(response?.status()).toBe(200);
    if (process.env.CARGO_PREVIEW_TEST_ORIGIN) expect(response?.headers()['x-robots-tag']).toContain('noindex');
    expect([...destinations]).toEqual([new URL(page.url()).origin]);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
    const width = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(width[0]).toBeLessThanOrEqual(width[1]);
    const links = await page.locator('a[href^="/"]').evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')));
    for (const link of links) expect(routes).toContain(link);
  }
  const missing = await page.goto('/nothing-to-ship-here/');
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).not.toContain('Sitemap:');
  const sitemap = await request.get('/sitemap.xml');
  expect(await sitemap.text()).not.toContain('<loc>');
  expect((await request.get('/ads.txt')).status()).toBe(404);
  // A deployed preview must be checked via its actual HTTP headers, not a local build file.
  if (process.env.CARGO_PREVIEW_TEST_ORIGIN) {
    expect(missing?.headers()['x-robots-tag']).toMatch(/\bnoindex\b/i);
  } else {
    expect(await readFile('dist/_headers', 'utf8')).toContain('X-Robots-Tag: noindex, nofollow');
  }
});

test('estimate volume and carry the carton to the integrated plan', async ({ page }) => {
  await page.goto('/tools/cbm/');
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.locator('[data-result]')).toContainText('0.504 m³');
  await page.getByRole('button', { name: 'Use carton in shipment planner' }).click();
  await expect(page.getByRole('heading', { name: 'Shipment planner', exact: true })).toBeVisible();
  await expect(page.locator('[data-transfer-message]')).toBeEmpty();
  await expect(page.locator('[data-planner] [role=status]')).toContainText('Carton added from the calculator');
  await expect(page.getByRole('heading', { name: 'Untitled shipment' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('group', { name: 'Carton 1' }).getByLabel('Quantity')).toHaveValue('6');
  await expect(page.locator('[data-item]')).toHaveCount(1);
});

test('edit and duplicate rows, recalculate, compare rates and keep a saved plan', async ({ page }) => {
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  const summary = page.getByRole('region', { name: 'Shipment summary' });
  await expect(summary).toContainText('0.2736 m³');
  await expect(summary).toContainText('USD 118.55');
  await expect(summary).toContainText('67 kg');
  await expect(summary).toContainText('Option B');
  await page.getByRole('button', { name: 'Duplicate carton 2' }).click();
  await expect(page.getByRole('button', { name: 'Download JSON' })).toBeDisabled();
  await page.getByRole('group', { name: 'Carton 3' }).getByLabel('SKU or label').fill('PICK-02');
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  await expect(summary).toContainText('PICK-02');
  await expect(page.locator('[data-planner] [role=status]')).toContainText('saved in this browser');
  await page.reload();
  await expect(summary).toContainText('PICK-02');
  await page.getByRole('button', { name: 'Remove carton 3' }).click();
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  await expect(summary).not.toContainText('PICK-02');
});

test('recompute under a different weight model with editable billing rules', async ({ page }) => {
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByText('Compare two billing profiles and rates', { exact: true }).click();
  const first = page.getByRole('group', { name: 'Option A' });
  await first.getByLabel('Compare and round by').selectOption('shipment');
  await first.getByLabel('Weight increment').fill('0');
  await first.getByLabel('Rate per billing kg or lb').fill('2');
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  const result = page.getByRole('region', { name: 'Shipment summary' });
  await expect(result).toContainText('54.72 kg');
  await expect(result).toContainText('USD 117.44');
  await expect(result).toContainText('Whole shipment');
});

test('pallet size, rotation guard and print summary preserve the worked result', async ({ page }) => {
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  const pallet = page.locator('[data-pallet-form]');
  await pallet.getByLabel('Deck width').fill('120');
  await page.getByRole('button', { name: 'Estimate pallet capacity' }).click();
  await expect(pallet.locator('.pallet-grid span')).toHaveCount(6);
  await expect(pallet.getByText('24', { exact: true })).toBeVisible();
  await pallet.getByLabel('Cargo payload limit (kg)').fill('10');
  await page.getByRole('button', { name: 'Estimate pallet capacity' }).click();
  await expect(pallet.getByText('2', { exact: true })).toHaveCount(2);
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('heading', { name: 'Shipment summary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Print summary' })).toBeHidden();
  await expect(pallet.getByText('Cartons per pallet')).toBeVisible();
});

test('download, import and recover without losing a valid shipment', async ({ page }) => {
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  const [{ path: csvPath }] = await Promise.all([
    page.waitForEvent('download').then(async (download) => ({ path: await download.path() })),
    page.getByRole('button', { name: 'Export item CSV' }).click(),
  ]);
  expect(await readFile(csvPath, 'utf8')).toContain('LIGHT-01');
  const [backup] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download JSON' }).click()]);
  const backupPath = await backup.path();
  await page.getByLabel('Import carton CSV').setInputFiles({ name: 'in.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await expect(page.getByRole('region', { name: 'Shipment summary' })).toContainText('IMPORTED');
  await page.getByLabel('Restore JSON backup').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('<bad>') });
  await expect(page.locator('[data-transfer-message]')).toContainText('Import failed');
  await expect(page.getByRole('region', { name: 'Shipment summary' })).toContainText('IMPORTED');
  await page.getByLabel('Restore JSON backup').setInputFiles(backupPath);
  await expect(page.getByRole('region', { name: 'Shipment summary' })).toContainText('LIGHT-01');
});

test('native form rejects malformed values and offers local storage reset', async ({ page }) => {
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  const carton = page.getByRole('group', { name: 'Carton 1' });
  await carton.getByLabel('Quantity').fill('2.5');
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  await expect(page.getByRole('button', { name: 'Export item CSV' })).toBeDisabled();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Clear saved data' }).click();
  await expect(page.locator('[data-transfer-message]')).toHaveText('Saved shipment cleared.');
  await page.reload();
  await expect(carton.getByLabel('Quantity')).toHaveValue('1');
  await expect(carton.getByLabel('Length', { exact: true })).toHaveValue('');
});

test('quick calculators work individually with the documented example', async ({ page }) => {
  await page.goto('/tools/dimensional-weight/');
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.locator('[data-result]')).toContainText('102 kg');
  await page.goto('/tools/pallet/');
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.locator('[data-result]')).toContainText('24');
  await expect(page.locator('.pallet-grid span')).toHaveCount(6);
});

test('axe checks the main pages and populated forms against WCAG A and AA rules', async ({ page }) => {
  for (const route of ['/', '/tools/', '/shipment/', '/tools/cbm/', '/tools/dimensional-weight/', '/tools/pallet/', '/privacy/']) {
    await page.goto(route);
    if (await page.getByRole('button', { name: 'Load example' }).count()) await page.getByRole('button', { name: 'Load example' }).click();
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(scan.violations).toEqual([]);
  }
});

test('a pending file import cannot replace more recent edits', async ({ page }) => {
  await page.addInitScript(() => {
    const original = File.prototype.text;
    File.prototype.text = async function () {
      if (this.name === 'slow.csv') {
        document.documentElement.dataset.importTest = 'waiting';
        await new Promise<void>((resolve) => document.addEventListener('cargo-test:resume-import', () => resolve(), { once: true }));
        document.documentElement.dataset.importTest = 'released';
      }
      return original.call(this);
    };
  });
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByLabel('Import carton CSV').setInputFiles({ name: 'slow.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await expect(page.locator('html')).toHaveAttribute('data-import-test', 'waiting');
  await page.getByRole('group', { name: 'Carton 1' }).getByLabel('Quantity').fill('4');
  await page.evaluate(() => document.dispatchEvent(new Event('cargo-test:resume-import')));
  await expect(page.locator('html')).toHaveAttribute('data-import-test', 'released');
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  const summary = page.getByRole('region', { name: 'Shipment summary' });
  await expect(summary).toContainText('0.3576 m³');
  await expect(summary).not.toContainText('IMPORTED');
  await page.reload();
  await expect(summary).toContainText('0.3576 m³');
});


test('a stale tab cannot silently overwrite a more recent stored shipment', async ({ page, context }) => {
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  const second = await context.newPage();
  await second.goto('/shipment/');
  await page.getByLabel('Shipment name').fill('Newer shipment');
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  await second.getByLabel('Shipment name').fill('Stale shipment');
  await second.getByRole('button', { name: 'Calculate and save' }).click();
  await expect(second.locator('[data-planner] [role=status]')).toContainText('Not saved: another tab');
  await expect(second.getByRole('button', { name: 'Download JSON' })).toBeEnabled();
  await page.reload();
  await expect(page.getByLabel('Shipment name')).toHaveValue('Newer shipment');
  await second.close();
});

test('unreadable storage can be recovered and is not overwritten by calculation', async ({ page }) => {
  const key = 'multiweb:cargo-toolkit:plan:v1';
  await page.goto('/shipment/');
  await page.evaluate((key) => localStorage.setItem(key, 'broken data'), key);
  await page.reload();
  const recover = page.getByRole('button', { name: 'Download unreadable stored data' });
  await expect(recover).toBeVisible();
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.locator('[data-planner] [role=status]')).toContainText('Not saved: stored data is unreadable');
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe('broken data');
  const [backup] = await Promise.all([page.waitForEvent('download'), recover.click()]);
  const path = await backup.path();
  expect(await readFile(path, 'utf8')).toBe('broken data');
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Clear saved data' }).click();
  await expect(page.locator('[data-transfer-message]')).toHaveText('Saved shipment cleared.');
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBeNull();
});

test('opens, renames, duplicates and deletes independent shipments with a draft guard', async ({ page }) => {
  await page.goto('/shipment/');
  const plannerStatus = page.locator('[data-planner] [role=status]');
  const names = page.getByLabel('Choose a saved shipment');
  const library = page.getByRole('region', { name: 'Saved shipments' });
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(plannerStatus).toContainText('saved in this browser');
  await page.getByLabel('Shipment name').fill('Outbound');
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  await expect(plannerStatus).toContainText('saved in this browser');

  await library.getByRole('button', { name: 'Duplicate shipment' }).click();
  await expect(page.getByLabel('Shipment name')).toHaveValue('Outbound (copy)');
  await page.getByLabel('Shipment name').fill('Return');
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  await expect(plannerStatus).toContainText('saved in this browser');

  await names.selectOption({ label: 'Outbound' });
  await page.getByLabel('Shipment name').fill('Unsaved return');
  page.once('dialog', (dialog) => dialog.dismiss());
  await library.getByRole('button', { name: 'Open shipment' }).click();
  await expect(page.getByLabel('Shipment name')).toHaveValue('Unsaved return');
  page.once('dialog', (dialog) => dialog.accept());
  await library.getByRole('button', { name: 'Open shipment' }).click();
  await expect(page.getByLabel('Shipment name')).toHaveValue('Outbound');
  await page.reload();
  await expect(page.getByLabel('Shipment name')).toHaveValue('Outbound');

  page.once('dialog', (dialog) => dialog.dismiss());
  await library.getByRole('button', { name: 'Delete shipment' }).click();
  await expect(names.getByRole('option', { name: 'Outbound', exact: true })).toHaveCount(1);
  page.once('dialog', (dialog) => dialog.accept());
  await library.getByRole('button', { name: 'Delete shipment' }).click();
  await expect(names.getByRole('option', { name: 'Outbound', exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Shipment name')).toHaveValue('Return');

  await library.getByRole('button', { name: 'New shipment' }).click();
  await expect(page.getByLabel('Shipment name')).toHaveValue('');
  await expect(names.getByRole('option', { name: 'Return', exact: true })).toHaveCount(1);
});

test('opens legacy data and restores its portable backup as a separate saved shipment', async ({ page }) => {
  const key = 'multiweb:cargo-toolkit:plan:v1';
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.locator('[data-planner] [role=status]')).toContainText('saved in this browser');
  const [backup] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download JSON' }).click()]);
  const raw = await readFile(await backup.path(), 'utf8');
  expect(JSON.parse(raw).version).toBe(1);

  await page.evaluate(({ key, raw }) => {
    localStorage.setItem(key, raw);
    sessionStorage.removeItem('multiweb:cargo-toolkit:editing:v2');
  }, { key, raw });
  await page.reload();
  await expect(page.getByLabel('Shipment name')).toHaveValue('Sample shipment');
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).version, key)).toBe(1);
  await page.getByLabel('Restore JSON backup').setInputFiles(await backup.path());
  await expect(page.locator('[data-transfer-message]')).toContainText('Shipment imported and saved');
  const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), key);
  expect(stored.version).toBe(2);
  expect(stored.shipments).toHaveLength(2);
  expect(new Set(stored.shipments.map((entry: { id: string }) => entry.id)).size).toBe(2);
  expect(stored.shipments.map((entry: { plan: { version: number } }) => entry.plan.version)).toEqual([1, 1]);
});

test('queues concurrent writes under Web Locks and retains the losing draft for export', async ({ page, context }) => {
  const key = 'multiweb:cargo-toolkit:plan:v1';
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.locator('[data-planner] [role=status]')).toContainText('saved in this browser');
  const second = await context.newPage();
  await second.goto('/shipment/');
  await page.evaluate((key) => {
    void navigator.locks.request(key, async () => {
      document.documentElement.dataset.shipmentLock = 'ready';
      await new Promise<void>((resolve) => document.addEventListener('cargo-test:release', () => resolve(), { once: true }));
    });
  }, key);
  await expect(page.locator('html')).toHaveAttribute('data-shipment-lock', 'ready');
  await page.getByLabel('Shipment name').fill('Locked first');
  await second.getByLabel('Shipment name').fill('Locked second');
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  await expect.poll(() => page.evaluate(async (key) => (await navigator.locks.query()).pending?.filter(({ name }) => name === key).length, key)).toBe(1);
  await second.getByRole('button', { name: 'Calculate and save' }).click();
  await expect.poll(() => page.evaluate(async (key) => (await navigator.locks.query()).pending?.filter(({ name }) => name === key).length, key)).toBe(2);
  await page.evaluate(() => document.dispatchEvent(new Event('cargo-test:release')));
  await expect(page.locator('[data-planner] [role=status]')).toContainText('saved in this browser');
  await expect(second.locator('[data-planner] [role=status]')).toContainText('Not saved: another tab');
  await expect(second.getByRole('button', { name: 'Download JSON' })).toBeEnabled();
  await expect(second.getByLabel('Shipment name')).toHaveValue('Locked second');
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).shipments[0].plan.title, key)).toBe('Locked first');
  await second.close();
});

test('retains the snapshot guard in a browser without Web Locks', async ({ page, context }) => {
  await context.addInitScript(() => Object.defineProperty(navigator, 'locks', { value: undefined }));
  const mainStatus = page.locator('[data-planner] [role=status]');
  await page.goto('/shipment/');
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(mainStatus).toContainText('saved in this browser');
  const stale = await context.newPage();
  await stale.goto('/shipment/');
  await page.getByLabel('Shipment name').fill('Current');
  await page.getByRole('button', { name: 'Calculate and save' }).click();
  await expect(mainStatus).toContainText('saved in this browser');
  await stale.getByLabel('Shipment name').fill('Old draft');
  await stale.getByRole('button', { name: 'Calculate and save' }).click();
  await expect(stale.locator('[data-planner] [role=status]')).toContainText('Not saved: another tab');
  stale.once('dialog', (dialog) => dialog.accept());
  await stale.getByRole('button', { name: 'Reload saved shipments' }).click();
  await expect(stale.getByLabel('Shipment name')).toHaveValue('Current');
  await stale.close();
});
