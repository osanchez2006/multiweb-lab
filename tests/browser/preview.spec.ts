import { AxeBuilder } from '@axe-core/playwright';import {expect,test} from '@playwright/test';import {readFile,mkdir} from 'node:fs/promises';import {execFileSync} from 'node:child_process';
test('sheet reuse, export and invalidation',async({page})=>{
 await page.goto('/');await page.getByRole('link',{name:'Plan a label sheet'}).click();await page.getByLabel('Already used positions').fill('3');await page.getByLabel('Batch (code, title, qty)').fill('code\ttitle\tqty\n001\tA\t20');await page.getByRole('button',{name:'Prepare sheets'}).click();await expect(page.getByRole('status')).toContainText('20 labels · 18 positions/sheet · 2 sheets · 13 unused');
 await page.getByLabel('Sheet number').fill('2');await page.getByRole('button',{name:'Show sheet'}).click();await expect(page.getByRole('status')).toContainText('Showing sheet 2');
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download sheet SVG'}).click()]);expect(d.suggestedFilename()).toBe('label-sheet-2.svg');const svg=await readFile(await d.path(),'utf8');expect(svg).toContain('width="210mm" height="297mm"');
 await page.getByLabel('Label width (mm)').fill('0');await expect(page.getByRole('button',{name:'Download sheet SVG'})).toBeDisabled();await page.getByRole('button',{name:'Prepare sheets'}).click();await expect(page.getByRole('status')).toContainText('Label width');
});
test('GTIN modes and invalid code',async({page})=>{await page.goto('/tools/gtin-check/');await page.getByRole('button',{name:'Check identifier'}).click();await expect(page.getByRole('status')).toContainText('Check digit is correct');await page.getByLabel('Digits',{exact:true}).fill('5901234123458');await page.getByRole('button',{name:'Check identifier'}).click();await expect(page.getByRole('status')).toContainText('Expected 7');await page.getByLabel('Operation').selectOption('calculate');await page.getByLabel('Digits',{exact:true}).fill('03600029145');await page.getByRole('button',{name:'Check identifier'}).click();await expect(page.getByRole('status')).toContainText('036000291452');});
test('TSV file, no remote requests, noindex and accessible preview',async({page,baseURL})=>{const remote:string[]=[];page.on('request',r=>{if(new URL(r.url()).origin!==new URL(baseURL!).origin)remote.push(r.url())});await page.goto('/tools/label-sheets/');await page.getByLabel('Import UTF-8 TSV or CSV').setInputFiles({name:'labels.tsv',mimeType:'text/plain',buffer:Buffer.from('code\ttitle\tqty\n0001\tTest & <text>\t1')});await expect(page.getByRole('status')).toContainText('Local file loaded');await page.getByRole('button',{name:'Prepare sheets'}).click();await expect(page.getByRole('status')).toContainText('1 label · 18 positions/sheet · 1 sheet ·');await expect(page.locator('#preview svg')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex, nofollow');expect(remote).toEqual([]);});
for(const kind of ['ean13','upca','code128'])test('independent decoder reads '+kind+' rendered symbol',async({page},info)=>{
 await page.goto('/tools/label-sheets/');await page.getByLabel('Label type').selectOption(kind);await page.getByRole('button',{name:'Load example'}).click();await page.getByRole('button',{name:'Prepare sheets'}).click();await expect(page.locator('.barcode-symbol').first()).toBeVisible();
 const svg=await page.locator('.barcode-symbol').first().evaluate(el=>{const copy=el.cloneNode(true) as SVGElement;copy.removeAttribute('x');copy.removeAttribute('y');const w=Number(copy.getAttribute('width')),h=Number(copy.getAttribute('height'));copy.setAttribute('width',String(w*12));copy.setAttribute('height',String(h*12));return new XMLSerializer().serializeToString(copy);});
 const file=info.outputPath(kind+'.png');await mkdir(info.outputDir,{recursive:true});
 await page.setContent('<html><body style="margin:0;background:white">'+svg+'</body></html>');await page.locator('svg').screenshot({path:file});
 execFileSync('python',['tests/verify_barcode.py',file,kind==='ean13'?'5901234123457':kind==='upca'?'036000291452':'BIN-001'],{stdio:'inherit'});
});
test('calibration export and guide',async({page})=>{await page.goto('/tools/label-sheets/');await page.getByRole('button',{name:'Prepare sheets'}).click();const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download calibration SVG'}).click()]);expect(await readFile(await d.path(),'utf8')).toContain('M20 20 H120');await page.getByRole('link',{name:'See the full workflow and limitations'}).click();await expect(page.getByRole('heading',{name:'Plan a small label run'})).toBeVisible();expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);});

test('CSV import with quoted titles',async({page})=>{await page.goto('/tools/label-sheets/');await page.getByLabel('Batch delimiter').selectOption(',');await page.getByLabel('Import UTF-8 TSV or CSV').setInputFiles({name:'labels.csv',mimeType:'text/csv',buffer:Buffer.from('code,title,qty\n001,"Nuts, small",2')});await expect(page.getByRole('status')).toContainText('Local file loaded');await page.getByRole('button',{name:'Prepare sheets'}).click();await expect(page.getByRole('status')).toContainText('2 labels');await expect(page.locator('#preview svg')).toContainText('Nuts, small');});
test('printed PDF has exact paper size, two sheets and twenty labels',async({page},info)=>{await page.goto('/tools/label-sheets/');await page.getByLabel('Already used positions').fill('3');await page.getByLabel('Batch (code, title, qty)').fill('code\ttitle\tqty\nTAG-001\tInventory\t20');await page.getByRole('button',{name:'Prepare sheets'}).click();await expect(page.getByRole('status')).toContainText('2 sheets');await page.evaluate(()=>{window.print=()=>{};});await page.getByRole('button',{name:'Print all sheets'}).click();await expect(page.locator('#print-output > svg')).toHaveCount(2);const path=info.outputPath('label-print.pdf');await mkdir(info.outputDir,{recursive:true});await page.pdf({path,preferCSSPageSize:true,printBackground:true});execFileSync('python',['tests/verify_print.py',path],{stdio:'inherit'});});

test('Code 128 width error blocks every export',async({page})=>{await page.goto('/tools/label-sheets/');await page.getByLabel('Label type').selectOption('code128');await page.getByLabel('Label width (mm)').fill('42');await page.getByLabel('Batch (code, title, qty)').fill('code\ttitle\tqty\nABCDEFGHIJKLMNOPQRSTUVWX\tExample\t1');await page.getByRole('button',{name:'Prepare sheets'}).click();await expect(page.getByRole('status')).toContainText('Required label width');await expect(page.getByRole('button',{name:'Print all sheets'})).toBeDisabled();});

test('controls wait for the sheet planner to load', async ({ page }) => {
  const script = Promise.withResolvers<void>();
  const requested = Promise.withResolvers<void>();
  await page.route('**/_astro/LabelSheets*.js', async (route) => {
    requested.resolve();
    await script.promise;
    await route.continue();
  });
  const action = page.getByRole('button', { name: 'Prepare sheets', exact: true });
  try {
    await page.goto('/tools/label-sheets/', { waitUntil: 'commit' });
    await requested.promise;
    await expect(action).toBeDisabled();
    await expect(page.getByLabel('Import UTF-8 TSV or CSV')).toBeDisabled();
  } finally {
    script.resolve();
  }
  await expect(action).toBeEnabled();
  await action.click();
  await expect(page.getByRole('status')).toContainText('10 labels');
});

test('controls wait for the GTIN checker to load', async ({ page }) => {
  const script = Promise.withResolvers<void>();
  const requested = Promise.withResolvers<void>();
  await page.route('**/_astro/GtinCheck*.js', async (route) => {
    requested.resolve();
    await script.promise;
    await route.continue();
  });
  const action = page.getByRole('button', { name: 'Check identifier', exact: true });
  try {
    await page.goto('/tools/gtin-check/', { waitUntil: 'commit' });
    await requested.promise;
    await expect(action).toBeDisabled();
  } finally {
    script.resolve();
  }
  await expect(action).toBeEnabled();
  await action.click();
  await expect(page.getByRole('status')).toContainText('Check digit is correct');
});


test('changing or invalidating sheet selection prevents stale SVG downloads',async({page})=>{await page.goto('/tools/label-sheets/');await page.getByLabel('Batch (code, title, qty)').fill('code\ttitle\tqty\nTAG-001\tInventory\t20');await page.getByRole('button',{name:'Prepare sheets'}).click();const download=page.getByRole('button',{name:'Download sheet SVG'}),number=page.getByLabel('Sheet number'),show=page.getByRole('button',{name:'Show sheet'});await expect(download).toBeEnabled();await number.fill('2');await expect(download).toBeDisabled();await expect(page.locator('#preview svg')).toHaveCount(0);await show.click();await expect(download).toBeEnabled();const [d]=await Promise.all([page.waitForEvent('download'),download.click()]);expect(d.suggestedFilename()).toBe('label-sheet-2.svg');await number.fill('3');await show.click();await expect(page.getByRole('status')).toContainText('Choose a sheet from 1 to 2.');await expect(download).toBeDisabled();await expect(page.locator('#preview svg')).toHaveCount(0);await number.fill('1');await show.click();await expect(download).toBeEnabled();await expect(page.getByRole('status')).toContainText('Showing sheet 1.');});


test('print identity and selected-sheet occupancy stay consistent without changing SVG output',async({page,baseURL})=>{const remote:string[]=[];page.on('request',r=>{if(new URL(r.url()).origin!==new URL(baseURL!).origin)remote.push(r.url())});await page.goto('/');await expect(page.getByRole('heading',{level:1})).toHaveText('Every label in its place.');await expect(page.locator('.proof-sheet')).toBeVisible();for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);}expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);await page.getByRole('link',{name:'Plan a label sheet'}).click();await expect(page.locator('#sheet-empty')).toBeVisible();await page.getByLabel('Already used positions').fill('3');await page.getByLabel('Batch (code, title, qty)').fill('code\ttitle\tqty\nTAG-001\tInventory\t20');await page.getByRole('button',{name:'Prepare sheets',exact:true}).click();await expect(page.locator('#occupancy .used-mark')).toHaveCount(3);await expect(page.locator('#occupancy .new-mark')).toHaveCount(15);await expect(page.locator('#occupancy .empty-mark')).toHaveCount(0);await expect(page.locator('#sheet-empty')).toBeHidden();await page.getByLabel('Sheet number').fill('2');await expect(page.locator('#sheet-summary')).toBeHidden();await expect(page.locator('#occupancy span')).toHaveCount(0);await page.getByRole('button',{name:'Show sheet'}).click();await expect(page.locator('#occupancy .used-mark')).toHaveCount(0);await expect(page.locator('#occupancy .new-mark')).toHaveCount(5);await expect(page.locator('#occupancy .empty-mark')).toHaveCount(13);await expect(page.locator('#occupancy-note')).toContainText('sheet 2');const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download sheet SVG'}).click()]);const svg=await readFile(await d.path(),'utf8');expect(svg).toContain('width="210mm" height="297mm"');expect(svg).not.toContain('occupancy');expect(svg).not.toContain('new-mark');for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);}expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);await page.getByLabel('Alignment offset X (mm)').fill('100');await expect(page.locator('#sheet-summary')).toBeHidden();await expect(page.getByRole('button',{name:'Download sheet SVG'})).toBeDisabled();await page.getByRole('button',{name:'Prepare sheets'}).click();await expect(page.getByRole('status')).toContainText('Offset X');expect(remote).toEqual([]);});


test('selected sheet map uses paper coordinates and navigation precedes the printed proof',async({page})=>{await page.goto('/tools/label-sheets/');await page.setViewportSize({width:320,height:900});await page.getByLabel('Already used positions').fill('3');await page.getByRole('button',{name:'Prepare sheets',exact:true}).click();await expect(page.locator('#occupancy .used-mark')).toHaveCount(3);const map=page.locator('#occupancy');const rect=await map.boundingBox();expect(rect).not.toBeNull();expect(Math.abs(rect!.width/rect!.height-210/297)).toBeLessThan(.03);const first=await map.locator('span').first().evaluate(e=>({left:(e as HTMLElement).style.left,top:(e as HTMLElement).style.top,width:(e as HTMLElement).style.width}));expect(parseFloat(first.left)).toBeCloseTo(10/210*100,4);expect(parseFloat(first.top)).toBeCloseTo(10/297*100,4);expect(parseFloat(first.width)).toBeCloseTo(60/210*100,4);const nav=await page.locator('.sheet-navigation').boundingBox(),preview=await page.locator('#preview').boundingBox();expect(nav).not.toBeNull();expect(preview).not.toBeNull();expect(nav!.y+nav!.height).toBeLessThanOrEqual(preview!.y);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);});
