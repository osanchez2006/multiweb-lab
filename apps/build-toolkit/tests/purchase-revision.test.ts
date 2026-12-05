import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertCurrentMaterial, createProject, parseBackup, projectBackup, saveManualMaterial, savePurchaseEdit, setPurchased, storeEstimate,
} from '../src/lib/projects.ts';
import { filterShoppingCsv, groupShopping, shoppingLines } from '../src/lib/shopping.ts';
import { defaultValues } from '../src/lib/tools.ts';

function floorProject() {
  const project = createProject([], { name: 'Floor project', units: 'metric', currency: 'EUR', notes: '' });
  storeEstimate(project, {
    name: 'Floor', zoneId: null, tool: 'flooring', currency: 'EUR', units: 'metric', values: { ...defaultValues('flooring'), price: 25 },
  });
  return project;
}

test('a change in quantity invalidates a purchase mark but keeps the compatible quote', () => {
  const project = floorProject();
  const [unmarked] = shoppingLines(project);
  savePurchaseEdit(project, { id: unmarked.id, price: 27, productCode: 'Vendor / Floor A' });
  setPurchased(project, shoppingLines(project), true);
  const [marked] = shoppingLines(project);
  assert.equal(marked.bought, true);
  assert.equal(marked.quantity, 10);
  const saved = project.estimates[0];
  assert.deepEqual(storeEstimate(project, { ...saved, values: { ...saved.values, length: 6 } }, saved.id),
    { purchaseReview: true });
  const [updated] = shoppingLines(parseBackup(projectBackup(project)));
  assert.equal(updated.quantity, 12);
  assert.equal(updated.bought, false);
  assert.equal(updated.reviewPurchase, true);
  assert.equal(updated.price, 27);
  assert.equal(updated.cost, 32_400n);
  assert.throws(() => setPurchased(project, [marked], true), /changed in another tab/);
  assert.throws(() => assertCurrentMaterial(project, marked), /changed in another tab/);
  const csv = filterShoppingCsv(project, groupShopping([updated], { zone: '*', pendingOnly: true }));
  assert.match(csv, /No — review purchase,324\.00,EUR,0/);
  setPurchased(project, shoppingLines(project), true);
  assert.equal(shoppingLines(project)[0].bought, true);
  assert.equal(shoppingLines(project)[0].reviewPurchase, false);
});

test('currency keeps the physical purchase mark but clears a quote; an incompatible pack clears the reference', () => {
  const project = floorProject();
  const { id } = shoppingLines(project)[0];
  savePurchaseEdit(project, { id, price: 27, productCode: 'Vendor / Floor A' });
  setPurchased(project, shoppingLines(project), true);
  const saved = project.estimates[0];
  const currencyChange = storeEstimate(project, { ...saved, currency: 'USD', values: { ...saved.values, price: undefined } }, saved.id);
  assert.deepEqual(currencyChange, { quoteCleared: true });
  const [requoted] = shoppingLines(project);
  assert.equal(requoted.id, id);
  assert.equal(requoted.bought, true);
  assert.equal(requoted.price, undefined);
  assert.equal(requoted.currency, 'USD');
  savePurchaseEdit(project, { id, productCode: 'Vendor / Floor A', price: 21 });
  const current = project.estimates[0];
  const packChange = storeEstimate(project, { ...current, values: { ...current.values, pack: 4.4 } }, current.id);
  assert.deepEqual(packChange, { purchaseReview: true, referenceCleared: true, quoteCleared: true });
  const [replacement] = shoppingLines(project);
  assert.notEqual(replacement.id, id);
  assert.equal(replacement.bought, false);
  assert.equal(replacement.price, undefined);
  assert.equal(project.purchaseEdits.length, 0);
});

test('a changed product reference resets buying and takes a price only when submitted explicitly', () => {
  const project = floorProject();
  const { id } = shoppingLines(project)[0];
  savePurchaseEdit(project, { id, productCode: 'Vendor / Floor A', price: 23 });
  setPurchased(project, shoppingLines(project), true);
  const result = savePurchaseEdit(project, { id, productCode: 'Vendor / Floor B' });
  assert.deepEqual(result, { purchaseReview: true, quoteCleared: true });
  const [replacement] = shoppingLines(project);
  assert.equal(replacement.bought, false);
  assert.equal(replacement.price, 25);
  assert.equal(project.purchaseEdits[0].price, null);
  savePurchaseEdit(project, { id, productCode: 'Vendor / Floor C', price: 23 });
  savePurchaseEdit(project, { id, productCode: 'Vendor / Floor C' });
  assert.equal(shoppingLines(project)[0].price, 23);
});

test('a V3 purchase mark without a checked quantity remains recoverable and needs confirmation', () => {
  const project = floorProject();
  const { id } = shoppingLines(project)[0];
  project.purchaseEdits.push({ id, productCode: 'Original SKU', price: 23, bought: true });
  const restored = parseBackup(projectBackup(project));
  assert.equal(restored.purchaseEdits[0].bought, true);
  const [line] = shoppingLines(restored);
  assert.equal(line.bought, false);
  assert.equal(line.reviewPurchase, true);
  assert.equal(line.price, 23);
  setPurchased(restored, [line], true);
  assert.equal(shoppingLines(restored)[0].bought, true);
  assert.equal(restored.purchaseEdits[0].checkedQuantity, 10);
});

test('manual purchase marks and quotes follow the same quantity and currency rules', () => {
  const project = floorProject();
  const material = { name: 'Primer', zoneId: null, quantity: 2, unit: 'can', currency: 'EUR' } as const;
  saveManualMaterial(project, { ...material, price: 15 });
  const line = shoppingLines(project).find(({ kind }) => kind === 'manual')!;
  setPurchased(project, [line], true);
  assert.deepEqual(saveManualMaterial(project, { ...material, quantity: 3 }, line.id),
    { purchaseReview: true, quoteCleared: false });
  assert.equal(project.manualMaterials[0].price, 15);
  assert.deepEqual(saveManualMaterial(project, { ...material, quantity: 3, currency: 'CAD' }, line.id),
    { purchaseReview: false, quoteCleared: true });
  assert.equal(project.manualMaterials[0].price, null);
});
