import assert from 'node:assert/strict';
import test from 'node:test';
import { expansion, expansionSlugs } from '../src/lib/expansion.ts';
import { defaultValues, slugs, tools, fieldActive } from '../src/lib/tools.ts';
import { estimate } from '../src/lib/estimate.ts';
import { materialModels } from '../src/lib/material-models.ts';
import { fromDisplay, toDisplay } from '../src/lib/units.ts';
import { shoppingCsv } from '../src/lib/csv.ts';

const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8, a+' != '+b);
const pack=(s:typeof expansionSlugs[number],v:Record<string,number|undefined>={})=>estimate(s,{...defaultValues(s),...v},'USD').purchases.map(p=>p.packs);
test('V104 has 100 distinct calculators, 90 additional models, unique input ids and defined defaults',()=>{
 assert.equal(slugs.length,100);assert.equal(expansionSlugs.length,90);assert.equal(new Set(slugs).size,100);
 for(const slug of slugs){
   const fields=tools[slug].fields.flat() as import('../src/lib/tools.ts').Field[];
   assert.equal(new Set(fields.map(f=>f.id)).size,fields.length,slug);
   const v=defaultValues(slug);
   for(const f of fields)if(fieldActive(f,v)&&!f.optional)assert.ok(Number.isFinite(v[f.id]),slug+': '+f.id);
 }
});
for(const slug of expansionSlugs){
 test(slug+' default, price, conversion, CSV and invalid values',()=>{
  const v=defaultValues(slug);
  const a=estimate(slug,v,'USD');
  assert.equal(a.purchases.length,expansion[slug].expected.length);
  a.purchases.forEach((p,i)=>close(p.packs,expansion[slug].expected[i]));
  assert.equal(a.cost,undefined);
  assert.ok(a.metrics.every(m=>Number.isFinite(m.value)&&m.value>=0));
  const fields=tools[slug].fields.flat();
  const prices=Object.fromEntries(fields.filter(f=>f.price).map(f=>[f.id,10]));
  // Optional cap must not be added merely by setting a price; only price real purchases.
  delete prices.capPrice;
  const priced=estimate(slug,{...v,...prices},'USD');
  assert.ok(Number.isFinite(priced.cost));
  close(priced.cost!,priced.purchases.reduce((s,p)=>s+(p.cost??0),0));
  const converted=Object.fromEntries(fields.map(f=>[f.id,v[f.id]===undefined?undefined:fromDisplay(toDisplay(v[f.id]!,f.dimension,'imperial'),f.dimension,'imperial')]));
  estimate(slug,converted,'USD').purchases.forEach((p,i)=>close(p.packs,a.purchases[i].packs));
  const first=fields.find(f=>!f.optional&&fieldActive(f,v))!;
  for(const bad of [NaN,Infinity,first.min-1])assert.throws(()=>estimate(slug,{...v,[first.id]:bad},'USD'));
  assert.ok(shoppingCsv(a,'metric').includes(a.purchases[0].item));
  assert.ok(shoppingCsv(a,'imperial').includes(a.purchases[0].item));
 });
}
test('sand metric and US mass conversion with actual density, no invented compaction',()=>{
 assert.deepEqual(pack('sand',{length:fromDisplay(10,'length','imperial'),width:fromDisplay(12,'length','imperial'),depth:fromDisplay(2,'tileLength','imperial'),density:fromDisplay(100,'density','imperial'),pack:fromDisplay(50,'bagMass','imperial')}),[40]);
 assert.deepEqual(pack('sand',{deduction:2,count:2,waste:10}),[71]);
 assert.throws(()=>pack('sand',{deduction:12}));
});
test('deck rows and sheet layouts round per dimension rather than by total area',()=>{
 assert.deepEqual(pack('decking',{length:4,width:1,face:.2,gap:0,stock:2,waste:0}),[10]);
 assert.deepEqual(pack('decking',{length:4.001,width:1,face:.2,gap:0,stock:2,waste:0}),[15]);
 assert.deepEqual(pack('plywood-sheathing',{length:4,width:3,mode:1}),[8]);
 assert.deepEqual(pack('drywall',{count:2,deduction:2,layers:2}),[16]);
});
test('wall courses, optional caps and fence ends are independently calculated',()=>{
 assert.deepEqual(pack('retaining-wall-blocks',{cap:.4,waste:0}),[50,10]);
 assert.throws(()=>pack('retaining-wall-blocks',{capPrice:3}));
 assert.deepEqual(pack('fence',{second:4}),[7,9]);
 assert.deepEqual(pack('chain-link-fence',{length:2}),[1,2]);
 assert.deepEqual(pack('chain-link-fence',{count:2}),[5,6,4]);
});
test('roof planes, exact full-length panel condition and label bundle coverage',()=>{
 assert.deepEqual(pack('roof-underlayment',{rise:0}),[4]);
 assert.throws(()=>pack('metal-roof',{stock:3.99}));
 assert.deepEqual(pack('shingles',{area:fromDisplay(2000,'area','imperial'),pack:fromDisplay(33,'area','imperial')}),[67]);
});
test('carpet cut yield and trim exclusions',()=>{
 assert.throws(()=>pack('carpet',{stock:5}));
 assert.deepEqual(pack('carpet',{count:3}),[3]);
 assert.throws(()=>pack('baseboard',{openings:18}));
 assert.throws(()=>pack('exterior-paint',{deduction:48}));
});
test('round raised bed volume, footing bags, distinct loose-order pricing',()=>{
 assert.deepEqual(pack('raised-bed-soil',{mode:1,diameter:1,depth:1,pack:.1}),[8]);
 assert.deepEqual(pack('concrete-footing',{count:1,waste:0}),[3]);
 const v=estimate('paver-base',{...defaultValues('paver-base'),basePrice:100,bedPrice:50},'USD');
 close(v.cost!,138);
 close(v.purchases[0].packs,1.2);close(v.purchases[1].packs,.36);
});
test('label-specific rates: minimum loose-fill bags, combined zone leveling and seed reserve',()=>{
 assert.deepEqual(pack('blown-in-insulation',{rate:19}),[20]);
 assert.deepEqual(pack('blown-in-insulation',{rate:21,waste:10}),[24]);
 assert.deepEqual(pack('self-leveling',{second:0,waste:0}),[5]);
 assert.deepEqual(pack('self-leveling',{waste:10}),[10]);
 assert.deepEqual(pack('grass-seed',{pack:12}),[1]);
});
test('deck stain and ceiling grid use selected faces and full cells',()=>{
 assert.deepEqual(pack('deck-stain',{faces:2,edges:0}),[3]);
 assert.deepEqual(pack('drop-ceiling',{length:fromDisplay(12,'length','imperial'),width:fromDisplay(15,'length','imperial'),face:fromDisplay(2,'length','imperial'),course:fromDisplay(2,'length','imperial')}),[7]);
});

test('area, cubic yard and board feet: independent geometry and US price conversion',()=>{
 assert.deepEqual(pack('square-footage',{mode:1,base:4,height:3,waste:0,pack:2}),[3]);
 assert.deepEqual(pack('square-footage',{mode:2,diameter:2,waste:0,pack:1}),[4]);
 assert.throws(()=>pack('square-footage',{deduction:12}));
 const c=estimate('cubic-yard',{...defaultValues('cubic-yard'),length:fromDisplay(12,'length','imperial'),width:fromDisplay(10,'length','imperial'),depth:fromDisplay(3,'tileLength','imperial')},'USD');
 close(toDisplay(c.purchases[0].packs,'bulkVolume','imperial'),30/27);
 const b=estimate('board-foot',{...defaultValues('board-foot'),length:fromDisplay(12,'length','imperial'),width:fromDisplay(6,'tileLength','imperial'),thickness:fromDisplay(2,'tileLength','imperial'),count:1,price:5/fromDisplay(1,'boardFoot','imperial')},'USD');
 close(toDisplay(b.purchases[0].packs,'boardFoot','imperial'),12);
 close(b.cost!,60);
});

test('additional V102 tools: independent geometry and purchase boundaries',()=>{
 assert.deepEqual(pack('linear-feet',{area:fromDisplay(100,'area','imperial'),face:fromDisplay(6,'tileLength','imperial'),stock:fromDisplay(10,'length','imperial')}),[20]);
 assert.deepEqual(pack('concrete-steps',{count:4,width:fromDisplay(3,'length','imperial'),tread:fromDisplay(12,'tileLength','imperial'),rise:fromDisplay(6,'tileLength','imperial'),pack:fromDisplay(.6,'yieldVolume','imperial')}),[25]);
 assert.deepEqual(pack('caulk',{mode:1}),[1]);
 assert.throws(()=>pack('french-drain',{diameter:.5}));
 assert.throws(()=>pack('rebar-quantity',{stock:1}));
 assert.deepEqual(pack('rebar-quantity',{count:30,stock:20,length:5}),[8]);
 const layers=pack('gravel-driveway',{waste:0,depth:.125,topDepth:.05}); close(layers[0],2400);close(layers[1],900);
});

test('V104 independent geometry and material purchase cases',()=>{
 assert.deepEqual(pack('siding',{area:60,deduction:10,waste:0}),[9]);
 assert.throws(()=>pack('siding',{deduction:60}));
 assert.throws(()=>pack('house-wrap',{overlap:1.5}));
 assert.throws(()=>pack('house-wrap',{stock:5}));
 assert.deepEqual(pack('board-and-batten',{width:3,face:.05,gap:.5}),[7]);
 assert.throws(()=>pack('board-and-batten',{width:.05}));
 assert.deepEqual(pack('soffit',{count:1}),[5]);
 assert.throws(()=>pack('soffit',{stock:.1}));
 assert.deepEqual(pack('downspout',{offset:0}),[6]);
 assert.throws(()=>pack('drip-edge',{stock:.1,overlap:.1}));
 assert.deepEqual(pack('tile-spacers',{rows:2,columns:2,waste:0,pack:1}),[1]);
 assert.deepEqual(pack('shelf-boards',{kerf:0}),[4]);
 assert.throws(()=>pack('shelf-boards',{stock:.1}));
 assert.deepEqual(pack('primer-and-paint',{count:2}),[2,3]);
 assert.throws(()=>pack('concrete-wall',{deduction:12}));
 assert.throws(()=>pack('fill-dirt',{start:0,end:0}));
 close(pack('fill-dirt',{start:0,end:.3})[0],1.8);
 assert.deepEqual(pack('compost-mix',{fraction:50}),[6,6]);
 assert.deepEqual(pack('garden-edging',{mode:1,diameter:2,opening:0,stock:1}),[7]);
 close(pack('pool-volume',{mode:1,diameter:2,depth:1})[0],Math.PI);
 assert.throws(()=>pack('tank-fill',{depth:2}));
 assert.throws(()=>pack('pond-liner',{stock:2}));
 assert.throws(()=>pack('plant-spacing',{margin:2}));
 assert.deepEqual(pack('plant-spacing',{length:1,width:1,margin:.5}),[1]);
 assert.throws(()=>pack('greenhouse-film',{face:5}));
 assert.throws(()=>pack('window-film',{face:.5}));
 assert.deepEqual(pack('window-film',{count:3}),[1]);
});
test('all active required fields reject missing, nonfinite and out-of-range values; optional price zero is valid',()=>{
 for(const slug of slugs){
  const v=defaultValues(slug);
  const fields=tools[slug].fields.flat() as import('../src/lib/tools.ts').Field[];
  for(const field of fields){
   if(!fieldActive(field,v))continue;
   for(const invalid of [NaN,Infinity,-Infinity,field.min-1,field.max+1])assert.throws(()=>estimate(slug,{...v,[field.id]:invalid},'EUR'),slug+': '+field.id);
   if(!field.optional)assert.throws(()=>estimate(slug,{...v,[field.id]:undefined},'EUR'),slug+': '+field.id);
   if(field.integer)assert.throws(()=>estimate(slug,{...v,[field.id]:field.min+.5},'EUR'));
  }
  const zeros=Object.fromEntries(materialModels[slug](v).purchases.map(p=>[p.priceField,0]));
  const a=estimate(slug,{...v,...zeros},'EUR');
  assert.equal(a.cost,0,slug);
 }
});
