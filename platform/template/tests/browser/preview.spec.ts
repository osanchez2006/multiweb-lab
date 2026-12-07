import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('runs a local estimate, persists it and downloads a CSV', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Browse tools' }).click();
  await page.getByRole('link', { name: 'Package and waste estimator' }).click();
  await page.getByLabel('Measured area').fill('40');
  await page.getByRole('button', { name: 'Calculate' }).click();
  await expect(page.getByText('18 packages for 44')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Measured area')).toHaveValue('40');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('estimate.csv');
  expect(await readFile(await download.path(), 'utf8')).toContain('40,"m2",10,2.5,44,18');
});

test('publishes readable noindex and accessible content without external requests', async ({ page }) => {
  const remote: string[] = [];
  page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1:')) remote.push(request.url()); });
  await page.goto('/tools/waste-estimator/');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  expect(remote).toEqual([]);
});

test('rejects an incompatible backup without losing the current result', async ({ page }) => {
  await page.goto('/tools/waste-estimator/');
  await page.getByRole('button', { name: 'Calculate' }).click();
  await page.getByLabel('Restore a JSON backup').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"namespace":"another-toolkit","version":1,"data":{}}') });
  await expect(page.locator('[data-status]')).toContainText('different tool or version');
  await expect(page.getByText('9 packages for 22')).toBeVisible();
});


test('first click is not lost when JavaScript loads slowly', async ({page}) => {
 let release!:()=>void; const gate=new Promise<void>(r=>release=r);
 await page.route('**/_astro/*.js',async route=>{await gate;await route.continue();});
 await page.goto('/tools/waste-estimator/',{waitUntil:'commit'});
 try{await expect(page.getByRole('button',{name:'Calculate'})).toBeDisabled();}finally{release();}
 await page.getByRole('button',{name:'Calculate'}).click();await expect(page.getByText('9 packages for 22')).toBeVisible();
});
