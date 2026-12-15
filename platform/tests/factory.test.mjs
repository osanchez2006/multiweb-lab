import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { validateBacklog, csvRows, parsePageCsv, plan } from '../factory/planner.mjs';
const b=JSON.parse(readFileSync(new URL('./fixtures/build-backlog-v100.json',import.meta.url),'utf8'));
const meta={source:'google',from:'2026-12-10',to:'2026-12-12',market:'all',dimension:'page'};
const copy=()=>structuredClone(b);
test('factory backlog preserves 25 canonical URLs and all deployed items are excluded',()=>{
 assert.equal(validateBacklog(b).existingPaths.length,25);
 const rows=plan(b);assert.equal(rows.length,11);assert.ok(rows.every(x=>x.observedParent===null));assert.ok(!rows.some(x=>x.id==='flooring-cost'));
});
test('factory no fabricated traffic from property totals or missing row',()=>{
 const rows=plan(b,{...meta,rows:[]});assert.ok(rows.every(x=>x.observedParent===null));
 assert.throws(()=>parsePageCsv('Date,Clicks,Impressions\n2026-12-10,0,0',b,meta),/columns required/);
});
test('factory explicit zero is different from absence; locale headers and BOM work',()=>{
 const report=parsePageCsv('\uFEFF"Páginas principales",Clics,Impresiones\r\nhttps://buildprepkit.com/calculators/brick/,0,0\r\n',b,meta);
 assert.deepEqual(report.rows,[{path:'/calculators/brick/',clicks:0,impressions:0}]);
 assert.equal(plan(b,report).find(x=>x.id==='mortar').observedParent.impressions,0);
 assert.equal(plan(b,report).find(x=>x.id==='mulch').observedParent,null);
});
test('factory measured parent signal raises score but never changes release gate',()=>{
 const base=plan(b).find(x=>x.id==='mulch');
 const report=parsePageCsv('Page,Clicks,Impressions\nhttps://buildprepkit.com/calculators/gravel/,4,1000',b,meta);
 const next=plan(b,report).find(x=>x.id==='mulch');
 assert.equal(next.score,base.score+3);assert.equal(next.action,base.action);
});
test('factory rejects duplicate or malformed data and mismatched date dimensions',()=>{
 const header='Page,Clicks,Impressions\n';
 for(const bad of ['/,2,1','/,NaN,20','/,1,2\n/,1,2','/,1,2,extra','"/,1,2'])assert.throws(()=>parsePageCsv(header+bad,b,meta));
 assert.throws(()=>parsePageCsv(header+'/,1,2',b,{...meta,from:'2026-02-31'}));
 assert.throws(()=>parsePageCsv(header+'/,1,2',b,{...meta,dimension:'query'}));
});
test('factory excludes noncanonical, technical, project, query-tagged rows',()=>{
 const report=parsePageCsv('Page,Clicks,Impressions\nhttps://other.example/,1,2\n/projects/,1,2\n/?x=1,1,2\n/,0,0',b,meta);
 assert.equal(report.ignored,3);assert.equal(report.rows.length,1);
});
test('factory prevents route/intent duplicates and invented buckets',()=>{
 let x=copy();x.candidates[0].path='/calculators/gravel/';assert.throws(()=>validateBacklog(x),/route/);
 x=copy();x.candidates[1].intent=x.candidates[0].intent;assert.throws(()=>validateBacklog(x),/Duplicate intent/);
 x=copy();x.candidates[0].bucket=50000;assert.throws(()=>validateBacklog(x),/provenance/);
});
test('factory candidate cannot skip sources, validated cannot skip CI',()=>{
 let x=copy();x.candidates[0].sources=[];assert.throws(()=>validateBacklog(x),/source/);
 x=copy();x.candidates[0].status='validated';delete x.candidates[0].validation;assert.throws(()=>validateBacklog(x),/CI/);
 x.candidates[0].validation='https://github.com/example/repo/actions/runs/123';assert.equal(plan(x).find(y=>y.id==='mulch').action,'RELEASE_REVIEW');
});
test('factory CSV supports commas and escaped quotation, rejects invalid quote',()=>{
 assert.deepEqual(csvRows('a,b\r\n"x,y","a""b"'),[['a','b'],['x,y','a"b']]);assert.throws(()=>csvRows('"a"x,b'));
});

test('historical V102 manifest accepts all 67 live-reported paths, not candidate V104 routes',()=>{const current=JSON.parse(readFileSync(new URL('./fixtures/build-backlog-v102.json',import.meta.url),'utf8'));assert.equal(validateBacklog(current).existingPaths.length,67);assert.ok(current.existingPaths.includes('/calculators/sand/'));assert.ok(!current.existingPaths.includes('/calculators/pool-volume/'));assert.equal(plan(current).length,2);const report=parsePageCsv('Page,Clicks,Impressions\n/calculators/sand/,0,2\n/calculators/pool-volume/,0,5',current,meta);assert.equal(report.rows.length,1);assert.equal(report.ignored,1);});

test('current V104 manifest accepts all 118 live-reported routes and excludes projects and unknown URLs',()=>{const current=JSON.parse(readFileSync(new URL('../factory/build-backlog.json',import.meta.url),'utf8'));assert.equal(validateBacklog(current).existingPaths.length,118);assert.ok(current.existingPaths.includes('/widgets/'));assert.equal(current.existingPaths.filter(x=>x.startsWith('/calculators/')).length,100);const report=parsePageCsv('Page,Clicks,Impressions\n/calculators/sand/,0,2\n/calculators/pool-volume/,0,5\n/widgets/,0,1\n/projects/,0,1\n/calculators/unknown/,0,3',current,meta);assert.equal(report.rows.length,3);assert.equal(report.ignored,2);});
