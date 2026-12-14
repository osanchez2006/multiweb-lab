import { expect, test } from '@playwright/test';

test('development metadata is unique and no preview page creates advertising requests', async ({ page, request, baseURL }) => {
  const tools = ['paint', 'flooring', 'tile', 'concrete', 'pavers', 'brick', 'gravel', 'wallpaper', 'mulch', 'insulation'];
  const declared = new Set<string>();
  const titles = new Set<string>();
  const externalRequests: string[] = [];
  await page.route('**/*', (route) => {
    if (new URL(route.request().url()).origin === baseURL) return route.continue();
    externalRequests.push(route.request().url());
    return route.abort();
  });
  for (const route of ['/', ...tools.map((slug) => `/calculators/${slug}/`), '/projects/', '/about/', '/how-it-works/', '/limitations/', '/privacy/', '/guides/flooring-boxes/', '/guides/', '/guides/paint-cans/', '/guides/tile-boxes/', '/guides/concrete-bags/', '/guides/gravel-volume/', '/guides/bricks-per-square-foot/', '/guides/pavers-12x12-patio/', '/guides/wallpaper-rolls-pattern-repeat/', '/guides/paver-base-and-sand/']) {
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


test('flooring guide is linked and returns to the calculator', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Plan flooring box purchases' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How many flooring boxes do I need?');
  await expect(page.getByText('six remain', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: 'Open the flooring calculator' }).click();
  await expect(page).toHaveURL(/\/calculators\/flooring\/$/);
});

test('small screens can jump to the estimate without changing the inputs', async ({ page }) => {
  await page.goto('/calculators/flooring/');
  const link = page.getByRole('link', { name: 'Jump to your estimate' });
  if (page.viewportSize()!.width > 768) {
    await expect(link).toBeHidden();
  } else {
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#estimate-heading')).toBeFocused();
    await expect(page.locator('#estimate-heading')).toBeInViewport();
    await expect(page.getByText('10 boxes', { exact: true })).toBeVisible();
  }
});


test('all buying guides link to free calculators without accounts', async ({ page }) => {
  await page.goto('/guides/');
  for (const [guide, tool] of [['paint-cans','paint'],['tile-boxes','tile'],['concrete-bags','concrete'],['gravel-volume','gravel'],['bricks-per-square-foot','brick'],['pavers-12x12-patio','pavers'],['wallpaper-rolls-pattern-repeat','wallpaper'],['paver-base-and-sand','pavers']]) {
    await page.locator(`a[href="/guides/${guide}/"]`).click();
    await expect(page.getByRole('link', {name:'Open the calculator'})).toHaveAttribute('href', `/calculators/${tool}/`);
    await page.getByRole('link', {name:'Open the calculator'}).click();
    await expect(page.locator('[data-calculator]')).toBeVisible();
    await page.goto('/guides/');
  }
});


test('all ten calculators provide an additional worked example for English-speaking users', async ({page}) => {
  for (const [slug, heading] of [["paint","How much paint do I need for a 12 × 10 ft room?"],["flooring","How many boxes of flooring for a 12 × 15 ft room?"],["tile","How many 12 × 24 inch tiles for an 8 × 10 ft floor?"],["concrete","How many bags of concrete for a 10 × 10 ft slab?"],["pavers","How many 4 × 8 inch pavers for a 12 × 12 ft patio?"],["brick","How many bricks per square foot of wall?"],["gravel","How much gravel for a 12 × 10 ft area?"],["wallpaper","How many wallpaper rolls for a 12 × 10 ft room?"],["mulch","How many bags of mulch for a 12 × 10 ft garden bed?"],["insulation","How many insulation packages for 400 sq ft?"]]) {
    await page.goto('/calculators/'+slug+'/');
    await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
  }
  await page.goto('/guides/bricks-per-square-foot/');
  await expect(page.getByText('59.26 bricks per m²',{exact:false})).toBeVisible();
  await page.goto('/guides/pavers-12x12-patio/');
  await expect(page.getByText('713 and 159 pieces',{exact:false})).toBeVisible();
  await page.goto('/guides/wallpaper-rolls-pattern-repeat/');
  await expect(page.getByText('13 rolls',{exact:false})).toBeVisible();
});


test('Bing title warnings are addressed and flooring cost example is visible', async ({page}) => {
  await page.goto('/guides/flooring-boxes/');
  await expect(page).toHaveTitle('Flooring Boxes & Material Cost Guide | Build Prep Kit');
  await expect(page.getByText('nine boxes cost $378',{exact:false})).toBeVisible();
  await expect(page.getByText('eleven boxes cost $396',{exact:false})).toBeVisible();
  expect((await page.title()).length).toBeLessThanOrEqual(70);
  await page.goto('/guides/wallpaper-rolls-pattern-repeat/');
  await expect(page).toHaveTitle('Wallpaper Rolls: Pattern Repeat Guide | Build Prep Kit');
  await expect(page.getByRole('heading',{level:1})).toHaveText('How many wallpaper rolls do I need with a pattern repeat?');
  expect((await page.title()).length).toBeLessThanOrEqual(70);
});


test('patio layer guide is discoverable, scoped and links to the gravel tool', async ({page}) => {
  await page.goto('/calculators/pavers/');
  await page.getByRole('link',{name:'Paver Base and Bedding Sand: Volume Guide'}).click();
  await expect(page.getByText('48 ft³ (1.78 yd³)',{exact:false})).toBeVisible();
  await expect(page.getByText('64 bags',{exact:false})).toBeVisible();
  await expect(page.getByText('no dedicated bedding sand',{exact:false})).toBeVisible();
  await page.getByRole('link',{name:'Open the gravel calculator'}).click();
  await expect(page).toHaveURL(/\/calculators\/gravel\/$/);
  await expect(page.getByRole('link',{name:'Calculate patio base and bedding volumes separately'})).toBeVisible();
  await page.goto('/guides/bricks-per-square-foot/');
  await expect(page.getByText('6.86 bricks per ft²',{exact:false})).toBeVisible();
  await expect(page.getByText('747 bricks',{exact:false})).toBeVisible();
});

test('mulch calculator switches to labelled volume bags and calculates cost', async ({page}) => {
  await page.goto('/calculators/mulch/');
  await page.locator('#mode').selectOption('1');
  await page.locator('#price').fill('6');
  await page.getByRole('button',{name:'Update estimate'}).click();
  await expect(page.locator('[data-purchases]')).toContainText('18 bags');
  await expect(page.locator('[data-cost]')).toContainText('108');
  await expect(page.getByRole('button',{name:'Download CSV'})).toBeEnabled();
  await expect(page.getByRole('button',{name:'Save to project'})).toBeEnabled();
  await page.locator('#deduction').fill('12');
  await page.getByRole('button',{name:'Update estimate'}).click();
  await expect(page.locator('[data-error]')).toBeVisible();
});

test('insulation computes packages from specified coverage and rejects impossible exclusions',async({page})=>{
  await page.goto('/calculators/insulation/');
  await page.locator('#deduction').fill('2');
  await page.locator('#count').fill('2');
  await page.locator('#price').fill('50');
  await page.getByRole('button',{name:'Update estimate'}).click();
  await expect(page.locator('[data-purchases]')).toContainText('5 packs');
  await expect(page.locator('[data-cost]')).toContainText('250');
  await expect(page.getByRole('button',{name:'Save to project'})).toBeEnabled();
  await page.locator('#deduction').fill('12');
  await page.getByRole('button',{name:'Update estimate'}).click();
  await expect(page.locator('[data-error]')).toBeVisible();
});
