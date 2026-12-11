import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('audits a three-room estimate, exports the totals and resets a changed purchase', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const field = (name: string) => page.getByLabel(name, { exact: true });
  await page.goto('/projects/');
  await button('New project').click();
  await field('Project name').fill('Three-room audit');
  await button('Save project').click();
  for (const zone of ['Living room', 'Bedroom', 'Bathroom']) {
    await field('New zone name').fill(zone);
    await button('Add zone').click();
  }
  const cases = [
    { slug: 'flooring', name: 'Living room floor', zone: 'Living room', fields: {
      length: '5', width: '4', deduction: '0', waste: '10', pack: '2.2', price: '25',
    }, result: '10 boxes', cost: '250.00' },
    { slug: 'paint', name: 'Bedroom walls', zone: 'Bedroom', fields: {
      length: '5', width: '4', height: '2.5', deduction: '3', coats: '2', coverage: '10', waste: '10', pack: '5', price: '28',
    }, result: '2 cans', cost: '56.00' },
    { slug: 'tile', name: 'Bathroom tiles', zone: 'Bathroom', fields: {
      length: '4', width: '3', deduction: '0', tileLength: '300', tileWidth: '300', perBox: '8', waste: '10', price: '11.50',
    }, result: '19 boxes', cost: '218.50' },
  ];
  for (const item of cases) {
    await page.goto(`/calculators/${item.slug}/`);
    await field('Units').selectOption('metric');
    await field('Currency').selectOption('EUR');
    for (const [id, value] of Object.entries(item.fields)) await page.locator(`[data-field="${id}"]`).fill(value);
    await button('Update estimate').click();
    await expect(page.getByText(item.result, { exact: true })).toBeVisible();
    await expect(page.locator('[data-cost]')).toHaveText(new RegExp(`^EUR\\s+${item.cost.replace('.', '\\.')}\$`));
    if (item.slug === 'paint') await expect(page.getByText('9.24 L', { exact: true })).toBeVisible();
    if (item.slug === 'tile') await expect(page.getByText('147 tiles', { exact: true })).toBeVisible();
    await button('Save to project').click();
    await field('Estimate name').fill(item.name);
    await field('Room or zone').selectOption({ label: item.zone });
    await button('Save estimate').click();
  }
  await page.getByRole('link', { name: 'Open project' }).click();
  await page.reload();
  const shopping = page.getByRole('region', { name: 'Project shopping list' });
  const list = shopping.locator('[data-shopping-rows]');
  await expect(shopping.getByText(/Known subtotal: EUR\s+524\.50/)).toBeVisible();
  for (const item of cases) {
    await field('Shopping list zone').selectOption({ label: item.zone });
    await expect(list.getByRole('listitem')).toHaveCount(1);
    await expect(list.getByText(item.result, { exact: true })).toBeVisible();
  }
  await field('Shopping list zone').selectOption({ label: 'All zones' });
  const csvPromise = page.waitForEvent('download');
  await button('Export shopping CSV').click();
  const csv = await readFile(await (await csvPromise).path(), 'utf8');
  expect(csv).toMatch(/Flooring,10,box,2\.2 m²,,Living room,No,250\.00,EUR,0/);
  expect(csv).toMatch(/Paint,2,can,5 L,,Bedroom,No,56\.00,EUR,0/);
  expect(csv).toMatch(/Tiles,19,box,8 tiles,,Bathroom,No,218\.50,EUR,0/);
  expect(csv).toContain('Known subtotal,,,,,,,524.50,EUR,0');
  const jsonPromise = page.waitForEvent('download');
  await button('Export project JSON').click();
  const backup = JSON.parse(await readFile(await (await jsonPromise).path(), 'utf8'));
  expect(backup.project.zones).toHaveLength(3);
  expect(backup.project.estimates.map(({ tool }: { tool: string }) => tool)).toEqual(['flooring', 'paint', 'tile']);
  await page.evaluate(() => { window.print = () => { document.documentElement.dataset.printRequested = 'true'; }; });
  await button('Print shopping list').click();
  await expect(page.locator('html')).toHaveAttribute('data-print-requested', 'true');
  await page.emulateMedia({ media: 'print' });
  await expect(shopping.getByText(/524\.50/)).toBeVisible();
  await expect(shopping.getByText('Three-room audit', { exact: true })).toBeVisible();
  await expect(button('Export shopping CSV')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  const floorCheckbox = shopping.getByRole('checkbox', { name: /Purchased Flooring/ });
  await floorCheckbox.check();
  await expect(floorCheckbox).toBeChecked();
  await page.getByRole('link', { name: 'Edit estimate Living room floor' }).click();
  await field('Room length').fill('6');
  await button('Update estimate').click();
  await expect(page.getByText('12 boxes', { exact: true })).toBeVisible();
  await expect(page.locator('[data-cost]')).toHaveText(/^EUR\s+300\.00$/);
  await button('Save changes').click();
  await button('Save estimate').click();
  await expect(page.locator('[data-save-message]')).toContainText('Purchase status was reset');
  await page.getByRole('link', { name: 'Open project' }).click();
  await expect(shopping.getByText('12 boxes', { exact: true })).toBeVisible();
  await expect(floorCheckbox).not.toBeChecked({ timeout: 2000 });
  await expect(shopping.getByText(/Review the previous purchase mark/)).toBeVisible();
  await field('Purchase status').selectOption({ label: 'Pending only' });
  await expect(shopping.getByText(/EUR\s+300\.00/)).toBeVisible();
  await expect(shopping.getByText(/Known subtotal: EUR\s+574\.50/)).toBeVisible();
  await field('Purchase status').selectOption('all');
  await button('Edit Living room floor').click();
  await field('Product reference (optional)').fill('Supplier / Flooring A');
  await page.getByLabel(/Override price/).fill('26');
  await button('Save material').click();
  await floorCheckbox.check();
  await button('Edit Living room floor').click();
  await field('Product reference (optional)').fill('Supplier / Flooring B');
  await button('Save material').click();
  await expect(page.locator('[data-project-status]')).toContainText('The previous price override was cleared');
  await expect(floorCheckbox).not.toBeChecked();
  await expect(shopping.getByText(/EUR\s+300\.00/)).toBeVisible();
});

test('refreshes project changes from another tab and protects a stale estimate edit', async ({ page, context }) => {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await page.goto('/calculators/flooring/');
  await click('Save to project');
  await page.getByLabel('New project name').fill('Shared browser');
  await click('Save estimate');
  await page.getByRole('link', { name: 'Open project' }).click();
  const projectUrl = page.url();
  const second = await context.newPage();
  try {
    await second.goto(projectUrl);
    await second.getByLabel('New zone name').fill('Porch');
    await second.getByRole('button', { name: 'Add zone' }).click();
    await expect(page.locator('[data-zone-list]').getByText('Porch', { exact: true })).toBeVisible();
    const edit = (tab: typeof page) => tab.getByRole('link', { name: /Edit estimate/ }).click();
    await edit(page);
    await edit(second);
    await second.getByLabel('Room length', { exact: true }).fill('6');
    for (const action of ['Update estimate', 'Save changes', 'Save estimate']) {
      await second.getByRole('button', { name: action, exact: true }).click();
    }
    await expect(second.locator('[data-save-message]')).toContainText('Estimate saved');
    await page.getByLabel('Room length', { exact: true }).fill('7');
    for (const action of ['Update estimate', 'Save changes', 'Save estimate']) await click(action);
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('changed in another tab');
    await second.goto(projectUrl);
    await expect(second.locator('[data-estimate-list]')).toContainText('Flooring: 12 boxes');
  } finally { await second.close(); }
});

test('can download damaged storage without replacing it', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('build-toolkit.projects', '{ damaged'); });
  await page.goto('/projects/');
  await expect(page.getByRole('alert')).toContainText('valid JSON');
  await expect(page.getByRole('button', { name: 'New project', exact: true })).toBeHidden();
  const recovery = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download stored recovery data' }).click();
  expect(await readFile(await (await recovery).path(), 'utf8')).toBe('{ damaged');
  expect(await page.evaluate(() => localStorage.getItem('build-toolkit.projects'))).toBe('{ damaged');
});
