import assert from 'node:assert/strict';
import {readFile,appendFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const slugs=['data-toolkit','label-print-kit','cut-toolkit','auto-toolkit','energy-toolkit','pdf-toolkit','image-toolkit'];
export function previewMatrix(registry){
 const include=[];
 for(const slug of slugs){
  const product=registry.products.find(p=>p.slug===slug);
  if(!product?.delivery?.preview)continue;
  const sha=product.delivery.previewCommit;
  assert.match(sha??'',/^[a-f0-9]{40}$/);
  const url=new URL(product.delivery.preview);
  assert.equal(url.protocol,'https:');assert.equal(url.port,'');assert.equal(url.pathname,'/');assert.equal(url.search,'');assert.equal(url.hash,'');assert.equal(url.username,'');assert.equal(url.password,'');
  const prefix='multiweb-'+slug+'-preview-'+sha.slice(0,7)+'.';
  assert.ok(url.hostname.startsWith(prefix)&&/^[a-z0-9-]+\.workers\.dev$/.test(url.hostname.slice(prefix.length)),'Preview origin does not match product and commit.');
  include.push({slug,sha,url:url.origin});
 }
 return {include};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const r=JSON.parse(await readFile(new URL('./registry.json',import.meta.url),'utf8')),m=previewMatrix(r);
 const output='matrix='+JSON.stringify(m)+'\nhas_previews='+Boolean(m.include.length)+'\n';
 if(process.env.GITHUB_OUTPUT)await appendFile(process.env.GITHUB_OUTPUT,output);else console.log(output);
}
