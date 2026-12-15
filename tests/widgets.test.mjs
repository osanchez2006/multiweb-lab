import assert from 'node:assert/strict';
import test from 'node:test';
import { widgets, widgetResult, widgetSnippet, widgetDocument } from '../src/lib/widgets.mjs';
import { estimate } from '../src/lib/estimate.ts';
import { defaultValues } from '../src/lib/tools.ts';
import { fromDisplay } from '../src/lib/units.ts';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),a+' != '+b);
test('all six widgets agree with independent worked examples in both displayed units',()=>{
 const expected={ 'square-footage':[12,120*.3048**2], 'cubic-yard':[1.2,30*.3048**3], 'pool-volume':[21600,800*.3048**3*1000], mulch:[18,15], flooring:[11,10], sand:[39,40] };
 for(const [id,w] of Object.entries(widgets)){
  for(const [i,system] of ['metric','imperial'].entries()){
   const values=Object.fromEntries(w.fields.map(f=>[f[0],f[4+i]]));
   const result=widgetResult(id,system,values);
   close(result[0][1],expected[id][i]);
   for(const [field] of w.fields){
    for(const bad of [NaN,Infinity,-1,1000001,undefined])assert.throws(()=>widgetResult(id,system,{...values,[field]:bad}));
   }
  }
 }
});
test('purchase widgets match the full estimator for equivalent metric and US inputs',()=>{
 for(const id of ['mulch','flooring','sand']){
  for(const [i,system] of ['metric','imperial'].entries()){
   const fields=widgets[id].fields,shown=Object.fromEntries(fields.map(f=>[f[0],f[4+i]]));
   const v={...defaultValues(id),length:fromDisplay(shown.length,'length',system),width:fromDisplay(shown.width,'length',system),deduction:0,count:1,waste:shown.waste??0};
   if(id==='flooring'){v.pack=fromDisplay(shown.pack,'area',system);}
   else {v.depth=fromDisplay(shown.depth,'tileLength',system);v.pack=fromDisplay(shown.pack,id==='mulch'?'yieldVolume':'bagMass',system);if(id==='mulch')v.mode=1;else v.density=fromDisplay(shown.density,'density',system);}
   close(widgetResult(id,system,shown)[0][1],estimate(id,v,'USD').purchases[0].packs);
  }
 }
});
test('snippet isolation, optional credit, escaping and unknown IDs',()=>{
 for(const id of Object.keys(widgets)){
  const doc=widgetDocument(id),snip=widgetSnippet(id),plain=widgetSnippet(id,false);
  assert.match(snip,/sandbox="allow-scripts"/);assert.match(snip,/referrerpolicy="no-referrer"/);assert.match(snip,/rel="nofollow"/);
  assert.ok(!plain.includes('https://buildprepkit.com'));assert.ok(!plain.includes('allow-same-origin'));
  assert.ok(!doc.includes('fetch('));assert.ok(!doc.includes('localStorage'));assert.ok(!doc.includes('postMessage'));
  assert.ok(doc.includes("default-src 'none'"));
  assert.ok(!snip.includes('<script>'));
 }
 for(const id of ['__proto__','toString','<script>']){assert.throws(()=>widgetDocument(id));assert.throws(()=>widgetSnippet(id));}
 assert.equal(widgetResult('mulch','metric',{length:.000001,width:.000001,depth:.000001,pack:1000000})[0][1],1);
});
