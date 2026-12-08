import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(await fs.readFile(path.join(root,'../platform/v68-candidate-integrity.json'),'utf8'));
const registry=JSON.parse(await fs.readFile(path.join(root,'../platform/registry.json'),'utf8'));
const mainRoutes={'build-toolkit':'/projects/','work-toolkit':'/planner/','cargo-toolkit':'/shipment/','data-toolkit':'/tools/csv-compare/','label-print-kit':'/tools/label-sheets/','cut-toolkit':'/tools/linear-cut-planner/','auto-toolkit':'/tools/ownership-cost/','energy-toolkit':'/tools/appliance-budget/','pdf-toolkit':'/tools/packet-builder/','image-toolkit':'/tools/variant-builder/'};
const out=path.join(root,'visual-review');
await fs.mkdir(out,{recursive:true});
const records=[];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
const browser=await chromium.launch();
async function capture(origin,route,slug,scope,width,kind,action){
 const ctx=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1});
 const page=await ctx.newPage();const issues=[];
 const file=scope+'-'+slug+'-'+kind+'-'+width+'.png';
 try{
  page.on('pageerror',e=>issues.push('pageerror: '+e.message));
  page.on('response',r=>{if(r.status()>=400)issues.push('HTTP '+r.status()+': '+r.url());});
  await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/')||/^(data:|blob:)/.test(r.request().url()))return r.continue();issues.push('external: '+r.request().url());return r.abort();});
  const response=await page.goto(origin+route,{waitUntil:'networkidle',timeout:20000});
  if(response?.status()!==200)issues.push('document status '+response?.status());
  if(action)await action(page);
  await page.screenshot({path:path.join(out,file),animations:'disabled',timeout:10000});
  const data=await page.evaluate(()=>({width:document.documentElement.scrollWidth,h1:document.querySelectorAll('h1').length,title:document.title,noindex:document.querySelector('meta[name=robots]')?.content.includes('noindex')}));
  if(data.width>width)issues.push('horizontal overflow '+data.width+' > '+width);
  if(data.h1!==1||!data.title||!data.noindex)issues.push('document metadata/heading');
  records.push({slug,scope,route,viewport:width,kind,file,...data,issues});
 }catch(e){records.push({slug,scope,route,viewport:width,kind,file,issues:[...issues,String(e)]});}
 finally{await ctx.close();}
}
try{
 for(const product of registry.products){
  const u=new URL(product.delivery.preview);if(u.protocol!=='https:'||!u.hostname.endsWith('.workers.dev')||!mainRoutes[product.slug])throw Error('unexpected origin');
  for(const width of [1440,390]){
   await capture(u.origin,'/',product.slug,'public',width,'home');
   await capture(u.origin,mainRoutes[product.slug],product.slug,'public',width,'tool');
  }
 }
 for(const rec of manifest.records){
  const dir=path.join(root,'archives',rec.slug);
  const server=createServer(async(req,res)=>{
   try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const target=path.resolve(dir,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!target.startsWith(dir+path.sep))throw Error('path');const data=await fs.readFile(target);res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','X-Robots-Tag':'noindex, nofollow'});res.end(data);}
   catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(await fs.readFile(path.join(dir,'404.html')));}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const actions={
   work:async p=>{await p.getByLabel('Select a shift date').fill('2025-01-15');await p.locator('#shift-exception').selectOption('O');await p.getByRole('button',{name:'Save planned exception'}).click();await p.locator('#exception-fields').scrollIntoViewIfNeeded();},
   data:async p=>{await p.getByText('Use multiple identifier columns',{exact:true}).click();await p.getByLabel('Second identifier column (optional)').fill('warehouse');await p.getByLabel('Original data',{exact:true}).fill('id,warehouse,qty\n001,A,2\n001,B,4');await p.getByLabel('Updated data',{exact:true}).fill('warehouse,qty,id\nB,4,001\nA,3,001');await p.getByRole('button',{name:'Compare files'}).click();await p.getByRole('status').filter({hasText:'Comparison complete'}).waitFor();await p.locator('#report-view').scrollIntoViewIfNeeded();},
   cut:async p=>{await p.getByText('Save or reopen a project',{exact:true}).click();await p.getByRole('button',{name:'Plan material'}).click();await p.getByRole('status').filter({hasText:'Complete plan'}).waitFor();await p.getByRole('heading',{name:'Additional stock to purchase'}).scrollIntoViewIfNeeded();}
  };
  try{for(const width of [1440,390]){await capture(origin,rec.route,rec.slug,'candidate',width,'tool');await capture(origin,rec.route,rec.slug,'candidate',width,'example',actions[rec.slug]);}}
  finally{await new Promise(resolve=>server.close(resolve));}
 }
}finally{await browser.close();await fs.writeFile(path.join(out,'report.json'),JSON.stringify(records,null,2)+'\n');}
const failures=records.filter(r=>r.issues.length);console.log(JSON.stringify({total:records.length,failed:failures.length,failures},null,2));if(failures.length||records.length!==52)process.exitCode=1;
