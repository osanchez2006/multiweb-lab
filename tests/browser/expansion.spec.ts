import { expect,test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { expansionSlugs } from '../../src/lib/expansion';
import { defaultValues,tools } from '../../src/lib/tools';
import { estimate,quantityText } from '../../src/lib/estimate';

for(const slug of expansionSlugs){
 test('V101 '+slug+' interactive estimate, unit switch, CSV, local save and accessibility',async({page})=>{
  test.setTimeout(60_000);
  const errors:string[]=[];
  page.on('pageerror',err=>errors.push(err.message));
  expect((await page.goto('/calculators/'+slug+'/'))?.status()).toBe(200);
  const defaults=defaultValues(slug);
  const initial=estimate(slug,defaults,'EUR');
  const quantities=page.locator('[data-purchases] strong.purchase-quantity');
  await expect(quantities).toHaveText(initial.purchases.map(p=>quantityText(p,'metric')));
  await expect(page.getByRole('button',{name:'Download CSV'})).toBeEnabled();
  await page.getByLabel('Units',{exact:true}).selectOption('imperial');
  await expect(quantities).toHaveText(initial.purchases.map(p=>quantityText(p,'imperial')));
  await page.getByLabel('Units',{exact:true}).selectOption('metric');
  const prices:Record<string,number>={};
  for(const field of tools[slug].fields.flat().filter(f=>f.price&&f.id!=='capPrice')){
   prices[field.id]=10;await page.locator('#'+field.id).fill('10');
  }
  await page.getByRole('button',{name:'Update estimate'}).click();
  const priced=estimate(slug,{...defaults,...prices},'EUR');
  await expect(page.locator('[data-cost]')).toContainText('EUR');
  await expect(quantities).toHaveText(priced.purchases.map(p=>quantityText(p,'metric')));
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download CSV'}).click()]);
  expect(download.suggestedFilename()).toBe('build-prep-kit-'+slug+'-shopping-list.csv');
  expect(await readFile(await download.path(),'utf8')).toContain(priced.purchases[0].item);
  await page.getByRole('button',{name:'Save to project'}).click();
  await page.getByLabel('New project name').fill('Expansion test project');
  await page.getByRole('button',{name:'Save estimate',exact:true}).click();
  await expect(page.locator('[data-save-message]')).toContainText('Estimate saved to Expansion test project');
  const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('build-toolkit.projects')!));
  expect(stored.projects[0].estimates[0].tool).toBe(slug);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(audit.violations).toEqual([]);
  expect(errors).toEqual([]);
 });
}
