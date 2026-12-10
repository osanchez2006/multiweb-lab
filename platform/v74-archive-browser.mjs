import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(await fs.readFile(path.join(root,'../platform/v74-candidate-integrity.json'),'utf8'));
const records=[];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
const browser=await chromium.launch();
try {
 for(const rec of manifest.records){
  const dir=path.join(root,'archives',rec.slug);
  const routes=(await fs.readdir(dir,{recursive:true})).filter(n=>n==='index.html'||n.endsWith('/index.html')).map(n=>'/'+n.slice(0,-10)).sort();
  if(routes.length!==rec.html-1)throw Error('Unexpected route count '+rec.slug);
  const server=createServer(async(req,res)=>{
   try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const target=path.resolve(dir,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if(!target.startsWith(dir+path.sep))throw Error('path');
    const data=await fs.readFile(target);
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','X-Robots-Tag':'noindex, nofollow'});res.end(data);
   }catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow'});res.end(await fs.readFile(path.join(dir,'404.html')));}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  try{
   for(const width of [1440,320]){
    const ctx=await browser.newContext({viewport:{width,height:900}});
    try{
     for(const route of routes){
      const page=await ctx.newPage();const issues=[];
      page.on('pageerror',e=>issues.push('pageerror: '+e.message));
      page.on('response',r=>{if(r.status()>=400)issues.push('HTTP '+r.status()+': '+r.url());});
      await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/')||/^(data:|blob:)/.test(r.request().url()))return r.continue();issues.push('external: '+r.request().url());return r.abort();});
      try{
       const response=await page.goto(origin+route,{waitUntil:'networkidle',timeout:15000});
       if(response?.status()!==200)issues.push('document status '+response?.status());
       const data=await page.evaluate(()=>({width:document.documentElement.scrollWidth,h1:document.querySelectorAll('h1').length,title:document.title,noindex:document.querySelector('meta[name=robots]')?.content.includes('noindex')}));
       if(data.width>width)issues.push('horizontal overflow '+data.width+' > '+width);
       if(data.h1!==1||!data.title||!data.noindex)issues.push('document metadata/heading');
       records.push({product:rec.slug,route,viewport:width,...data,issues});
      }catch(e){records.push({product:rec.slug,route,viewport:width,issues:[...issues,String(e)]});}
      finally{await page.close();}
     }
    }finally{await ctx.close();}
   }
  }finally{await new Promise(resolve=>server.close(resolve));}
 }
}finally{await browser.close();await fs.writeFile(path.join(root,'browser-report.json'),JSON.stringify(records,null,2)+'\n');}
const failed=records.filter(r=>r.issues.length);
console.log(JSON.stringify({total:records.length,failed:failed.length,failures:failed},null,2));
if(failed.length||records.length!==manifest.records.reduce((s,r)=>s+(r.html-1)*2,0))process.exitCode=1;
