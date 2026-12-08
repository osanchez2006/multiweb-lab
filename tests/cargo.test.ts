import assert from 'node:assert/strict';
import test from 'node:test';
import { compareQuote, createPlan, isItem, isPlan, MAX_LINES, pallet, roundUp, samplePlan, shipment, volume, type Item, type PalletInput } from '../src/lib/cargo.ts';
import { readItemsCsv, readPlanJson, writeShipmentCsv } from '../src/lib/files.ts';

const carton: Item = { sku: 'A', length: 60, width: 40, height: 35, unit: 'cm', weight: 5, weightUnit: 'kg', quantity: 6 };
const deck: PalletInput = { length: 120, width: 120, deckHeight: 15, maxHeight: 155, unit: 'cm', payloadKg: null };
const scenarios: [string, Partial<Item>, [number, number, number]][] = [
  ['1 m cube', { length: 1, width: 1, height: 1, unit: 'm', quantity: 1 }, [1, 1, 5]],
  ['100 cm cube', { length: 100, width: 100, height: 100, quantity: 1 }, [1, 1, 5]],
  ['1 cubic foot', { length: 1, width: 1, height: 1, unit: 'ft', quantity: 2 }, [0.028316846592, 0.056633693184, 10]],
  ['12-inch cube in pounds', { length: 12, width: 12, height: 12, unit: 'in', weight: 10, weightUnit: 'lb', quantity: 1 }, [0.028316846592, 0.028316846592, 4.5359237]],
  ['6 metric cartons', {}, [0.084, 0.504, 30]],
  ['thin packaging', { length: 10, width: 10, height: 0.1, quantity: 3 }, [0.00001, 0.00003, 15]],
  ['143 inch parcels', { length: 10, width: 8, height: 4, unit: 'in', quantity: 143 }, [0.00524386048, 0.74987204864, 715]],
  ['mixed weights by carton', { weight: 1, weightUnit: 'lb', quantity: 6 }, [0.084, 0.504, 2.72155422]],
  ['exact upper dimensions', { length: 6000, width: 6000, height: 6000, quantity: 1 }, [216000, 216000, 5]],
  ['large order count', { quantity: 100000 }, [0.084, 8400, 500000]],
  ['empty weight allowed', { weight: 0, quantity: 1 }, [0.084, 0.084, 0]],
];

function close(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) <= Math.max(1, Math.abs(expected)) * 1e-10, `${actual} should equal ${expected}`);
}

for (const [label, overrides, [single, total, kg]] of scenarios) {
  test(`Volume and weight: ${label}`, () => {
    const result = volume({ ...carton, ...overrides });
    close(result.pieceM3, single);
    close(result.totalM3, total);
    close(result.totalKg, kg);
  });
}

for (const [label, invalid] of Object.entries({
  'missing length': { length: 0 }, 'non-finite width': { width: Infinity }, 'negative height': { height: -2 },
  'over limit': { height: 6000.00001 }, 'fractional carton': { quantity: 2.5 }, 'zero cartons': { quantity: 0 },
  'negative gross weight': { weight: -1 }, 'unknown measurement': { unit: 'toString' },
})) {
  test(`Rejects ${label}`, () => {
    assert.equal(isItem({ ...carton, ...invalid }), false);
    assert.throws(() => volume({ ...carton, ...invalid } as Item), RangeError);
  });
}

const plan = samplePlan();
const quote = createPlan().quotes[0];

test('Group sample items without rounding physical CBM', () => {
  const result = shipment(plan);
  assert.equal(result.cartons, 5);
  close(result.m3, 0.2736);
  assert.equal(result.kg, 31);
});

test('Matches exact 66.4 kg with per-carton chargeable billing', () => {
  close(compareQuote(plan.items, quote).chargeable, 66.4);
});

test('Shipment-level maximum differs from per-carton maximum', () => {
  close(compareQuote(plan.items, { ...quote, scope: 'shipment' }).chargeable, 54.72);
});

test('Per-carton 0.5 kg billing rounds before multiplication', () => {
  const result = compareQuote(plan.items, plan.quotes[0]);
  assert.equal(result.chargeable, 67);
  close(result.estimate ?? 0, 118.55);
});

test('Whole shipment rounds once after comparison', () => {
  assert.equal(compareQuote(plan.items, { ...quote, scope: 'shipment', step: 0.5 }).chargeable, 55);
});

test('Imperial DIM uses cubic inches and divisor 139', () => {
  const result = compareQuote([{ ...carton, length: 15, width: 10, height: 6, unit: 'in', weight: 5, weightUnit: 'lb', quantity: 1 }],
    { ...plan.quotes[1], rate: null });
  assert.equal(result.unit, 'lb');
  close(result.dimensional, 900 / 139);
  assert.equal(result.chargeable, 7);
  assert.equal(result.estimate, null);
});

test('Rounding billable sides leaves physical volume untouched', () => {
  const item: Item = { ...carton, length: 10.1, width: 10.1, height: 10.1, weight: 0, quantity: 1 };
  close(compareQuote([item], { ...quote, roundSides: true }).dimensional, 1331 / 5000);
  close(volume(item).totalM3, 0.001030301);
});

test('Changing the divisor changes only the estimate', () => {
  close(compareQuote([carton], { ...quote, divisor: 6000 }).dimensional, 84);
  close(volume(carton).totalM3, 0.504);
});

test('Invalid divisor and increment fail even with legal items', () => {
  assert.throws(() => compareQuote([carton], { ...quote, divisor: 0 }), RangeError);
  assert.throws(() => compareQuote([carton], { ...quote, step: 0.0002 }), RangeError);
});

test('Exact decimals stay at the billing step and a near boundary rounds up', () => {
  close(roundUp(0.3, 0.1), 0.3);
  close(roundUp(0.30000001, 0.1), 0.4);
  close(roundUp(1.33, 0), 1.33);
});

test('Zero rate represents a base-only tariff', () => {
  assert.equal(compareQuote([carton], { ...quote, rate: 0, baseFee: 4 }).estimate, 4);
  assert.equal(compareQuote([], { ...quote, rate: 0, baseFee: 4 }).estimate, null);
});

test('Pallet: six boxes by four layers', () => {
  const result = pallet({ ...carton, quantity: 49 }, deck);
  assert.deepEqual([result.perLayer, result.layers, result.capacity, result.pallets], [6, 4, 24, 3]);
  close(result.occupancy, 1);
});

test('Pallet: uniform 90-degree orientation wins', () => {
  const result = pallet({ ...carton, length: 80, width: 30 }, { ...deck, width: 80 });
  assert.equal(result.useRotated, true);
  assert.equal(result.perLayer, 4);
});

test('Pallet: weight limits capacity without changing layer geometry', () => {
  const result = pallet(carton, { ...deck, payloadKg: 13 });
  assert.equal(result.perLayer, 6);
  assert.equal(result.capacity, 2);
  assert.equal(result.pallets, 3);
});

test('Pallet: no fit when carton is too long or available height too short', () => {
  assert.equal(pallet({ ...carton, length: 150 }, deck).pallets, null);
  assert.equal(pallet(carton, { ...deck, maxHeight: 30 }).pallets, null);
});

test('Pallet: unloaded height, payload, and unknown mass rejected', () => {
  assert.throws(() => pallet(carton, { ...deck, maxHeight: 15 }), RangeError);
  assert.throws(() => pallet(carton, { ...deck, payloadKg: -1 }), RangeError);
  assert.throws(() => pallet({ ...carton, weight: 0 }, { ...deck, payloadKg: 30 }), RangeError);
});

test('Pallet: imperial lengths and exact fractional fits', () => {
  const result = pallet({ ...carton, length: 0.1, width: 0.1, height: 0.1, unit: 'ft' },
    { ...deck, length: 0.3, width: 0.3, deckHeight: 0, maxHeight: 0.3, unit: 'ft' });
  assert.equal(result.capacity, 27);
});

test('Full shipment limit handles ten million cartons from 100 lines', () => {
  const items = Array.from({ length: MAX_LINES }, () => ({ ...carton, quantity: 100000 }));
  const large = { ...createPlan(), items };
  assert.equal(shipment(large).cartons, 10000000);
  assert.equal(isPlan({ ...large, items: [...large.items, carton] }), false);
});

test('CSV round trip with punctuation and quoted spreadsheet formulas', () => {
  const items = [{ ...carton, sku: '=SUM(4,5)' }, { ...carton, sku: `" fragile, XL "` }, { ...carton, sku: `'test` }, { ...carton, sku: ' @test' }, { ...carton, sku: '＝1+1' }];
  const csv = writeShipmentCsv({ ...plan, items });
  assert.match(csv, /"'=SUM\(4,5\)"/u);
  assert.match(csv, /"' @test"/u);
  assert.match(csv, /"'＝1\+1"/u);
  assert.deepEqual(readItemsCsv(csv), items);
});

test('CSV import accepts standard headings, byte-order marker and scientific notation', () => {
  const csv = '\uFEFFsku,length,width,height,length_unit,weight,weight_unit,quantity\r\nA,6e1,40,35,cm,5,kg,6\r\n';
  assert.deepEqual(readItemsCsv(csv), [carton]);
});

test('CSV import rejects malformed rows, quote syntax and unsupported fields', () => {
  const header = 'sku,length,width,height,length_unit,weight,weight_unit,quantity\n';
  for (const body of ['A,60,40,35,cm,,kg,6', 'A,60,40,35,cm,5,kg,6,extra', '"A"extra,60,40,35,cm,5,kg,6', 'A,60,40,35,mm,5,kg,6']) {
    assert.throws(() => readItemsCsv(header + body), RangeError);
  }
});

test('JSON round trip validates versions and removes unknown fields', () => {
  assert.deepEqual(readPlanJson(JSON.stringify(plan)), plan);
  assert.throws(() => readPlanJson(JSON.stringify({ ...plan, version: 2 })), RangeError);
  const items = [{ ...carton, 'unexpected[field]': '<img>' }];
  assert.deepEqual(readPlanJson(JSON.stringify({ ...plan, items })).items, [carton]);
  assert.throws(() => readPlanJson('[broken'), RangeError);
});

test('Import byte-length guard checks text even without a file object', () => {
  const giant = 'x'.repeat(256 * 1024 + 1);
  assert.throws(() => readPlanJson(giant), RangeError);
  assert.throws(() => readItemsCsv(giant), RangeError);
});


test('direct import limits count UTF-8 bytes rather than only UTF-16 code units', () => {
  const padding = '界'.repeat(100000);
  assert.ok(padding.length < 256 * 1024);
  assert.ok(new TextEncoder().encode(padding).byteLength > 256 * 1024);
  assert.throws(() => readItemsCsv('sku,length,width,height,length_unit,weight,weight_unit,quantity\n'+padding+',60,40,35,cm,5,kg,6'), /CSV exceeds 256 KB/);
  assert.throws(() => readPlanJson(JSON.stringify({...plan, ignored:padding})), /JSON exceeds 256 KB/);
});
