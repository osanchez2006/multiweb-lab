import assert from 'node:assert/strict';
import test from 'node:test';
import { addZone, createProject, parseBackup, projectBackup, saveManualMaterial, savePurchaseEdit, setPurchased, storeEstimate } from '../src/lib/projects.ts';
import { filterShoppingCsv, formatMinor, groupShopping, shoppingLines, shoppingTotals } from '../src/lib/shopping.ts';
import { defaultValues } from '../src/lib/tools.ts';

const all = { zone: '*', pendingOnly: false };

function renovation() {
  const project = createProject([], { name: 'Renovation', units: 'metric', currency: 'EUR', notes: '' });
  addZone(project, 'Kitchen');
  addZone(project, 'Bathroom');
  const paint = { tool: 'paint', units: 'metric', currency: 'EUR', values: { ...defaultValues('paint'), price: 20 } } as const;
  for (const zone of project.zones) storeEstimate(project, { ...paint, name: zone.name, zoneId: zone.id });
  return project;
}

test('only identical references, compatible packs and the same currency consolidate', () => {
  const project = renovation();
  assert.equal(groupShopping(shoppingLines(project), all).length, 2);
  for (const line of shoppingLines(project)) savePurchaseEdit(project, { id: line.id, productCode: 'Vendor / C-5', price: null });
  const [whole] = groupShopping(shoppingLines(project), all);
  assert.equal(whole.quantity, 4);
  assert.equal(whole.known, 8000n);
  assert.equal(groupShopping(shoppingLines(project), { ...all, zone: project.zones[1].id })[0].quantity, 2);
  const saved = project.estimates[1];
  storeEstimate(project, { ...saved, values: { ...saved.values, pack: 2.5 } }, saved.id);
  const updated = shoppingLines(project)[1];
  savePurchaseEdit(project, { id: updated.id, productCode: 'Vendor / C-5', price: 10 });
  assert.equal(groupShopping(shoppingLines(project), all).length, 2);
  storeEstimate(project, { ...saved, currency: 'USD' }, saved.id);
  assert.equal(groupShopping(shoppingLines(project), all).length, 2);
});

test('keeps prices and purchased state by line, exports safe CSV and separates currencies', () => {
  const project = renovation();
  const [paint] = shoppingLines(project);
  savePurchaseEdit(project, { id: paint.id, productCode: '=vendor', price: 25 });
  setPurchased(project, [shoppingLines(project)[0]], true);
  saveManualMaterial(project, { name: '=2+2', zoneId: null, quantity: 3, unit: 'rolls', currency: 'GBP', price: 7 });
  saveManualMaterial(project, { name: 'Sandpaper', zoneId: null, quantity: 1, unit: 'pack', currency: 'GBP', price: null });
  const restored = parseBackup(projectBackup(project));
  const pending = groupShopping(shoppingLines(restored), { ...all, pendingOnly: true });
  assert.equal(pending.length, 3);
  assert.deepEqual([...shoppingTotals(pending)], [['EUR', { known: 4000n, missing: 0 }], ['GBP', { known: 2100n, missing: 1 }]]);
  const csv = filterShoppingCsv(restored, groupShopping(shoppingLines(restored), all));
  assert.match(csv, /'\=2\+2,3,rolls/);
  assert.match(csv, /'\=vendor/);
  assert.match(csv, /Known subtotal,,,,,,,21\.00,GBP,1/);
  assert.equal(formatMinor(12_345_678_901_234_567n, 'EUR'), 'EUR\u00a0123,456,789,012,345.67');
});

test('opens older backups with empty shopping state and validates manual prices and text limits', () => {
  const project = renovation();
  const { manualMaterials: _manual, purchaseEdits: _edits, ...original } = project;
  const parsed = parseBackup(JSON.stringify({ version: 1, project: original }));
  assert.deepEqual(parsed.manualMaterials, []);
  assert.deepEqual(parsed.purchaseEdits, []);
  assert.throws(() => saveManualMaterial(project, { name: 'Fasteners', zoneId: null, quantity: 1, unit: 'box', currency: 'GBP', price: -1 }));
});
