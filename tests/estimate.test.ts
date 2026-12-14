import assert from 'node:assert/strict';
import test from 'node:test';
import { shoppingCsv } from '../src/lib/csv.ts';
import { estimate, InputError, metricText } from '../src/lib/estimate.ts';
import { defaultValues } from '../src/lib/tools.ts';
import { fromDisplay, toDisplay } from '../src/lib/units.ts';

function close(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-10, `Expected ${actual} to be close to ${expected}`);
}

test('paint deducts openings, applies coats and waste, then buys full cans', () => {
  const result = estimate('paint', { ...defaultValues('paint'), price: 28 }, 'EUR');
  close(result.metrics[0].value, 42);
  close(result.metrics[1].value, 9.24);
  close(result.metrics[2].value, 10);
  assert.equal(result.purchases[0].packs, 2);
  assert.equal(result.cost, 56);
});

test('flooring stays at an exact box threshold and rounds above it', () => {
  const values = defaultValues('flooring');
  assert.equal(estimate('flooring', values, 'EUR').purchases[0].packs, 10);
  assert.equal(estimate('flooring', { ...values, length: 5.00001 }, 'EUR').purchases[0].packs, 11);
});

test('floor deductions and separate underlay use the same adjusted area', () => {
  const values = { ...defaultValues('flooring'), deduction: 2, price: 25, underlayPack: 12, underlayPrice: 14.5 };
  const result = estimate('flooring', values, 'EUR');
  close(result.metrics[1].value, 19.8);
  assert.deepEqual(result.purchases.map(({ packs, cost }) => [packs, cost]), [[9, 225], [2, 29]]);
  assert.equal(result.cost, 254);
});

test('a partial shopping list keeps individual prices but leaves the total blank', () => {
  const result = estimate('flooring', { ...defaultValues('flooring'), price: 25, underlayPack: 10 }, 'EUR');
  assert.equal(result.purchases[0].cost, 250);
  assert.equal(result.purchases[1].cost, undefined);
  assert.equal(result.cost, undefined);
  assert.match(shoppingCsv(result, 'metric'), /Total,,,,,,,EUR\r\n$/);
});

test('tile rounds the tile count and the order size separately', () => {
  const result = estimate('tile', { ...defaultValues('tile'), price: 11.5 }, 'EUR');
  close(result.metrics[1].value, 13.2);
  assert.equal(result.metrics[2].value, 147);
  assert.equal(result.purchases[0].packs * result.purchases[0].packageSize.value, 152);
  assert.equal(result.cost, 218.5);
});

test('US imperial area, volume, coverage and tile lengths use compatible factors', () => {
  close(fromDisplay(1, 'length', 'imperial'), 0.3048);
  close(fromDisplay(1, 'area', 'imperial'), 0.09290304);
  close(fromDisplay(1, 'tileLength', 'imperial'), 0.0254);
  close(fromDisplay(1, 'volume', 'imperial'), 3.785411784);
  close(fromDisplay(1, 'coverage', 'imperial') * fromDisplay(1, 'volume', 'imperial'), 0.09290304);
  const values = {
    length: fromDisplay(12, 'length', 'imperial'),
    width: fromDisplay(10, 'length', 'imperial'),
    height: fromDisplay(8, 'length', 'imperial'),
    deduction: fromDisplay(32, 'area', 'imperial'),
    coats: 2,
    coverage: fromDisplay(350, 'coverage', 'imperial'),
    pack: fromDisplay(1, 'volume', 'imperial'),
    waste: 10,
    price: 40,
  };
  const result = estimate('paint', values, 'USD');
  close(toDisplay(result.metrics[0].value, 'area', 'imperial'), 320);
  assert.equal(result.purchases[0].packs, 3);
  assert.equal(metricText(result.metrics[2], 'imperial'), '3 US gal');
  assert.equal(result.cost, 120);
});

test('rejects invalid numbers, inconsistent fields and impossible areas', () => {
  const flooring = defaultValues('flooring');
  assert.throws(() => estimate('flooring', { ...flooring, deduction: 20 }, 'EUR'), { name: 'Error', field: 'deduction' });
  assert.throws(() => estimate('flooring', { ...flooring, underlayPrice: 100 }, 'EUR'), { field: 'underlayPack' });
  assert.throws(() => estimate('flooring', { ...flooring, length: 0 }, 'EUR'), { field: 'length' });
  assert.throws(() => estimate('flooring', { ...flooring, length: Infinity }, 'EUR'), InputError);
  assert.throws(() => estimate('flooring', { ...flooring, waste: Number.NaN }, 'EUR'), { field: 'waste' });
  assert.throws(() => estimate('tile', { ...defaultValues('tile'), perBox: 1.5 }, 'EUR'), { field: 'perBox' });
});

test('rounds each line to the currency precision, including a zero price', () => {
  assert.equal(estimate('paint', { ...defaultValues('paint'), price: 0 }, 'USD').cost, 0);
  assert.equal(estimate('paint', { ...defaultValues('paint'), price: 0.5025 }, 'USD').cost, 1.01);
  assert.equal(estimate('tile', { ...defaultValues('tile'), price: 9.2 }, 'JPY').cost, 175);
});

test('even a small positive requirement buys a full package', () => {
  const result = estimate('flooring', { ...defaultValues('flooring'), length: 0.01, width: 0.01, pack: 1000, waste: 0 }, 'EUR');
  assert.equal(result.purchases[0].packs, 1);
});

test('CSV uses UTF-8 BOM, CRLF, decimal dots, the active units and numeric prices', () => {
  const csv = shoppingCsv(estimate('paint', { ...defaultValues('paint'), price: 29.99 }, 'EUR'), 'imperial');
  assert.equal(csv.charCodeAt(0), 0xFEFF);
  assert.deepEqual(csv.slice(1).split('\r\n'), [
    'Item,Packages,Package type,Quantity per package,Quantity unit,Price per package,Estimated cost,Currency',
    'Paint,2,can,1.32086026179,US gal,29.99,59.98,EUR',
    'Total,,,,,,59.98,EUR',
    '',
  ]);
});

test('mulch: exact metric bag threshold and costs, per-bed deductions', () => {
  const v = {...defaultValues('mulch'),mode:1,price:6};
  assert.equal(estimate('mulch',v,'EUR').purchases[0].packs,18);
  assert.equal(estimate('mulch',v,'EUR').cost,108);
  assert.equal(estimate('mulch',{...v,count:2,deduction:2},'EUR').purchases[0].packs,30);
  assert.equal(estimate('mulch',{...v,length:4.0001},'EUR').purchases[0].packs,19);
  assert.throws(()=>estimate('mulch',{...v,deduction:12},'EUR'),{field:'deduction'});
  assert.throws(()=>estimate('mulch',{...v,pack:0},'EUR'),{field:'pack'});
});
test('mulch: imperial volume bags, bulk purchase, allowance and blank price',()=>{
  const v = {...defaultValues('mulch'),length:fromDisplay(12,'length','imperial'),width:fromDisplay(10,'length','imperial'),depth:fromDisplay(3,'tileLength','imperial'),pack:fromDisplay(2,'yieldVolume','imperial'),mode:1,price:4};
  assert.equal(estimate('mulch',v,'USD').purchases[0].packs,15);
  assert.equal(estimate('mulch',v,'USD').cost,60);
  assert.equal(estimate('mulch',{...v,waste:10},'USD').purchases[0].packs,17);
  const bulk=estimate('mulch',{...v,mode:0,volumePrice:undefined},'USD');
  close(toDisplay(bulk.purchases[0].packs,'bulkVolume','imperial'),30/27);
  assert.equal(bulk.cost,undefined);
  assert.match(shoppingCsv(estimate('mulch',v,'USD'),'imperial'),/Mulch,15,bag,2,ft³,4,60,USD/);
});

test('insulation: identical net sections, allowance, packs and price',()=>{
 const v={...defaultValues('insulation'),deduction:2,count:2,price:50};
 assert.equal(estimate('insulation',v,'EUR').purchases[0].packs,5);
 assert.equal(estimate('insulation',v,'EUR').cost,250);
 assert.equal(estimate('insulation',{...v,waste:0},'EUR').purchases[0].packs,4);
 assert.throws(()=>estimate('insulation',{...v,deduction:12},'EUR'),{field:'deduction'});
 assert.throws(()=>estimate('insulation',{...v,pack:0},'EUR'),{field:'pack'});
});
test('insulation: US units and price independent of material rating',()=>{
 const v={...defaultValues('insulation'),length:fromDisplay(20,'length','imperial'),width:fromDisplay(20,'length','imperial'),pack:fromDisplay(40,'area','imperial'),price:55};
 assert.equal(estimate('insulation',v,'USD').purchases[0].packs,11);
 assert.equal(estimate('insulation',v,'USD').cost,605);
 assert.equal(estimate('insulation',{...v,waste:0},'USD').purchases[0].packs,10);
 assert.equal(estimate('insulation',{...v,price:undefined},'USD').cost,undefined);
});
