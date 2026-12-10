import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimateInput, quantityEstimate } from '../src/lib/quantity.ts';
import { backup, csv, readBackup } from '../src/lib/transfer.ts';
import { loadLocal, saveLocal } from '../src/lib/storage.ts';
import { convertArea } from '../src/lib/units.ts';

const sample = { area: 20, coverage: 2.5, allowance: 10, unit: 'm2' } as const;

test('allows extra material and rounds packages up', () => assert.deepEqual(quantityEstimate(sample), { required: 22, packages: 9 }));
test('keeps exact package multiples', () => assert.equal(quantityEstimate({ ...sample, area: 25, allowance: 0 }).packages, 10));
test('avoids rounding 0.3 divided by 0.1 up', () => assert.equal(quantityEstimate({ ...sample, area: 0.3, coverage: 0.1, allowance: 0 }).packages, 3));
test('rejects invalid numbers and mismatched units', () => {
  for (const fields of [{ area: 0 }, { coverage: NaN }, { allowance: 110 }, { unit: 'in3' }, { area: '20' }]) {
    assert.throws(() => estimateInput({ ...sample, ...fields }));
  }
});
test('converts an exact foot-based square in both directions', () => {
  assert.ok(Math.abs(convertArea(1, 'ft2', 'm2') - 0.09290304) < 1e-14);
  assert.ok(Math.abs(convertArea(0.09290304, 'm2', 'ft2') - 1) < 1e-14);
});
test('round-trips an isolated JSON backup', () => assert.deepEqual(readBackup(backup('tool-a', sample), 'tool-a', estimateInput), sample));
test('rejects foreign, corrupt, oversize and incompatible JSON backups', () => {
  for (const raw of [backup('tool-b', sample), '{', ' '.repeat(64_001), '{"namespace":"tool-a","version":2,"data":{}}']) {
    assert.throws(() => readBackup(raw, 'tool-a', estimateInput));
  }
});
test('escapes spreadsheet formula prefixes, commas and quotes', () => {
  assert.equal(csv([['=x', '\uFEFF＋1', '\ttest', 'x,"y"', -2]]), `"'=x","'\uFEFF＋1","'\ttest","x,""y""",-2\r\n`);
  assert.equal(csv([['﹦1', '㍑']]), `"'﹦1","㍑"\r\n`);
});
test('keeps namespaces separate in the same Storage provider', () => {
  const entries = new Map<string, string>();
  const storage = { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); } };
  saveLocal(storage, 'tool-a', sample);
  assert.deepEqual(loadLocal(storage, 'tool-a', estimateInput), sample);
  assert.equal(loadLocal(storage, 'tool-b', estimateInput), null);
});
