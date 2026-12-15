import { readFile,writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export function validateManifest(m){
 const valid=p=>typeof p==='string'&&/^\/(?:[a-z0-9-]+\/)*$/.test(p);
 if(m.origin!=='https://buildprepkit.com'||!Array.isArray(m.canonical)||m.canonical.length!==118||!Array.isArray(m.existing)||m.existing.length!==67||!Array.isArray(m.new)||m.new.length!==51)throw Error('Incorrect V104 manifest counts/origin');
 const all=[...m.existing,...m.new];
 if(all.some(p=>!valid(p))||new Set(all).size!==118||JSON.stringify([...all].sort())!==JSON.stringify([...m.canonical].sort()))throw Error('Manifest route mismatch');
 if(m.canonical.filter(p=>p.startsWith('/calculators/')).length!==100||!m.canonical.includes('/widgets/'))throw Error('Missing tools or widgets');
 const d=m.indexNowProposed;
 if(!d||!Array.isArray(d.new)||!Array.isArray(d.changedExisting)||JSON.stringify([...d.new].sort())!==JSON.stringify([...m.new].sort())||d.changedExisting.length!==17||new Set(d.changedExisting).size!==17||d.changedExisting.some(p=>!m.existing.includes(p)))throw Error('Incorrect proposed IndexNow delta');
 return m;
}
export function checkSitemap(xml,m){
 const found=[...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(x=>x[1].trim());
 const expected=m.canonical.map(p=>m.origin+p).sort();
 if(found.length!==expected.length||JSON.stringify(found.sort())!==JSON.stringify(expected))throw Error('Sitemap does not match exact canonical manifest');
}
export function checkPage(html,path,m){
 const canonical=[...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)].map(x=>x[0]);
 if(canonical.length!==1||!canonical[0].includes('href="'+m.origin+path+'"'))throw Error('Incorrect canonical '+path);
 if(/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html))throw Error('Unexpected noindex '+path);
 if(/googlesyndication\.com|class=["']adsbygoogle|static\.cloudflareinsights\.com/i.test(html))throw Error('Unexpected advertising or analytics '+path);
 if(!/<h1(?:\s|>)/i.test(html))throw Error('Missing heading '+path);
 if(path.startsWith('/calculators/')&&!html.includes('data-calculator='))throw Error('Missing calculator '+path);
 if(path==='/widgets/'&&!html.includes('sandbox="allow-scripts"'))throw Error('Missing widget sandbox');
}
export async function audit(m,fetcher=fetch,{rounds=2}={}){
 validateManifest(m);
 if(!Number.isInteger(rounds)||rounds<1||rounds>3)throw Error('Invalid rounds');
 const checks=[];
 async function one(path,fn,round){
  try{
   const r=await fetcher(m.origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'BuildPrepKit-release-audit/1.0','Cache-Control':'no-cache'}});
   if(r.status!==200)throw Error('HTTP '+r.status);
   if(/noindex/i.test(r.headers.get('x-robots-tag')??''))throw Error('Unexpected robots response header');
   fn(await r.text());checks.push({path,round,ok:true,status:200});
  }catch(e){checks.push({path,round,ok:false,error:String(e.message).slice(0,200)});}
 }
 for(let round=1;round<=rounds;round++){
  await one('/sitemap.xml',s=>checkSitemap(s,m),round);
  // Sequential batches of four to avoid overloading the site. No retries hide failures.
  for(let i=0;i<m.canonical.length;i+=4)await Promise.all(m.canonical.slice(i,i+4).map(p=>one(p,h=>checkPage(h,p,m),round)));
  for(const path of m.protectedNoindex){
   try{const r=await fetcher(m.origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000)}),h=await r.text();
    if((path==='/projects/'&&r.status!==200)||(path==='/404/'&&![200,404].includes(r.status))||!/noindex/i.test((r.headers.get('x-robots-tag')??'')+h.match(/<meta\b[^>]*name=["']robots["'][^>]*>/i)?.[0]))throw Error('Expected nonindexable route');
    checks.push({path,round,ok:true,status:r.status});
   }catch(e){checks.push({path,round,ok:false,error:String(e.message).slice(0,200)});}
  }
 }
 return {version:m.version,sha:m.sha,checkedAt:new Date().toISOString(),rounds,total:checks.length,passed:checks.filter(c=>c.ok).length,failed:checks.filter(c=>!c.ok).length,checks,note:'Read-only HTTP audit. Does not verify Cloudflare deployment SHA, Access, actual IndexNow key, seller identity, interaction, or trigger deployment/notifications.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [manifest,output]=process.argv.slice(2);
 if(!manifest||!output)throw Error('Usage: node audit-build-release.mjs manifest.json evidence.json');
 const result=await audit(JSON.parse(await readFile(manifest,'utf8')));
 await writeFile(output,JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({total:result.total,passed:result.passed,failed:result.failed}));
 if(result.failed)process.exitCode=1;
}
