import { expect, test } from '@playwright/test';

test('development remains noindex and public pages contain no ad slots or placeholders', async ({ page, request }) => {
  for (const route of ['/', '/calculators/gravel/', '/projects/', '/about/', '/limitations/', '/privacy/']) {
    expect((await page.goto(route))?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('.sponsored-slot, script[src*="googlesyndication"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  expect((await request.get('/ads.txt')).status()).toBe(404);
  expect((await request.get('/contact/')).status()).toBe(404);
});
