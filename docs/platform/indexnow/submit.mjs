// Node 20+; dry-run by default; only newly added/updated Build Prep Kit canonical pages.
// node submit.mjs <urls.txt> <local-key-file> <release-id> <local-ledger-directory> [--send]
// Keep ledger outside repo. Never log key, request body or key URL.
import { readFileSync, mkdirSync, openSync, writeFileSync, closeSync } from 'node:fs';
import { join } from 'node:path';
function validateUrls(lines, host) {
 const values=lines.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(!values.length||values.length>10000||new Set(values).size!==values.length)throw Error("Empty, duplicate, or oversized URL list");
 const prefix="https://"+host;
 for(const v of values){if(!v.startsWith(prefix+"/"))throw Error("Wrong origin");const p=v.slice(prefix.length);if(!(p==="/"||p==="/guides/"||/^\/(?:calculators|guides)\/[a-z0-9-]+\/$/.test(p)))throw Error("Noncanonical or out-of-scope URL");}
 return values;
}
function validateKey(key){if(!/^[a-f0-9]{32}$/.test(key))throw Error("Expected 32 lowercase hex characters");return key;}
function checkSitemap(xml,urls){const locations=new Set([...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m=>m[1]));if(!locations.size||urls.some(u=>!locations.has(u)))throw Error("URL missing in live sitemap");return locations.size;}
async function getText(url) {
 const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(20000)});
 if(response.status!==200)throw Error('Public preflight HTTP '+response.status);
 return response.text();
}
async function main(){
 const [listFile,keyFile,release,ledgerDir,flag,...extra]=process.argv.slice(2);
 if(!listFile||!keyFile||!ledgerDir||!/^[a-zA-Z0-9_-]{1,100}$/.test(release||'')||(flag&&flag!=='--send')||extra.length)throw Error('Invalid arguments');
 const host='buildprepkit.com';
 const urls=validateUrls(readFileSync(listFile,'utf8'),host);
 const key=validateKey(readFileSync(keyFile,'utf8').trim());
 const keyLocation='https://'+host+'/'+key+'.txt';
 const sitemapSize=checkSitemap(await getText('https://'+host+'/sitemap.xml'),urls);
 if((await getText(keyLocation)).trim()!==key)throw Error('Live key file differs');
 console.log(JSON.stringify({release,count:urls.length,sitemapSize,mode:flag?'send':'dry-run'}));
 if(!flag)return;
 // Fail closed: one attempt per release ID even if network outcome is uncertain.
 // Manual reconciliation before any repeat. Never bypass via a new release ID.
 mkdirSync(ledgerDir,{recursive:true});
 const ledger=join(ledgerDir,release+'.json');
 const fd=openSync(ledger,'wx');
 try{writeFileSync(fd,JSON.stringify({release,urls,attemptedAt:new Date().toISOString(),status:'attempted; verify outcome before retry'}));}finally{closeSync(fd);}
 const response=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host,key,keyLocation,urlList:urls}),redirect:'error',signal:AbortSignal.timeout(30000)});
 writeFileSync(ledger,JSON.stringify({release,urls,attemptedAt:new Date().toISOString(),http:response.status},null,2));
 console.log('IndexNow HTTP '+response.status+' (receipt only, not indexing)');
 if(![200,202].includes(response.status))process.exitCode=1;
}
main().catch(()=>{console.error('Stopped: invalid input, preflight/network failure or release already attempted. Check local inputs and ledger; do not retry blindly.');process.exitCode=1;});
