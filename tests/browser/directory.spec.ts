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
    await expect(page.locator('.tool-cards a')).toHaveCount(slugs.length + 1);
    await page.locator('#category-flooring summary').click();
    await expect(page.locator('a[href="/calculators/tile/"]')).toBeVisible();
    await expect(page.getByLabel('Search tools')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally { await page.close(); }
});

 test('category-first home retains all tools, supports keyboard and restores browsing state',async({page},testInfo)=>{
  await page.goto('/');
  const panels=page.locator('[data-category-panel]');
  await expect(panels).toHaveCount(8);
  await expect(page.locator('[data-category-panel][open]')).toHaveCount(0);
  await expect(page.locator('.tool-cards a')).toHaveCount(slugs.length+1);
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  await page.screenshot({path:'visual-review/'+testInfo.project.name+'-home.png',fullPage:true});
  await page.locator('#category-flooring summary').press('Enter');
  await expect(page.locator('#category-flooring')).toHaveAttribute('open','');
  await expect(page.locator('a[href="/calculators/tile/"]')).toBeVisible();
  await page.screenshot({path:'visual-review/'+testInfo.project.name+'-category.png',fullPage:true});
  await page.getByLabel('Search tools').fill('board foot');
  await expect(page.locator('a[href="/calculators/board-foot/"]')).toBeVisible();
  await expect(page.locator('#category-flooring')).toBeHidden();
  await page.getByLabel('Search tools').fill('');
  await expect(page.locator('#category-flooring')).toHaveAttribute('open','');
  await page.getByRole('button',{name:'Show all tools'}).click();
  await expect(page.locator('[data-category-panel][open]')).toHaveCount(8);
  await page.getByRole('button',{name:'Collapse all categories'}).click();
  await expect(page.locator('[data-category-panel][open]')).toHaveCount(0);
  await page.goto('/#category-roofing');
  await expect(page.locator('#category-roofing')).toHaveAttribute('open','');
  await expect(page.locator('a[href="/calculators/shingles/"]')).toBeVisible();
  await page.goto('/calculators/sand/');
  await expect(page.locator('[data-room-sketch] svg')).toBeVisible();
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  await page.screenshot({path:'visual-review/'+testInfo.project.name+'-sand.png',fullPage:true});
 });
