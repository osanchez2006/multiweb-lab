import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const cases = [
  ['concrete', 'Surface length', 'Slab measurements schematic'],
  ['pavers', 'Surface length', 'Paving layout schematic'],
  ['brick', 'Wall length', 'Brick wall schematic'],
  ['gravel', 'Surface length', 'Gravel layer schematic'],
  ['wallpaper', 'Room or wall length', 'Wallpaper drops schematic'],
] as const;

for (const [slug, field, sketch] of cases) {
  test(`${slug} renders, reflows and updates its accessible sketch`, async ({ page }) => {
    expect((await page.goto(`/calculators/${slug}/`))?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await page.getByLabel(field, { exact: true }).fill('7');
    await expect(page.getByRole('img', { name: sketch })).toHaveAccessibleDescription(/Length 7 m/);
    await expect(page.getByRole('button', { name: 'Download CSV' })).toBeHidden();
    await page.getByRole('button', { name: 'Update estimate' }).click();
    await expect(page.getByRole('button', { name: 'Download CSV' })).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations).toEqual([]);
  });
}

test('switches the concrete purchase mode and uses the stated yield', async ({ page }) => {
  await page.goto('/calculators/concrete/');
  await page.getByLabel(/Price per volume unit/).fill('120');
  await page.getByRole('button', { name: 'Update estimate' }).click();
  await expect(page.getByText('EUR 158.40', { exact: true })).toHaveCount(2);
  await page.getByLabel('Units', { exact: true }).selectOption('imperial');
  await expect(page.getByLabel(/Price per volume unit/)).toHaveAccessibleDescription(/yd³/);
  await expect(page.getByText('EUR 158.40', { exact: true })).toHaveCount(2);
  await page.getByLabel('Units', { exact: true }).selectOption('metric');
  await page.getByLabel('Purchase mode').selectOption({ label: 'Premixed bags' });
  await expect(page.getByLabel(/Price per volume unit/)).toBeHidden();
  await page.getByRole('button', { name: 'Update estimate' }).click();
  await expect(page.getByLabel(/Mixed yield per bag/)).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel(/Mixed yield per bag/).fill('15');
  await page.getByRole('button', { name: 'Update estimate' }).click();
  await expect(page.getByText('88 bags', { exact: true })).toHaveCount(2);
});

test('switches the gravel price basis between tonnes and US short tons without repricing', async ({ page }) => {
  await page.goto('/calculators/gravel/');
  await page.getByLabel('Purchase mode').selectOption({ label: 'Loose gravel by weight' });
  await page.getByLabel(/Bulk density/).fill('1600');
  const price = page.getByLabel(/Price per weight unit/);
  await price.fill('50');
  await page.getByRole('button', { name: 'Update estimate' }).click();
  await expect(page.locator('[data-metrics]').getByText('1.056 t', { exact: true })).toBeVisible();
  await expect(page.locator('[data-cost]')).toHaveText(/^EUR\s+52\.80$/);
  const units = page.getByLabel('Units', { exact: true });
  await units.selectOption('imperial');
  await expect(price).toHaveAccessibleDescription(/US short ton/);
  expect(Number(await price.inputValue())).toBeCloseTo(45.359237, 6);
  await expect(page.getByText('1.164 US short ton', { exact: true }).first()).toBeVisible();
  await expect(page.locator('[data-cost]')).toHaveText(/^EUR\s+52\.80$/);
  await units.selectOption('metric');
  await expect(price).toHaveValue('50');
  await expect(page.locator('[data-cost]')).toHaveText(/^EUR\s+52\.80$/);
});
