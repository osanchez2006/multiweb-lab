import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const path of ['/', '/calculators/paint/', '/calculators/flooring/', '/calculators/tile/', '/how-it-works/', '/privacy/']) {
  test(`${path} responds, reflows and passes automated accessibility checks`, async ({ page }) => {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(report.violations).toEqual([]);
  });
}

test('navigate by keyboard from the home calculator links', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.locator('#category-flooring summary').press('Enter');
  await page.getByRole('link', { name: /^Tile calculator / }).press('Enter');
  await expect(page).toHaveURL(/\/calculators\/tile\/$/);
});

test('a missing route serves the site’s 404 and a route back to the calculators', async ({ page }) => {
  expect((await page.goto('/missing-tool/'))?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await page.getByRole('link', { name: 'Browse calculators' }).click();
  await page.locator('#category-decorating summary').click();
  await expect(page.getByRole('link', { name: /^Paint calculator / })).toBeVisible();
});

test('paint keeps the estimate across unit changes and downloads the priced CSV', async ({ page, baseURL }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/calculators/paint/');
  await expect(page.getByText('9.24 L', { exact: true })).toBeVisible();
  await page.getByLabel('Units', { exact: true }).selectOption('imperial');
  await expect(page.getByRole('spinbutton', { name: 'Paint coverage per coat' })).toHaveAccessibleDescription(/ft²\/US gal/);
  await expect(page.getByText('2 cans', { exact: true })).toBeVisible();
  await page.getByLabel(/Price per can/).fill('28.50');
  await expect(page.getByRole('button', { name: 'Download CSV' })).toBeHidden();
  await page.getByLabel('Currency', { exact: true }).selectOption('GBP');
  await page.getByRole('button', { name: 'Update estimate' }).click();
  await expect(page.getByRole('status')).toContainText('Buy 2 cans of paint');
  await expect(page.getByText('GBP 57.00', { exact: true })).toHaveCount(2);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download CSV' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('build-prep-kit-paint-shopping-list.csv');
  const csv = await readFile(await download.path(), 'utf8');
  expect(csv).toContain('Paint,2,can,1.32086026179,US gal,28.5,57,GBP');
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.filter((url) => new URL(url).origin !== new URL(baseURL!).origin)).toEqual([]);
});

test('flooring reports a relational error, updates after correction and resets', async ({ page }) => {
  await page.goto('/calculators/flooring/');
  const deduction = page.getByLabel('Area to subtract');
  await deduction.fill('20');
  await page.getByRole('button', { name: 'Update estimate' }).click();
  await expect(deduction).toBeFocused();
  await expect(deduction).toHaveAttribute('aria-invalid', 'true');
  await expect(deduction).toHaveAccessibleDescription(/must be smaller/);
  await deduction.fill('2');
  await page.getByLabel(/Underlay coverage per roll/).fill('10');
  await page.getByLabel(/Price per box/).fill('25');
  await page.getByLabel(/Price per underlay roll/).fill('14.50');
  await page.getByRole('button', { name: 'Update estimate' }).click();
  await expect(page.getByText('9 boxes', { exact: true })).toBeVisible();
  await expect(page.getByText('2 rolls', { exact: true })).toBeVisible();
  await expect(page.getByText('EUR 254.00', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset example' }).click();
  await expect(deduction).toHaveValue('0');
  await expect(page.getByText('10 boxes', { exact: true })).toBeVisible();
  await expect(page.getByText('Underlay', { exact: true })).toHaveCount(0);
});

test('tile validates fractional pack sizes and preserves an exact pack boundary in both units', async ({ page }) => {
  await page.goto('/calculators/tile/');
  await expect(page.getByText(/152 tiles total/)).toBeVisible();
  const perBox = page.getByLabel('Tiles per box');
  await perBox.fill('8.5');
  await page.getByRole('button', { name: 'Update estimate' }).click();
  expect(await perBox.evaluate((input: HTMLInputElement) => input.validity.stepMismatch)).toBe(true);
  await expect(page.getByRole('button', { name: 'Download CSV' })).toBeHidden();
  await perBox.fill('8');
  await page.getByLabel('Surface length').fill('2');
  await page.getByLabel('Surface width').fill('2');
  await page.getByLabel('Tile length').fill('500');
  await page.getByLabel('Tile width').fill('500');
  await page.getByLabel('Extra for waste').fill('0');
  for (const units of ['imperial', 'metric', 'imperial', 'metric']) {
    await page.getByLabel('Units', { exact: true }).selectOption(units);
    await page.getByRole('button', { name: 'Update estimate' }).click();
    await expect(page.getByText('2 boxes', { exact: true })).toBeVisible();
  }
});

const sketchCases = [
  { slug: 'paint', field: 'Room length', label: 'Room measurements schematic' },
  { slug: 'flooring', field: 'Room length', label: 'Flooring layout schematic' },
  { slug: 'tile', field: 'Surface length', label: 'Tile layout schematic' },
];

for (const { slug, field, label } of sketchCases) {
  test(`${slug} updates its measurement sketch before calculation and restores it on reset`, async ({ page }) => {
    await page.goto(`/calculators/${slug}/`);
    const sketch = page.getByRole('img', { name: label });
    const frame = sketch.locator('[data-sketch-frame]');
    const startingWidth = await frame.getAttribute('width');

    await page.getByLabel(field, { exact: true }).fill('8');
    await expect(frame).not.toHaveAttribute('width', startingWidth!);
    await expect(sketch).toHaveAccessibleDescription(/Length 8 m/);
    await page.getByLabel('Units', { exact: true }).selectOption('imperial');
    await expect(sketch).toHaveAccessibleDescription(/Length 26.25 ft/);

    await page.getByLabel(field, { exact: true }).fill('');
    await expect(sketch).toBeHidden();
    await expect(page.getByText('Enter dimensions within the field limits to see the sketch.')).toBeVisible();
    await page.getByRole('button', { name: 'Reset example' }).click();
    await expect(sketch).toBeVisible();
    await expect(frame).toHaveAttribute('width', startingWidth!);
  });
}

test('key material guidance stays available with JavaScript disabled', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto('/calculators/paint/');
    await expect(page.getByText(/Enable JavaScript to calculate/)).toBeVisible();
    await expect(page.getByText('9.24 L', { exact: true })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Room measurements schematic' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
    await page.getByText('What coverage should I enter?', { exact: true }).click();
    await expect(page.getByText(/Use the coverage per coat on the product label/)).toBeVisible();
  } finally {
    await page.close();
  }
});


test('Build Prep Kit identity appears in shared layout and metadata', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/\| Build Prep Kit$/);
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'Build Prep Kit');
  await expect(page.getByRole('link', { name: 'Build Prep Kit home', exact: true })).toBeVisible();
  await expect(page.locator('.footer-brand')).toHaveText('Build Prep Kit');
});
