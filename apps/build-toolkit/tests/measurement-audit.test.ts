import assert from 'node:assert/strict';
import test from 'node:test';
import { encodeCsv, shoppingCsv } from '../src/lib/csv.ts';
import { estimate } from '../src/lib/estimate.ts';
import { defaultValues } from '../src/lib/tools.ts';
import { fromDisplay, toDisplay } from '../src/lib/units.ts';

const imperial = (value: number, dimension: Parameters<typeof fromDisplay>[1]) => fromDisplay(value, dimension, 'imperial');

test('30 cubic feet of gravel at 10% extra makes 3,300 lb, 1.65 US short tons and 66 fifty-pound bags', () => {
  const metric = {
    ...defaultValues('gravel'), length: imperial(10, 'length'), width: imperial(12, 'length'),
    depth: imperial(3, 'tileLength'), count: 1, density: imperial(100, 'density'), waste: 10,
  };
  const loose = estimate('gravel', { ...metric, mode: 1, weightPrice: 80 / imperial(1, 'bulkMass') }, 'USD');
  assert.ok(Math.abs(toDisplay(loose.metrics[2].value, 'bulkMass', 'imperial') - 1.65) < 1e-12);
  assert.ok(Math.abs(toDisplay(loose.metrics[2].value, 'bulkMass', 'metric') - 1.496854821) < 1e-12);
  assert.equal(loose.cost, 132);
  assert.match(shoppingCsv(loose, 'imperial'), /Loose gravel,1\.65,weight,1,US short ton,80,132,USD/);
  const bagged = estimate('gravel', { ...metric, mode: 2, pack: imperial(50, 'bagMass'), price: 4 }, 'USD');
  assert.equal(bagged.purchases[0].packs, 66);
  assert.equal(bagged.cost, 264);
});

test('concrete uses the reported mixed bag yield across independent imperial measurements', () => {
  const values = {
    ...defaultValues('concrete'), length: imperial(12, 'length'), width: imperial(9, 'length'),
    depth: imperial(4, 'tileLength'), count: 1, yield: imperial(0.6, 'yieldVolume'), waste: 0, mode: 1, price: 8,
  };
  const result = estimate('concrete', values, 'USD');
  assert.ok(Math.abs(toDisplay(result.metrics[0].value, 'bulkVolume', 'imperial') - 4 / 3) < 1e-12);
  assert.equal(result.purchases[0].packs, 60);
  assert.equal(result.cost, 480);
});

test('deductions and joints change the paver and single-leaf brick count before pack rounding', () => {
  const pavers = estimate('pavers', { ...defaultValues('pavers'), deduction: 2, joint: 0.002, pack: 50, price: 15 }, 'EUR');
  assert.equal(pavers.metrics[0].value, 10);
  assert.equal(pavers.metrics[2].value, 534);
  assert.equal(pavers.purchases[0].packs, 11);
  const brick = estimate('brick', { ...defaultValues('brick'), deduction: 2, pack: 100, price: 20 }, 'EUR');
  assert.equal(brick.metrics[0].value, 8);
  assert.equal(brick.metrics[2].value, 522);
  assert.equal(brick.cost, 120);
});

test('wallpaper uses four drops at an exact pattern boundary and three just below it', () => {
  const values = {
    ...defaultValues('wallpaper'), mode: 1, length: 3, height: 2.4, trim: 0.1, rollWidth: 0.5,
    rollLength: 10, match: 1, repeat: 0.5,
  };
  const exact = estimate('wallpaper', values, 'EUR');
  const shorter = estimate('wallpaper', { ...values, rollLength: 9.9999 }, 'EUR');
  assert.deepEqual(exact.metrics.map(({ value }) => value), [6, 2.5, 4]);
  assert.equal(shorter.metrics[2].value, 3);
  assert.equal(exact.purchases[0].packs, 2);
});

test('CSV protects full-width formula prefixes without changing source text', () => {
  assert.equal(encodeCsv([['＝1+1', '＋2', '－3', '＠SUM(A1)', 12]]), "\uFEFF'＝1+1,'＋2,'－3,'＠SUM(A1),12\r\n");
  assert.equal(encodeCsv([['text;=1+1', 'text\t=2+2']]), '\uFEFF"text;=1+1","text\t=2+2"\r\n');
});
