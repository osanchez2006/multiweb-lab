import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';
const mode = process.argv[2];
assert.ok(['preview','commercial','seller'].includes(mode));
const root = process.argv[3] ?? 'dist';
const base = 'https://build-release.test';
const paths = ['/', '/about/', '/how-it-works/', '/privacy/', '/limitations/', ...['paint','flooring','tile','concrete','pavers','brick','gravel','wallpaper'].map(s=>'/calculators/'+s+'/')];
const canonical = html => html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1];
const noindex = html => (html.match(/<meta\b[^>]*>/gi)??[]).some(tag=>/name="robots"/i.test(tag)&&/content="[^"]*noindex/i.test(tag));
const htmlAt = path=>readFile(join(root,path.replace(/^\//,''),'index.html'),'utf8');
const exists=async path=>{try{await access(join(root,path));return true;}catch{return false;}};
const commercial=mode!=='preview';
for(const path of paths){
 const html=await htmlAt(path);
 assert.equal(noindex(html),!commercial,path+' robots');
 assert.equal(canonical(html),commercial?new URL(path,base).href:undefined,path+' canonical');
 assert.doesNotMatch(html,/googlesyndication\.com|adsbygoogle|googletagmanager\.com/i);
}
for(const html of [await htmlAt('/projects/'),await readFile(join(root,'404.html'),'utf8')]){
 assert.ok(noindex(html));assert.equal(canonical(html),undefined);
 assert.doesNotMatch(html,/googlesyndication\.com|adsbygoogle|googletagmanager\.com/i);
}
const sitemap=await readFile(join(root,'sitemap.xml'),'utf8');
const locs=Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]).sort();
assert.deepEqual(locs,commercial?[...paths,'/contact/'].map(p=>new URL(p,base).href).sort():[]);
assert.equal((await readFile(join(root,'robots.txt'),'utf8')).includes('Sitemap:'),commercial);
assert.equal(await exists('contact/index.html'),commercial);
const privacy=await htmlAt('/privacy/');
assert.equal(privacy.includes('Example test operator'),commercial);
assert.equal(await exists('_headers'),!commercial);
if(!commercial)assert.match(await readFile(join(root,'_headers'),'utf8'),/X-Robots-Tag: noindex/);
if(commercial){const contact=await htmlAt('/contact/');assert.match(contact,/mailto:team@build-release\.test/);assert.equal(canonical(contact),base+'/contact/');}
assert.equal(await exists('ads.txt'),mode==='seller');
if(mode==='seller')assert.equal((await readFile(join(root,'ads.txt'),'utf8')).trim(),'google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0');
console.log(mode+': OK — '+paths.length+' main paths, project/404, contact, sitemap, robots, ads.txt. No deployment.');
