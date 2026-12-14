import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSketch } from '../src/lib/sketch.ts';
import { defaultValues } from '../src/lib/tools.ts';

test('room drawings respond to proportions and keep the labels in the selected units', () => {
  const room = defaultValues('flooring');
  const initial = buildSketch('flooring', room, 'metric')!;
  const longer = buildSketch('flooring', { ...room, length: 8 }, 'metric')!;
  const imperial = buildSketch('flooring', room, 'imperial')!;
  assert.ok(longer.frame.width > initial.frame.width);
  assert.equal(longer.frame.height, initial.frame.height);
  assert.equal(longer.lengthLabel.text, '8 m');
  assert.deepEqual(imperial.frame, initial.frame);
  assert.equal(imperial.lengthLabel.text, '16.4 ft');
});

test('paint shows wall height even though the drawing uses a room footprint', () => {
  const room = defaultValues('paint');
  const initial = buildSketch('paint', room, 'metric')!;
  const higher = buildSketch('paint', { ...room, height: 3.2 }, 'metric')!;
  assert.deepEqual(higher.frame, initial.frame);
  assert.equal(higher.detail, 'Wall height 3.2 m');
  assert.match(higher.description, /Wall height 3.2 m/);
});

test('tile grids scale with the tile face and stay bounded for extreme measurements', () => {
  const job = defaultValues('tile');
  const initial = buildSketch('tile', job, 'metric')!;
  const largerTile = buildSketch('tile', { ...job, tileLength: 0.6 }, 'metric')!;
  assert.equal(largerTile.tile!.width, initial.tile!.width * 2);
  assert.equal(largerTile.tile!.height, initial.tile!.height);
  assert.equal(largerTile.detail, 'Tile face 600 mm × 300 mm');

  const narrow = buildSketch('tile', { ...job, length: 0.01, width: 1000, tileLength: 10, tileWidth: 0.01 }, 'metric')!;
  assert.ok(narrow.frame.width >= 20 && narrow.frame.height <= 96);
  assert.ok(narrow.tile!.width <= narrow.frame.width && narrow.tile!.height >= 6);
  assert.doesNotMatch(narrow.axis, /Infinity|NaN/);
});

test('missing, non-finite and out-of-range values suppress only the relevant schematic', () => {
  const job = defaultValues('tile');
  assert.equal(buildSketch('tile', { ...job, length: undefined }, 'metric'), undefined);
  assert.equal(buildSketch('tile', { ...job, tileWidth: Number.NaN }, 'metric'), undefined);
  assert.equal(buildSketch('tile', { ...job, tileWidth: 11 }, 'metric'), undefined);
  assert.ok(buildSketch('flooring', { ...defaultValues('flooring'), price: undefined }, 'metric'));
});

 test('V102 rectangular outlines use actual dimensions without inventing a material pattern',()=>{
 const s=buildSketch('sand',defaultValues('sand'),'metric')!;
 assert.equal(s.lengthLabel.text,'4 m');assert.equal(s.widthLabel.text,'3 m');assert.equal(s.patternPath,undefined);
 assert.equal(buildSketch('sand',{...defaultValues('sand'),width:0},'metric'),undefined);
 assert.equal(buildSketch('caulk',defaultValues('caulk'),'metric'),undefined);
 });
