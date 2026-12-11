import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addZone, createProject, duplicateZone, parseBackup, projectBackup, recordPurchasedQuantity, saveManualMaterial,
  savePurchaseEdit, setPurchased, storeEstimate,
} from '../src/lib/projects.ts';
import { filterShoppingCsv, groupShopping, shoppingLines, shoppingTotals } from '../src/lib/shopping.ts';
import { defaultValues } from '../src/lib/tools.ts';

const all = { zone: '*', pendingOnly: false };
const pending = { zone: '*', pendingOnly: true };

function renovation() {
  const project = createProject([], { name: 'Renovation', units: 'metric', currency: 'EUR', notes: '' });
  addZone(project, 'Kitchen');
  storeEstimate(project, {
    name: 'Kitchen floor', zoneId: project.zones[0].id, tool: 'flooring', units: 'metric', currency: 'EUR',
    values: { ...defaultValues('flooring'), length: 5, width: 4, deduction: 0, waste: 10, pack: 2.2, price: 25 },
  });
  return project;
}

test('preserves explicit amounts through estimates and backups, and computes the remainder at the estimated rate', () => {
  const project = renovation();
  const [original] = shoppingLines(project);
  assert.equal(original.quantity, 10);
  recordPurchasedQuantity(project, original, 4);
  const restored = parseBackup(projectBackup(project));
  const [current] = restored.estimates;
  assert.deepEqual(storeEstimate(restored, { ...current, values: { ...current.values, length: 6 } }, current.id), {});
  const [line] = shoppingLines(restored);
  assert.deepEqual([line.quantity, line.purchasedQuantity, line.pendingQuantity, line.bought], [12, 4, 8, false]);
  const groups = groupShopping([line], pending);
  assert.deepEqual([groups[0].quantity, groups[0].known], [8, 20000n]);
  assert.match(filterShoppingCsv(restored, groups), /Flooring,8,box,2\.2 m²,,Kitchen,Partial,200\.00,EUR,0,4,8,25/);
  storeEstimate(restored, { ...current, values: { ...current.values, length: 1 } }, current.id);
  const [smaller] = shoppingLines(restored);
  assert.deepEqual([smaller.purchasedQuantity, smaller.pendingQuantity, smaller.bought], [4, 0, true]);
  assert.equal(groupShopping([smaller], pending).length, 0);
});

test('rejects fractional packages, stale edits, and tampered package amounts', () => {
  const project = renovation();
  const [line] = shoppingLines(project);
  for (const amount of [1.5, 11, -1, Infinity]) assert.throws(() => recordPurchasedQuantity(project, line, amount));
  recordPurchasedQuantity(project, line, 4);
  assert.throws(() => recordPurchasedQuantity(project, line, 5), /changed in another tab/);
  project.purchaseEdits[0].purchasedQuantity = 2.5;
  assert.throws(() => parseBackup(projectBackup(project)), /invalid or unsupported/);
});

test('copies a room with fresh lines and merges only matching effective prices', () => {
  const project = renovation();
  const [original] = shoppingLines(project);
  savePurchaseEdit(project, { id: original.id, productCode: 'Vendor / Floor A', price: 25 });
  recordPurchasedQuantity(project, shoppingLines(project)[0], 4);
  saveManualMaterial(project, {
    name: 'Adhesive', zoneId: original.zoneId, quantity: 3, unit: 'kg', currency: 'EUR', price: 7,
  });
  const manual = shoppingLines(project)[1];
  recordPurchasedQuantity(project, manual, 1.5);
  const duplicate = duplicateZone(project, project.zones[0].id);
  assert.equal(duplicate.name, 'Kitchen copy');
  assert.notEqual(duplicate.id, original.zoneId);
  const lines = shoppingLines(parseBackup(projectBackup(project)));
  assert.deepEqual(lines.map(({ purchasedQuantity }) => purchasedQuantity), [4, 0, 1.5, 0]);
  assert.equal(new Set(lines.map(({ id }) => id)).size, 4);
  const [merged] = groupShopping(lines, all);
  assert.deepEqual([merged.quantity, merged.pendingQuantity], [20, 16]);
  savePurchaseEdit(project, { id: lines[1].id, productCode: 'Vendor / Floor A', price: 30 });
  assert.equal(groupShopping(shoppingLines(project), all).length, 4);
  setPurchased(project, [shoppingLines(project)[0]], false);
  assert.equal(shoppingLines(project)[0].purchasedQuantity, 0);
});


test('large project backup preserves 120 estimates, 100 manual materials and separate currency totals',()=>{
 const project=createProject([], {name:'Large synthetic project',units:'metric',currency:'EUR',notes:''});
 for(let i=0;i<40;i++){addZone(project,'Room '+(i+1));for(let j=0;j<3;j++)storeEstimate(project,{name:'Floor '+(j+1),zoneId:project.zones[i].id,tool:'flooring',units:'metric',currency:'EUR',values:{...defaultValues('flooring'),length:5,width:4,deduction:0,waste:10,pack:2.2,price:25}});}
 for(const line of shoppingLines(project))savePurchaseEdit(project,{id:line.id,productCode:'Floor-A',price:25});
 const floorLines=shoppingLines(project);for(let i=0;i<floorLines.length;i+=3)recordPurchasedQuantity(project,floorLines[i],4);
 for(let i=0;i<100;i++)saveManualMaterial(project,{name:'Supply '+(i+1),zoneId:null,quantity:3,unit:'roll',currency:'GBP',price:7});
 const restored=parseBackup(projectBackup(project));assert.equal(restored.zones.length,40);assert.equal(restored.estimates.length,120);assert.equal(restored.manualMaterials.length,100);
 const lines=shoppingLines(restored);assert.equal(new Set(lines.map(x=>x.id)).size,220);
 const groups=groupShopping(lines,pending);const floor=groups.find(g=>g.lines[0].kind==='estimated')!;assert.equal(floor.quantity,1040);assert.equal(floor.purchasedQuantity,160);assert.equal(floor.pendingQuantity,1040);
 assert.deepEqual([...shoppingTotals(groups)],[['EUR',{known:2600000n,missing:0}],['GBP',{known:210000n,missing:0}]]);
 assert.throws(()=>storeEstimate(restored,{...restored.estimates[0]}),/120 estimates/);
 assert.throws(()=>saveManualMaterial(restored,{name:'Extra',zoneId:null,quantity:1,unit:'roll',currency:'GBP',price:1}),/100 manual materials/);
});
