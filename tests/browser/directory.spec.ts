import { expect, test } from '@playwright/test';
import { slugs } from '../../src/lib/tools';

test('filters the HTML tool catalog by search terms and category', async ({ page }) => {
  await page.goto('/');
  const search = page.getByLabel('Search tools');
  const categories = page.getByLabel('Category', { exact: true });
  await search.fill('patio');
  await expect(page.getByRole('link', { name: /Paver calculator/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Paint calculator/ })).toBeHidden();
  await categories.selectOption({ label: 'Painting & decorating' });
  await expect(page.getByText('No tools match your search.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(search).toBeFocused();
  await categories.selectOption({ label: 'Project planning' });
  await expect(page.locator('.tool-cards').getByRole('link', { name: /My Projects/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Paver calculator/ })).toBeHidden();
});

test('all calculators remain linked with JavaScript disabled', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto('/');
    await expect(page.locator('.tool-cards').getByRole('link')).toHaveCount(slugs.length + 1);
    await expect(page.getByLabel('Search tools')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally { await page.close(); }
});
