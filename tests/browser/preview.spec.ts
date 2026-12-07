import {AxeBuilder} from '@axe-core/playwright';import {expect,test} from '@playwright/test';import {readFile} from 'node:fs/promises';
const stockLabel='Available stock (kind, length, qty, price)',partsLabel='Required parts (part, length, qty)';
test('metric example, purchase cost, full report and no remote requests',async({page,baseURL})=>{const remote:string[]=[];page.on('request',r=>{if(new URL(r.url()).origin!==new URL(baseURL!).origin)remote.push(r.url())});await page.goto('/');await page.getByRole('link',{name:'Open linear cut planner'}).click();await page.getByRole('button',{name:'Plan material'}).click();await expect(page.getByRole('status')).toContainText('Complete plan — all 6 parts');await expect(page.locator('#results')).toContainText('24.00');const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download plan JSON'}).click()]);const result=JSON.parse(await readFile(await d.path(),'utf8'));expect(result.plan.assigned).toBe(6);expect(result.plan.purchaseCost).toBe(2400);expect(remote).toEqual([]);await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex, nofollow');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);});
test('partial demand and export invalidation',async({page})=>{await page.goto('/tools/linear-cut-planner/');await page.getByLabel(stockLabel,{exact:true}).fill('kind\tlength\tqty\tprice\nbuy\t1000\t1\t10');await page.getByLabel(partsLabel,{exact:true}).fill('part\tlength\tqty\nA\t700\t2');await page.getByRole('button',{name:'Plan material'}).click();await expect(page.getByRole('status')).toContainText('Partial plan — 1');await expect(page.getByRole('heading',{name:'Unassigned demand'})).toBeVisible();await page.getByLabel('Kerf per finished part').fill('x');await expect(page.getByRole('button',{name:'Download protected CSV'})).toBeDisabled();await page.getByRole('button',{name:'Plan material'}).click();await expect(page.getByRole('status')).toContainText('plain decimal');});
test('exact minimum for identical stock and protected CSV',async({page})=>{await page.goto('/tools/linear-cut-planner/');await page.getByLabel(stockLabel,{exact:true}).fill('kind\tlength\tqty\tprice\nbuy\t2400\t3\t10');await page.getByLabel(partsLabel,{exact:true}).fill('part\tlength\tqty\n=1+1\t1197\t2');await page.getByRole('button',{name:'Plan material'}).click();await expect(page.getByRole('status')).toContainText('Complete plan');await expect(page.locator('#results')).toContainText('Minimum stock count proved');const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download protected CSV'}).click()]);expect(await readFile(await d.path(),'utf8')).toContain('"\'=1+1"');});
test('decimal inches and objective selection',async({page})=>{await page.goto('/tools/linear-cut-planner/');await page.getByLabel('Length unit').selectOption('in');await expect(page.getByRole('status')).toContainText('without conversion');await expect(page.getByLabel(stockLabel,{exact:true})).toHaveValue('');await page.getByLabel('Kerf per finished part').fill('0.125');await page.getByLabel('Start trim allowance').fill('0');await page.getByLabel('End trim allowance').fill('0');await page.getByLabel('Reusable remainder threshold').fill('2');await page.getByLabel(stockLabel,{exact:true}).fill('kind\tlength\tqty\tprice\nbuy\t96\t1\t5\nbuy\t48\t2\t10');await page.getByLabel(partsLabel,{exact:true}).fill('part\tlength\tqty\nA\t40\t1');await page.getByRole('button',{name:'Plan material'}).click();await expect(page.locator('#results')).toContainText('96 in');await page.getByLabel('Objective').selectOption('material');await page.getByRole('button',{name:'Plan material'}).click();await expect(page.locator('#results')).toContainText('48 in');});
test('guide and release manifest',async({page,request})=>{await page.goto('/guide/');await expect(page.getByRole('heading',{name:'Plan linear stock with explicit assumptions'})).toBeVisible();expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);const r=await request.get('/release-info.json');expect(r.ok()).toBe(true);const info=await r.json();expect(info.product).toBe('cut-toolkit');expect(info.stage).toBe('preview');if(process.env.GITHUB_SHA&&!process.env.CUT_TOOLKIT_PREVIEW_URL)expect(info.commit).toBe(process.env.GITHUB_SHA);});

test('controls wait for the cut planner to load', async ({ page }) => {
  const script = Promise.withResolvers<void>();
  const requested = Promise.withResolvers<void>();
  await page.route('**/_astro/CutWorkspace*.js', async (route) => {
    requested.resolve();
    await script.promise;
    await route.continue();
  });
  const action = page.getByRole('button', { name: 'Plan material', exact: true });
  try {
    await page.goto('/tools/linear-cut-planner/', { waitUntil: 'commit' });
    await requested.promise;
    await expect(action).toBeDisabled();
    await expect(page.getByLabel('Length unit')).toBeDisabled();
  } finally {
    script.resolve();
  }
  await expect(action).toBeEnabled();
  await action.click();
  await expect(page.getByRole('status')).toContainText('Complete plan — all 6 parts');
});
