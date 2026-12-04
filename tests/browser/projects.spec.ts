import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('creates a project and zone, saves, edits and restores an estimate and imports a backup', async ({ page }) => {
  await page.goto('/projects/');
  await page.getByRole('button', { name: 'New project', exact: true }).click();
  await page.getByLabel('Project name', { exact: true }).fill('Bathroom renovation');
  await page.getByRole('button', { name: 'Save project', exact: true }).click();
  await page.getByLabel('New zone name').fill('Main bathroom');
  await page.getByRole('button', { name: 'Add zone' }).click();
  await page.goto('/calculators/paint/');
  await page.getByRole('button', { name: 'Save to project' }).click();
  await page.getByLabel('Estimate name').fill('Paint walls');
  await page.getByLabel('Room or zone').selectOption({ label: 'Main bathroom' });
  await page.getByRole('button', { name: 'Save estimate', exact: true }).click();
  await page.getByRole('link', { name: 'Open project' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bathroom renovation' })).toBeVisible();
  await page.getByRole('link', { name: 'Edit estimate Paint walls' }).click();
  await expect(page.getByLabel('Room length', { exact: true })).toHaveValue('5');
  await page.getByLabel('Room length', { exact: true }).fill('6');
  await page.getByRole('button', { name: 'Update estimate' }).click();
  await page.getByRole('button', { name: 'Save changes', exact: true }).click();
  await page.getByRole('button', { name: 'Save estimate', exact: true }).click();
  await page.getByRole('link', { name: 'Open project' }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export project JSON' }).click();
  const exported = JSON.parse(await readFile(await (await pending).path(), 'utf8'));
  expect(exported.project.estimates).toHaveLength(1);
  expect(exported.project.estimates[0].values.length).toBe(6);
  await page.locator('[data-project-file]').setInputFiles({
    name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(exported)),
  });
  await expect(page.getByRole('heading', { name: 'Bathroom renovation (imported)' })).toBeVisible();
  await page.locator('[data-project-file]').setInputFiles({
    name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{'),
  });
  await expect(page.getByRole('alert')).toContainText('valid JSON');
  await expect(page.getByRole('link', { name: 'Bathroom renovation', exact: true })).toBeVisible();
});

test('can create the first project from the calculator save flow', async ({ page }) => {
  await page.goto('/calculators/flooring/');
  await page.getByRole('button', { name: 'Save to project' }).click();
  await page.getByLabel('New project name').fill('First project');
  await page.getByRole('button', { name: 'Save estimate', exact: true }).click();
  await page.getByRole('link', { name: 'Open project' }).click();
  await expect(page.getByRole('heading', { name: 'First project' })).toBeVisible();
  await expect(page.getByText('Flooring: 10 boxes')).toBeVisible();
});
