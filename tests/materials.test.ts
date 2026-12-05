import assert from 'node:assert/strict';
import test from 'node:test';
import { encodeCsv, shoppingCsv } from '../src/lib/csv.ts';
import { estimate } from '../src/lib/estimate.ts';
import { defaultValues } from '../src/lib/tools.ts';
import { fromDisplay, toDisplay } from '../src/lib/units.ts';

function close(actual: number, expected: number, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≈ ${expected}`);
}

test('concrete prices selected buying mode and uses the stated mixed yield', () => {
  const values = defaultValues('concrete');
  const loose = estimate('concrete', { ...values, volumePrice: 120, yield: 0.015 }, 'EUR');
  close(loose.metrics[0].value, 1.2);
  close(loose.metrics[1].value, 1.32);
  assert.equal(loose.metrics[2].value, 88);
  assert.equal(loose.cost, 158.4);
  assert.equal(loose.purchases[0].quantityDimension, 'bulkVolume');
  const bags = estimate('concrete', { ...values, mode: 1, yield: 0.015, price: 4.5, volumePrice: 999 }, 'EUR');
  assert.equal(bags.purchases[0].packs, 88);
  assert.equal(bags.cost, 396);
  assert.throws(() => estimate('concrete', { ...values, mode: 1 }, 'EUR'), { field: 'yield' });
});

test('a bulk price converts by its basis with stable cost and readable CSV', () => {
  const price = 120 / fromDisplay(1, 'bulkVolume', 'imperial');
  const values = { ...defaultValues('concrete'), length: 0.9144, width: 0.9144, depth: 0.9144, waste: 0, volumePrice: price };
  const result = estimate('concrete', values, 'USD');
  assert.equal(result.cost, 120);
  assert.match(shoppingCsv(result, 'imperial'), /Ready-mix concrete,1,volume,1,yd³,120,120,USD/);
});

test('pavers use a joint-inclusive module and optionally buy loose pieces', () => {
  const values = { ...defaultValues('pavers'), joint: 0.002, price: 25 };
  const result = estimate('pavers', { ...values, pack: 50 }, 'GBP');
  assert.equal(result.metrics[2].value, 641);
  assert.equal(result.purchases[0].packs, 13);
  assert.equal(result.cost, 325);
  const loose = estimate('pavers', { ...values, joint: undefined, price: undefined }, 'GBP');
  assert.equal(loose.purchases[0].packs, 660);
  assert.equal(loose.purchases[0].packUnit, 'paver');
  assert.equal(loose.cost, undefined);
});

test('brick uses the wall face and applies waste before rounding whole packs', () => {
  const values = { ...defaultValues('brick'), pack: 100, price: 1000 };
  const result = estimate('brick', values, 'JPY');
  assert.deepEqual(result.metrics.map((metric) => metric.value), [10, 593, 652]);
  assert.equal(result.purchases[0].packs, 7);
  assert.equal(result.cost, 7000);
  assert.throws(() => estimate('brick', { ...values, deduction: 10 }, 'JPY'), { field: 'deduction' });
});

test('gravel needs density only for a weight estimate and supports bags and short tons', () => {
  const values = defaultValues('gravel');
  assert.equal(estimate('gravel', values, 'USD').metrics.length, 2);
  const result = estimate('gravel', { ...values, mode: 2, density: 1600, pack: 20, price: 3 }, 'USD');
  close(result.metrics[2].value, 1056);
  assert.equal(result.purchases[0].packs, 53);
  assert.equal(result.cost, 159);
  assert.throws(() => estimate('gravel', { ...values, mode: 1 }, 'USD'), { field: 'density' });
  assert.throws(() => estimate('gravel', { ...values, mode: 2, density: 1600 }, 'USD'), { field: 'pack' });
  close(fromDisplay(1, 'bulkMass', 'imperial'), 907.18474);
  close(toDisplay(1000, 'bulkMass', 'metric'), 1);
  close(fromDisplay(62.4279605761, 'density', 'imperial'), 1000, 1e-8);
});

test('wallpaper calculates each wall in drops and supports free and straight matches', () => {
  const values = defaultValues('wallpaper');
  const room = estimate('wallpaper', values, 'EUR');
  assert.deepEqual(room.metrics.map((metric) => metric.value), [28, 2.6, 3]);
  assert.equal(room.purchases[0].packs, 10);
  const wall = estimate('wallpaper', { ...values, mode: 1, match: 1, repeat: 0.8, price: 12 }, 'EUR');
  assert.deepEqual(wall.metrics.map((metric) => metric.value), [8, 3.2, 3]);
  assert.equal(wall.cost, 36);
  assert.throws(() => estimate('wallpaper', { ...values, match: 1 }, 'EUR'), { field: 'repeat' });
  assert.throws(() => estimate('wallpaper', { ...values, rollLength: 2.59 }, 'EUR'), { field: 'rollLength' });
});

test('extreme order costs, non-finite, invalid and missing inputs report the affected field', () => {
  const concrete = defaultValues('concrete');
  assert.throws(() => estimate('concrete', { ...concrete, depth: -1 }, 'EUR'), { field: 'depth' });
  assert.throws(() => estimate('concrete', { ...concrete, mode: 4 }, 'EUR'), { field: 'mode' });
  assert.throws(() => estimate('concrete', { ...concrete, count: undefined }, 'EUR'), { field: 'count' });
  assert.throws(() => estimate('concrete', { ...concrete, depth: Infinity }, 'EUR'), { field: 'depth' });
  const extreme = { ...concrete, length: 1000, width: 1000, depth: 10, count: 1000 };
  assert.equal(estimate('concrete', extreme, 'EUR').metrics[0].value, 10_000_000_000);
  assert.throws(() => estimate('concrete', { ...extreme, volumePrice: 1_000_000 }, 'EUR'), { field: 'volumePrice' });
});

test('CSV blocks spreadsheet expressions and preserves quoted strings and numeric cells', () => {
  assert.equal(encodeCsv([[' =2+2', -2, '@SUM(1,2)', 'quote "inside"']]),
    '\uFEFF\' =2+2,-2,"\'@SUM(1,2)","quote ""inside"""\r\n');
});
