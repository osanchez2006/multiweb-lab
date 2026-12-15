import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const dir=path.join(root,'archives','energy');
const out=path.join(root,'visual-review');
await fs.mkdir(out,{recursive:true});
const records=[];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'};
const server=createServer(async(req,res)=>{
 try{const u=new URL(req.url,'http://localhost');const pathname=decodeURIComponent(u.pathname);const target=path.resolve(dir,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!target.startsWith(dir+path.sep))throw Error('path');const data=await fs.readFile(target);res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','X-Robots-Tag':'noindex, nofollow'});res.end(data);}
 catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(await fs.readFile(path.join(dir,'404.html')));}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch();
try{
 for(const width of [1440,390,320]){
  const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1});
  const page=await context.newPage();const issues=[];
  page.on('pageerror',e=>issues.push('pageerror: '+e.message));
  page.on('response',r=>{if(r.status()>=400)issues.push('HTTP '+r.status()+': '+r.url());});
  await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/')||/^(data:|blob:)/.test(r.request().url()))return r.continue();issues.push('external: '+r.request().url());return r.abort();});
  const capture=async(kind)=>{
   const data=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,h1:document.querySelectorAll('h1').length,title:document.title,noindex:document.querySelector('meta[name=robots]')?.content.includes('noindex')}));
   if(data.scrollWidth>width)issues.push('horizontal overflow '+data.scrollWidth+' > '+width);
   if(data.h1!==1||!data.title||!data.noindex)issues.push('document metadata/heading');
   const file=kind+'-'+width+'.png';await page.screenshot({path:path.join(out,file),animations:'disabled',timeout:10000});
   records.push({width,kind,file,...data,issues:[...issues]});
  };
  try{
   if((await page.goto(origin+'/',{waitUntil:'networkidle'}))?.status()!==200)throw Error('home HTTP failure');
   await capture('home');
   await page.getByRole('link',{name:'Build appliance budget'}).click();
   await page.getByRole('button',{name:'Compare annual costs'}).waitFor();
   await capture('inventory');
   await page.getByRole('button',{name:'Compare annual costs'}).click();
   await page.getByRole('region',{name:'Largest appliance energy totals',exact:true}).waitFor();
   await page.getByRole('region',{name:'Largest appliance energy totals',exact:true}).evaluate(e=>e.scrollIntoView({block:'start'}));
   await capture('appliances');
   await page.getByRole('table',{name:'Appliance energy',exact:true}).evaluate(e=>e.scrollIntoView({block:'start'}));
   await capture('appliance-table');
   if((await page.goto(origin+'/tools/tariff-comparison/',{waitUntil:'networkidle'}))?.status()!==200)throw Error('tariff HTTP failure');
   await capture('tariff');
   await page.getByLabel('Annual peak kWh to move to off-peak').fill('200');
   await page.getByRole('button',{name:'Compare annual costs'}).click();
   await page.getByRole('region',{name:'Annual consumption by time band',exact:true}).waitFor();
   await page.locator('#energy-output').evaluate(e=>e.scrollIntoView({block:'start'}));
   await capture('tariff-result');
  }catch(e){records.push({width,issues:[...issues,String(e)]});}
  finally{await context.close();}
 }
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));await fs.writeFile(path.join(out,'report.json'),JSON.stringify(records,null,2)+'\n');}
const failures=records.filter(r=>r.issues.length);console.log(JSON.stringify({total:records.length,failed:failures.length,failures},null,2));if(failures.length||records.length!==18)process.exitCode=1;
