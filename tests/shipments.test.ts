import assert from 'node:assert/strict';
import test from 'node:test';
import { samplePlan } from '../src/lib/cargo.ts';
import { encodeShipments, MAX_SAVED_SHIPMENTS, planKey, putShipment, readShipments, replaceIfUnchanged } from '../src/lib/shipments.ts';

test('migrates a valid legacy shipment into an independent entry without changing its backup format', () => {
  const plan = samplePlan();
  const old = JSON.stringify(plan);
  const migrated = readShipments(old);
  assert.equal(migrated[0].id, 'legacy-v1');
  assert.deepEqual(migrated[0].plan, plan);
  assert.equal(JSON.parse(encodeShipments(migrated)).version, 2);
  assert.deepEqual(readShipments(encodeShipments(migrated)), migrated);
  assert.equal(migrated[0].plan.version, 1);
});

test('updates by identifier and copies a second entry without sharing carton references', () => {
  const first = putShipment([], null, samplePlan());
  const second = putShipment(first, null, first[0].plan);
  const originalId = first[0].id;
  assert.notEqual(second[0].id, originalId);
  assert.notEqual(second[0].plan.items[0], second[1].plan.items[0]);
  const edited = putShipment(second, originalId, { ...second[1].plan, title: 'Edited shipment' });
  assert.equal(edited[0].plan.title, 'Sample shipment');
  assert.equal(edited[1].plan.title, 'Edited shipment');
  assert.throws(() => putShipment(edited, 'missing', samplePlan()), /no longer saved/);
});

test('rejects an oversized or malformed collection and duplicate identifiers', () => {
  const first = putShipment([], null, samplePlan());
  assert.throws(() => readShipments('broken storage'), SyntaxError);
  assert.throws(() => readShipments(JSON.stringify({ version: 3, shipments: [] })), /not supported/);
  assert.throws(() => readShipments(encodeShipments([...first, ...first])), /invalid data/);
  assert.throws(() => readShipments(encodeShipments([{ ...first[0], id: 'foreign' }])), /invalid data/);
  assert.throws(() => readShipments(' '.repeat(1024 * 1024 + 1)), /limited to 1 MiB/);
  const limit = Array.from({ length: MAX_SAVED_SHIPMENTS }, () => putShipment([], null, samplePlan())[0]);
  assert.equal(readShipments(encodeShipments(limit)).length, MAX_SAVED_SHIPMENTS);
  assert.throws(() => putShipment(limit, null, samplePlan()), /up to 24 shipments/);
});

test('optimistic storage guard refuses stale updates and detects a competing write on readback', () => {
  const storage = new Map([[planKey, 'seen']]);
  const adapter = {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => { storage.set(key, value); },
    removeItem: (key: string) => { storage.delete(key); },
  };
  assert.equal(replaceIfUnchanged(adapter, 'stale', 'replacement'), 'conflict');
  assert.equal(storage.get(planKey), 'seen');
  assert.equal(replaceIfUnchanged(adapter, 'seen', 'replacement'), 'saved');
  const competitor = { ...adapter, setItem: (key: string) => { storage.set(key, 'other tab'); } };
  assert.equal(replaceIfUnchanged(competitor, 'replacement', 'proposed'), 'conflict');
  assert.equal(replaceIfUnchanged(adapter, 'other tab', null), 'saved');
  assert.equal(replaceIfUnchanged({ ...adapter, setItem: () => { throw new Error('Quota exceeded'); } }, null, 'new'), 'unavailable');
  assert.equal(storage.has(planKey), false);
});
