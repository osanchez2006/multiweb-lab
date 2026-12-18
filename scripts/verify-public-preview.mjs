import assert from 'node:assert/strict';
const raw=process.argv[2],sha=process.argv[3];
const origin=new URL(raw);
assert.equal(origin.protocol,'https:');assert.equal(origin.pathname,'/');assert.equal(origin.search,'');assert.equal(origin.hash,'');assert.equal(origin.username,'');assert.equal(origin.password,'');
assert.match(origin.hostname,/^multiweb-data-toolkit-preview-[a-f0-9]{7}\.[a-z0-9-]+\.workers\.dev$/);
assert.match(sha,/^[a-f0-9]{40}$/);assert.ok(origin.hostname.startsWith('multiweb-data-toolkit-preview-'+sha.slice(0,7)+'.'));
const get=route=>fetch(new URL(route,origin),{redirect:'manual',signal:AbortSignal.timeout(20000)});
for(const route of ['/','/tools/','/tools/csv-compare/','/guide/','/privacy/']){
 const r=await get(route);assert.equal(r.status,200,route);assert.match(r.headers.get('x-robots-tag')??'',/noindex/i,route);const html=await r.text();
 assert.match(html,/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i,route);
 assert.doesNotMatch(html,/rel="canonical"|googlesyndication\.com|adsbygoogle|googletagmanager\.com/i,route);console.log(route+' OK');
}
const info=await get('/release-info.json');assert.equal(info.status,200);const m=await info.json();assert.equal(m.commit,sha);assert.equal(m.stage,'preview');assert.equal(m.product,'data-toolkit');
for(const route of ['/ads.txt','/sitemap.xml','/not-a-real-data-toolkit-route/'])assert.equal((await get(route)).status,404,route);
console.log('Preview manifest and public protections verified; run browser suite against the same origin next.');
