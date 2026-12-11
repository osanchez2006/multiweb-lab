import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('consolidates matching supplies across zones, tracks purchases and exports a safe list', async ({ page }) => {
  await page.goto('/projects/');
  await page.getByRole('button', { name: 'New project', exact: true }).click();
  await page.getByLabel('Project name', { exact: true }).fill('Two rooms');
  await page.getByRole('button', { name: 'Save project', exact: true }).click();
  for (const room of ['Upstairs', 'Downstairs']) {
    await page.getByLabel('New zone name').fill(room);
    await page.getByRole('button', { name: 'Add zone' }).click();
  }
  await page.goto('/calculators/paint/');
  for (const room of ['Upstairs', 'Downstairs']) {
    await page.getByRole('button', { name: 'Save to project' }).click();
    await page.getByLabel('Estimate name').fill(room);
    await page.getByLabel('Room or zone').selectOption({ label: room });
    await page.getByRole('button', { name: 'Save estimate', exact: true }).click();
  }
  await page.getByRole('link', { name: 'Open project' }).click();
  const shopping = page.getByRole('region', { name: 'Project shopping list' });
  for (const room of ['Upstairs', 'Downstairs']) {
    await shopping.getByRole('button', { name: `Edit ${room}`, exact: true }).click();
    await page.getByLabel('Product reference (optional)').fill('Build Supply / W-5');
    await page.getByLabel(/Override price/).fill('20');
    await page.getByRole('button', { name: 'Save material' }).click();
  }
  await expect(shopping.getByText('4 cans', { exact: true })).toBeVisible();
  await shopping.getByLabel('Shopping list zone').selectOption({ label: 'Upstairs' });
  await expect(shopping.getByText('2 cans', { exact: true })).toBeVisible();
  await shopping.getByRole('checkbox', { name: /Purchased Paint/ }).check();
  await shopping.getByLabel('Shopping list zone').selectOption({ label: 'All zones' });
  await shopping.getByLabel('Purchase status').selectOption('pending');
  await expect(shopping.getByText('2 cans', { exact: true })).toBeVisible();
  await shopping.getByRole('button', { name: 'Add material' }).click();
  await page.getByLabel('Material name').fill('=2+2');
  await page.getByLabel('Quantity', { exact: true }).fill('1');
  await page.getByLabel('Purchase unit', { exact: true }).fill('roll');
  await page.getByLabel('Material currency').selectOption('USD');
  await page.getByLabel('Price per purchase unit (optional)').fill('2');
  await page.getByRole('button', { name: 'Save material' }).click();
  await expect(shopping.getByText(/Known subtotal: USD/)).toContainText('2.00');
  const pending = page.waitForEvent('download');
  await shopping.getByRole('button', { name: 'Export shopping CSV' }).click();
  const csv = await readFile(await (await pending).path(), 'utf8');
  expect(csv).toContain("'=2+2,1,roll");
  await page.emulateMedia({ media: 'print' });
  await expect(shopping.getByRole('button', { name: 'Add material' })).toBeHidden();
  await expect(shopping.getByText('2 cans', { exact: true })).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations).toEqual([]);
});
