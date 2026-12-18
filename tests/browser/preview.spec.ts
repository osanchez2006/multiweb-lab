import { AxeBuilder } from '@axe-core/playwright';
import { expect,test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
test('sample comparison and JSON download',async({page})=>{await page.goto('/tools/csv-compare/');await page.getByRole('button',{name:'Load example'}).click();await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Comparison complete');const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download JSON report'}).click()]);expect(JSON.parse(await readFile(await d.path(),'utf8'))).toEqual({added:['003'],removed:['002'],changed:[{key:'001',cells:[{column:'qty',before:'2',after:'3'}]}],unchanged:0});});
test('duplicate detection and invalidation',async({page})=>{await page.goto('/tools/csv-compare/');await page.getByLabel('Original data',{exact:true}).fill('id,x\na,1\na,2');await page.getByRole('button',{name:'Find duplicates'}).click();await expect(page.locator('#result')).toContainText('duplicates');await page.getByLabel('Updated data',{exact:true}).fill('id,x\na,1');await expect(page.getByRole('button',{name:'Download JSON report'})).toBeDisabled();await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Resolve duplicate');});
test('local file and privacy, no overflow, accessibility',async({page,baseURL})=>{const remote:string[]=[];page.on('request',r=>{if(new URL(r.url()).origin!==new URL(baseURL!).origin)remote.push(r.url())});await page.goto('/tools/csv-compare/');await page.getByLabel('Original CSV or Excel file').setInputFiles({name:'sample.csv',mimeType:'text/csv',buffer:Buffer.from('id,x\n001,a')});await expect(page.getByLabel('Original data',{exact:true})).toHaveValue('id,x\n001,a');await page.getByRole('button',{name:'Find duplicates'}).click();await expect(page.getByRole('status')).toContainText('Duplicate review complete');await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex, nofollow');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);expect(remote).toEqual([]);});

test('large file processed without rendering all input or report',async({page})=>{
 await page.goto('/tools/csv-compare/');
 const source='id,x\n'+Array.from({length:50000},(_,i)=>String(i).padStart(6,'0')+',example').join('\n');
 await page.getByLabel('Original CSV or Excel file').setInputFiles({name:'large.csv',mimeType:'text/csv',buffer:Buffer.from(source)});
 await expect(page.locator('#before-note')).toContainText('large.csv loaded');
 await expect(page.getByLabel('Original data',{exact:true})).toHaveValue('');
 await page.getByRole('button',{name:'Profile columns'}).click();
 await expect(page.getByRole('status')).toContainText('Column profile complete');
 await expect(page.locator('#result')).toContainText('50000');
 await page.getByRole('button',{name:'Clear',exact:true}).click();
 await expect(page.getByRole('button',{name:'Download JSON report'})).toBeDisabled();
});
test('cleanup preview keeps original intact and exports protected CSV',async({page})=>{
 await page.goto('/tools/csv-compare/');const original='id,x\na,1\na,=1+1\nb,3';
 await page.getByLabel('Original data',{exact:true}).fill(original);
 await page.getByLabel('Duplicate retention (cleanup only)').selectOption('last');
 await page.getByRole('button',{name:'Preview cleanup'}).click();
 await expect(page.getByRole('status')).toContainText('1 duplicates removed');
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download protected CSV'}).click()]);
 expect(await readFile(await d.path(),'utf8')).toContain('"a","\'=1+1"');
 await expect(page.getByLabel('Original data',{exact:true})).toHaveValue(original);
});
test('invalid file clears previous input instead of silently reusing it',async({page})=>{
 await page.goto('/tools/csv-compare/');await page.getByRole('button',{name:'Load example'}).click();
 await page.getByLabel('Original CSV or Excel file').setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from([255,254,255])});
 await expect(page.getByLabel('Original data',{exact:true})).toHaveValue('');
 await expect(page.getByRole('button',{name:'Download JSON report'})).toBeDisabled();
});

import { workbook } from '../fixtures/xlsx';
test('XLSX sheet selection, text identifiers and mixed delimiter comparison',async({page})=>{
 await page.goto('/tools/csv-compare/');
 await page.getByLabel('Original XLSX sheet number').fill('2');
 await page.getByLabel('Original CSV or Excel file').setInputFiles({name:'sample.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(workbook())});
 await expect(page.locator('#before-note')).toContainText('sheet 2, 1 records');
 await page.getByLabel('Delimiter',{exact:true}).selectOption(';');
 await page.getByLabel('Updated data',{exact:true}).fill('id;qty\n001;4');
 await page.getByRole('button',{name:'Compare files'}).click();
 await expect(page.getByRole('status')).toContainText('Comparison complete');
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download JSON report'}).click()]);
 expect(JSON.parse(await readFile(await d.path(),'utf8'))).toEqual({added:[],removed:[],changed:[{key:'001',cells:[{column:'qty',before:'3',after:'4'}]}],unchanged:0});
});
test('XLSX formulas rejected and old input cleared',async({page})=>{
 await page.goto('/tools/csv-compare/');await page.getByRole('button',{name:'Load example'}).click();
 await page.getByLabel('Original CSV or Excel file').setInputFiles({name:'formula.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(workbook({formula:true}))});
 await expect(page.getByRole('status')).toContainText('Formula cells are not supported');
 await expect(page.getByLabel('Original data',{exact:true})).toHaveValue('');
 await expect(page.getByRole('button',{name:'Download JSON report'})).toBeDisabled();
});

test('human-readable difference report and CSV export',async({page})=>{
 await page.goto('/');await page.getByRole('link',{name:'Open data workspace'}).click();await page.getByRole('button',{name:'Load example'}).click();await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Comparison complete');
 const table=page.getByRole('table',{name:'Report preview'});await expect(table).toBeVisible();await expect(table).toContainText('Added');await expect(table).toContainText('Changed');await expect(table).toContainText('Removed');
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download protected CSV'}).click()]);
 expect(download.suggestedFilename()).toBe('data-toolkit-differences.csv');expect(await readFile(await download.path(),'utf8')).toContain('"Changed","001","qty","2","3"');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
});

test('changing a loaded workbook sheet invalidates the input and report',async({page})=>{
 await page.goto('/tools/csv-compare/');
 await page.getByLabel('Original CSV or Excel file').setInputFiles({name:'sample.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(workbook())});
 await expect(page.locator('#before-note')).toContainText('sheet 1, 1 records');
 await page.getByRole('button',{name:'Profile columns'}).click();await expect(page.getByRole('status')).toContainText('Column profile complete');
 await page.getByLabel('Original XLSX sheet number').fill('2');
 await expect(page.getByRole('status')).toContainText('Re-select the workbook');await expect(page.getByRole('button',{name:'Download JSON report'})).toBeDisabled();
 await expect(page.locator('#before-note')).toHaveText('');
});
for(const generator of ['openpyxl','xlsxwriter']){
 test('independent '+generator+' workbook roundtrip',async({page})=>{
  await page.goto('/tools/csv-compare/');
  const filename='tests/fixtures/generated/'+generator+'-values.xlsx';
  await page.getByLabel('Original CSV or Excel file').setInputFiles(filename);
  await expect(page.locator('#before-note')).toContainText('sheet 1, 2 records');
  await page.getByLabel('Updated XLSX sheet number').fill('2');
  await page.getByLabel('Updated CSV or Excel file (optional)').setInputFiles(filename);
  await expect(page.locator('#after-note')).toContainText('sheet 2, 2 records');
  await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Comparison complete');
  const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download JSON report'}).click()]);
  expect(JSON.parse(await readFile(await d.path(),'utf8'))).toEqual({added:['003'],removed:['002'],changed:[{key:'001',cells:[{column:'qty',before:'2',after:'3'}]}],unchanged:0});
 });
}
test('independent date and boolean cell values',async({page})=>{
 await page.goto('/tools/csv-compare/');await page.getByLabel('Original CSV or Excel file').setInputFiles('tests/fixtures/generated/openpyxl-types.xlsx');
 await expect(page.locator('#before-note')).toContainText('1 records');await page.getByLabel('Updated data',{exact:true}).fill('id,date,flag\n001,2024-02-29T00:00:00.000Z,true');
 await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Comparison complete');
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download JSON report'}).click()]);
 expect(JSON.parse(await readFile(await d.path(),'utf8'))).toEqual({added:[],removed:[],changed:[],unchanged:1});
});
test('large independent workbook under emulated CPU slowdown',async({page,browserName},info)=>{
 test.setTimeout(60_000);const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 const start=Date.now();await page.goto('/tools/csv-compare/');
 const load=Date.now();await page.getByLabel('Original CSV or Excel file').setInputFiles('tests/fixtures/generated/xlsxwriter-large.xlsx');
 await expect(page.locator('#before-note')).toContainText('10000 records',{timeout:45_000});
 const imported=Date.now();await page.getByRole('button',{name:'Profile columns'}).click();await expect(page.getByRole('status')).toContainText('Column profile complete',{timeout:45_000});
 expect(await page.locator('#result').textContent()).toContain('10000');
 console.log('DATA_LAB '+JSON.stringify({project:info.project.name,browser:browserName,cpuThrottle:4,navigationMs:load-start,importMs:imported-load,profileMs:Date.now()-imported,rows:10000}));
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
});

test('guide and release identification',async({page,request})=>{
 await page.goto('/');await page.getByRole('link',{name:'Step-by-step data comparison guide'}).click();await expect(page.getByRole('heading',{name:'Compare two versions of a table'})).toBeVisible();await expect(page.getByRole('table')).toContainText('Unchanged');await expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
 const r=await request.get('/release-info.json');expect(r.ok()).toBe(true);const info=await r.json();expect(info.product).toBe('data-toolkit');expect(info.stage).toBe('preview');
 if(process.env.GITHUB_SHA&&!process.env.DATA_TOOLKIT_PREVIEW_URL)expect(info.commit).toBe(process.env.GITHUB_SHA);
});

test('controls wait for the data workspace to load', async ({ page }) => {
  const script = Promise.withResolvers<void>();
  const requested = Promise.withResolvers<void>();
  await page.route('**/_astro/CsvWorkspace*.js', async (route) => {
    requested.resolve();
    await script.promise;
    await route.continue();
  });
  const action = page.getByRole('button', { name: 'Compare files', exact: true });
  try {
    await page.goto('/tools/csv-compare/', { waitUntil: 'commit' });
    await requested.promise;
    await expect(action).toBeDisabled();
    await expect(page.getByLabel('Original CSV or Excel file')).toBeDisabled();
  } finally {
    script.resolve();
  }
  await expect(action).toBeEnabled();
  await page.getByRole('button', { name: 'Load example' }).click();
  await action.click();
  await expect(page.getByRole('status')).toContainText('Comparison complete');
});


test('compares files with different delimiters without losing leading zeroes',async({page})=>{await page.goto('/tools/csv-compare/');await page.getByLabel('Delimiter',{exact:true}).selectOption(';');await page.getByLabel('Updated data delimiter',{exact:true}).selectOption('tab');await page.getByLabel('Original data',{exact:true}).fill('id;name;qty\n001;"Paint; blue";2\n002;Tile;4');await page.getByLabel('Updated data',{exact:true}).fill('qty\tid\tname\n3\t001\tPaint; blue\n4\t002\tTile');await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Comparison complete');const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download JSON report'}).click()]);expect(JSON.parse(await readFile(await d.path(),'utf8'))).toEqual({added:[],removed:[],changed:[{key:'001',cells:[{column:'qty',before:'2',after:'3'}]}],unchanged:1});await page.getByLabel('Updated data delimiter',{exact:true}).selectOption('same');await expect(page.getByRole('button',{name:'Download JSON report'})).toBeDisabled();await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Every row must have the same number of columns as the header.');await expect(page.getByRole('button',{name:'Download JSON report'})).toBeDisabled();await page.getByRole('button',{name:'Load example'}).click();await expect(page.getByLabel('Updated data delimiter',{exact:true})).toHaveValue('same');});


test('compound identifiers compare and clean across warehouses',async({page})=>{await page.goto('/tools/csv-compare/');await page.getByText('Use multiple identifier columns',{exact:true}).click();await page.getByLabel('Second identifier column (optional)').fill('warehouse');await page.getByLabel('Original data',{exact:true}).fill('id,warehouse,qty\n001,A,2\n001,B,4');await page.getByLabel('Updated data',{exact:true}).fill('warehouse,qty,id\nB,4,001\nA,3,001');await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Comparison complete');const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download JSON report'}).click()]);expect(JSON.parse(await readFile(await d.path(),'utf8'))).toEqual({added:[],removed:[],changed:[{key:'["001","A"]',cells:[{column:'qty',before:'2',after:'3'}]}],unchanged:1,identifierColumns:['id','warehouse'],identifierEncoding:'JSON array string in column order'});await page.getByLabel('Original data',{exact:true}).fill('id,warehouse,qty\n001,A,2\n001,B,4\n001,A,3');await page.getByLabel('Duplicate retention (cleanup only)').selectOption('last');await page.getByRole('button',{name:'Preview cleanup'}).click();await expect(page.getByRole('status')).toContainText('1 duplicates removed');const [c]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download JSON report'}).click()]);expect(JSON.parse(await readFile(await c.path(),'utf8')).rows).toEqual([['001','B','4'],['001','A','3']]);await page.getByLabel('Second identifier column (optional)').fill('id');await page.getByRole('button',{name:'Find duplicates'}).click();await expect(page.getByRole('status')).toContainText('distinct identifier columns');await expect(page.getByRole('button',{name:'Download JSON report'})).toBeDisabled();});


test('sheet help text does not overlap labels and download actions have space',async({page})=>{await page.goto('/tools/csv-compare/');await page.setViewportSize({width:390,height:900});for(const id of ['before-sheet','after-sheet']){const label=page.locator('label[for="'+id+'"]'),help=page.locator('label[for="'+id+'"] + small');const a=await label.boundingBox(),b=await help.boundingBox();expect(a).not.toBeNull();expect(b).not.toBeNull();expect(b!.y).toBeGreaterThanOrEqual(a!.y+a!.height); }await page.getByRole('button',{name:'Load example'}).click();await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Comparison complete');const a=await page.getByRole('button',{name:'Download JSON report'}).boundingBox(),b=await page.getByRole('button',{name:'Download protected CSV'}).boundingBox();expect(a).not.toBeNull();expect(b).not.toBeNull();expect(Math.max(b!.y-a!.y-a!.height,b!.x-a!.x-a!.width)).toBeGreaterThanOrEqual(8);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);});


test('new data identity and responsive comparison layout remain accessible',async({page,baseURL})=>{const remote:string[]=[];page.on('request',r=>{if(new URL(r.url()).origin!==new URL(baseURL!).origin)remote.push(r.url())});await page.goto('/');await expect(page.getByRole('heading',{level:1})).toContainText('See what changed.');await expect(page.getByRole('table',{name:'Example comparison by product identifier'})).toContainText('Changed');await expect(page.locator('.brand-mark')).toBeVisible();for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);}expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);await page.getByRole('link',{name:'Open data workspace'}).click();await expect(page.locator('#report-empty')).toBeVisible();const a=page.getByRole('region',{name:'Original table'}),b=page.getByRole('region',{name:'Updated table'});for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const p=await a.boundingBox(),q=await b.boundingBox();expect(p).not.toBeNull();expect(q).not.toBeNull();if(width===1440){expect(Math.abs(p!.y-q!.y)).toBeLessThan(2);expect(q!.x).toBeGreaterThan(p!.x+p!.width);}else expect(q!.y).toBeGreaterThanOrEqual(p!.y+p!.height);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);}await page.getByRole('button',{name:'Load example'}).click();await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Comparison complete');await expect(page.locator('#report-empty')).toBeHidden();await expect(page.locator('#report-view')).toBeVisible();expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);await page.getByRole('button',{name:'Clear',exact:true}).click();await expect(page.locator('#report-empty')).toBeVisible();expect(remote).toEqual([]);});


test('visual refinements align the data fields and avoid split file labels',async({page})=>{await page.goto('/');await page.setViewportSize({width:320,height:900});const files=page.locator('.demo-sources>div');const a=await files.nth(0).boundingBox(),b=await files.nth(1).boundingBox();expect(a).not.toBeNull();expect(b).not.toBeNull();expect(b!.y).toBeGreaterThanOrEqual(a!.y+a!.height);await expect(page.locator('.file-symbol').first()).toHaveCSS('white-space','nowrap');await page.getByRole('link',{name:'Open data workspace'}).click();await page.setViewportSize({width:1440,height:900});const left=await page.locator('#before').boundingBox(),right=await page.locator('#after').boundingBox();expect(left).not.toBeNull();expect(right).not.toBeNull();expect(Math.abs(left!.y-right!.y)).toBeLessThan(3);await page.getByRole('button',{name:'Load example'}).click();await page.getByRole('button',{name:'Compare files'}).click();await expect(page.getByRole('status')).toContainText('Comparison complete');await page.setViewportSize({width:320,height:900});const cards=page.locator('#report-stats>div');const x=await cards.nth(0).boundingBox(),y=await cards.nth(1).boundingBox();expect(x).not.toBeNull();expect(y).not.toBeNull();expect(Math.abs(x!.y-y!.y)).toBeLessThan(2);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);});
