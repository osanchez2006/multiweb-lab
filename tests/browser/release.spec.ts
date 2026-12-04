import { expect, test } from '@playwright/test';

test('development metadata is unique and no preview page creates advertising requests', async ({ page, request, baseURL }) => {
  const tools = ['paint', 'flooring', 'tile', 'concrete', 'pavers', 'brick', 'gravel', 'wallpaper'];
  const declared = new Set<string>();
  const titles = new Set<string>();
  const externalRequests: string[] = [];
  await page.route('**/*', (route) => {
    if (new URL(route.request().url()).origin === baseURL) return route.continue();
    externalRequests.push(route.request().url());
    return route.abort();
  });
  for (const route of ['/', ...tools.map((slug) => `/calculators/${slug}/`), '/projects/', '/about/', '/how-it-works/', '/limitations/', '/privacy/']) {
    expect((await page.goto(route))?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length).toBeGreaterThan(40);
    expect(declared.has(description!)).toBe(false);
    declared.add(description!);
    const title = await page.title();
    expect(titles.has(title)).toBe(false);
    titles.add(title);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await page.evaluate(() => { window.dispatchEvent(new CustomEvent('buildtoolkit:ads-consent', { detail: { granted: true } })); });
    await expect(page.locator('.sponsored-slot, .adsbygoogle, script[src*="googlesyndication"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    if (route.startsWith('/calculators/')) {
      await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Calculators' })).toBeVisible();
      await expect(page.locator('.related .tool-card')).toHaveCount(3);
    }
  }
  expect(externalRequests).toEqual([]);
  expect(await (await request.get('/robots.txt')).text()).not.toContain('Sitemap:');
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('<loc>');
  expect((await request.get('/audit-page-not-found/')).status()).toBe(404);
  expect((await request.get('/ads.txt')).status()).toBe(404);
  expect((await request.get('/contact/')).status()).toBe(404);
});
