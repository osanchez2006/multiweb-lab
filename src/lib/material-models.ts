import { fullDrops, InputError, metric, netRectangle, packageCount, requiredInput, type MaterialModel } from './quantities.ts';
import type { Slug, Values } from './tools.ts';
import { expansionModels } from './expansion.ts';

const wasteFactor = (values: Values) => 1 + values.waste! / 100;
const specification = (...values: number[]) => values.map((value) => Number(value.toPrecision(12))).join('/');

function paint(v: Values): MaterialModel {
  const area = netRectangle(2 * (v.length! + v.width!), v.height!, v.deduction!);
  const required = area * v.coats! / v.coverage! * wasteFactor(v);
  const packs = packageCount(required, v.pack!);
  return {
    metrics: [metric('Net wall area', area, 'area'), metric('Paint needed with waste', required, 'volume'),
      metric('Paint in full cans', packs * v.pack!, 'volume')],
    purchases: [{ item: 'Paint', packs, packUnit: 'can', packageSize: metric('Can size', v.pack!, 'volume'), priceField: 'price' }],
  };
}

function flooring(v: Values): MaterialModel {
  const area = netRectangle(v.length!, v.width!, v.deduction!);
  const required = area * wasteFactor(v);
  const packs = packageCount(required, v.pack!);
  const purchases: MaterialModel['purchases'] = [
    { item: 'Flooring', packs, packUnit: 'box', packageSize: metric('Coverage per box', v.pack!, 'area'), priceField: 'price' },
  ];
  if (v.underlayPack !== undefined) {
    purchases.push({ item: 'Underlay', packs: packageCount(required, v.underlayPack), packUnit: 'roll',
      packageSize: metric('Coverage per roll', v.underlayPack, 'area'), priceField: 'underlayPrice' });
  } else if (v.underlayPrice !== undefined) {
    throw new InputError('underlayPack', 'Enter the coverage per roll to include underlay in the estimate.');
  }
  return {
    metrics: [metric('Net floor area', area, 'area'), metric('Floor area with waste', required, 'area'),
      metric('Flooring in full boxes', packs * v.pack!, 'area')],
    purchases,
  };
}

function tile(v: Values): MaterialModel {
  const area = netRectangle(v.length!, v.width!, v.deduction!);
  const required = area * wasteFactor(v);
  const tiles = packageCount(required, v.tileLength! * v.tileWidth!);
  const packs = packageCount(tiles, v.perBox!);
  return {
    metrics: [metric('Net surface area', area, 'area'), metric('Tile area with waste', required, 'area'),
      metric('Tiles needed with waste', tiles, 'number', 'tiles')],
    purchases: [{ item: 'Tiles', packs, packUnit: 'box', packageSize: metric('Tiles per box', v.perBox!, 'number', 'tiles'),
      priceField: 'price', spec: specification(v.tileLength!, v.tileWidth!) }],
  };
}

function concrete(v: Values): MaterialModel {
  const volume = v.length! * v.width! * v.depth! * v.count!;
  const required = volume * wasteFactor(v);
  const metrics = [metric('Net concrete volume', volume, 'bulkVolume'), metric('Volume with waste', required, 'bulkVolume')];
  const mixedYield = v.mode === 1
    ? requiredInput(v, 'yield', 'Enter the manufacturer’s mixed yield to estimate full bags.')
    : v.yield;
  const bags = mixedYield === undefined ? undefined : packageCount(required, mixedYield);
  if (bags !== undefined) metrics.push(metric('Full bags needed', bags, 'number', 'bags'));
  const purchases: MaterialModel['purchases'] = v.mode === 1
    ? [{ item: 'Concrete', packs: bags!, packUnit: 'bag', packageSize: metric('Mixed yield', mixedYield!, 'yieldVolume'), priceField: 'price' }]
    : [{ item: 'Ready-mix concrete', packs: required, packUnit: 'volume', quantityDimension: 'bulkVolume',
      packageSize: metric('Volume unit', 1, 'bulkVolume'), priceField: 'volumePrice' }];
  return { metrics, purchases };
}

function masonry(v: Values, material: 'paver' | 'brick'): MaterialModel {
  const brick = material === 'brick';
  const net = netRectangle(v.length!, brick ? v.height! : v.width!, v.deduction!);
  const joint = v.joint ?? 0;
  const module = (v.faceLength! + joint) * (v.faceWidth! + joint);
  const adjusted = net * wasteFactor(v);
  const size = v.pack ?? 1;
  const pieces = packageCount(adjusted, module);
  const unit = brick ? 'bricks' : 'pavers';
  return {
    metrics: [
      metric(brick ? 'Net wall area' : 'Net paving area', net, 'area'),
      metric(brick ? 'Bricks before waste' : 'Paving area with waste',
        brick ? packageCount(net, module) : adjusted, brick ? 'number' : 'area', brick ? unit : undefined),
      metric(brick ? 'Bricks with waste' : 'Pavers with waste', pieces, 'number', unit),
    ],
    purchases: [{ item: brick ? 'Bricks' : 'Pavers', packs: packageCount(pieces, size),
      packUnit: v.pack === undefined ? material : 'pack', packageSize: metric('Pieces per purchase unit', size, 'number', unit),
      priceField: 'price', spec: specification(v.faceLength!, v.faceWidth!) }],
  };
}

function gravel(v: Values): MaterialModel {
  const volume = v.length! * v.width! * v.depth! * v.count!;
  const required = volume * wasteFactor(v);
  const density = v.mode === 0 ? v.density : requiredInput(v, 'density', 'Enter the supplier’s bulk density to estimate weight.');
  const mass = density === undefined ? undefined : required * density;
  const metrics = [metric('Net gravel volume', volume, 'bulkVolume'), metric('Volume with allowance', required, 'bulkVolume')];
  if (mass !== undefined) metrics.push(metric('Weight with allowance', mass, 'bulkMass'));
  if (v.mode === 2) {
    const size = requiredInput(v, 'pack', 'Enter the weight of a full bag.');
    const packs = packageCount(mass!, size);
    metrics.push(metric('Full bags needed', packs, 'number', 'bags'));
    return { metrics, purchases: [{ item: 'Gravel', packs, packUnit: 'bag', packageSize: metric('Bag weight', size, 'bagMass'), priceField: 'price' }] };
  }
  return { metrics, purchases: v.mode === 0
    ? [{ item: 'Loose gravel', packs: required, packUnit: 'volume', quantityDimension: 'bulkVolume',
      packageSize: metric('Volume unit', 1, 'bulkVolume'), priceField: 'volumePrice' }]
    : [{ item: 'Loose gravel', packs: mass!, packUnit: 'weight', quantityDimension: 'bulkMass',
      packageSize: metric('Weight unit', 1, 'bulkMass'), priceField: 'weightPrice' }] };
}

function insulation(v: Values): MaterialModel {
  const net = netRectangle(v.length!, v.width!, v.deduction!) * v.count!;
  const required = net * wasteFactor(v);
  const packs = packageCount(required, v.pack!);
  return { metrics: [metric('Net insulation area', net, 'area'), metric('Area with allowance', required, 'area'), metric('Area in full packages', packs * v.pack!, 'area')],
    purchases: [{item: 'Insulation', packs, packUnit: 'pack', packageSize: metric('Labelled coverage', v.pack!, 'area'), priceField: 'price'}] };
}

function mulch(v: Values): MaterialModel {
  const net = netRectangle(v.length!, v.width!, v.deduction!) * v.count!;
  const volume = net * v.depth!;
  const required = volume * wasteFactor(v);
  const metrics = [metric('Net bed area', net, 'area'), metric('Volume with allowance', required, 'bulkVolume')];
  if (v.mode === 1) {
    const size = requiredInput(v, 'pack', 'Enter the labelled volume of one bag.');
    const packs = packageCount(required, size);
    metrics.push(metric('Full bags needed', packs, 'number', 'bags'));
    return { metrics, purchases: [{ item: 'Mulch', packs, packUnit: 'bag', packageSize: metric('Bag volume', size, 'yieldVolume'), priceField: 'price' }] };
  }
  return { metrics, purchases: [{ item: 'Loose mulch', packs: required, packUnit: 'volume', quantityDimension: 'bulkVolume',
    packageSize: metric('Volume unit', 1, 'bulkVolume'), priceField: 'volumePrice' }] };
}

function wallpaper(v: Values): MaterialModel {
  const width = v.rollWidth!;
  const totalDrops = v.mode === 1 ? packageCount(v.length!, width)
    : 2 * (packageCount(v.length!, width) + packageCount(v.width!, width));
  const trimmed = v.height! + v.trim!;
  const repeat = v.match === 1 ? requiredInput(v, 'repeat', 'Enter the vertical repeat for a straight match.') : undefined;
  const drop = repeat === undefined ? trimmed : packageCount(trimmed, repeat) * repeat;
  const drops = fullDrops(v.rollLength!, drop);
  if (drops === 0) throw new InputError('rollLength', 'The roll must be long enough to cut at least one full drop.');
  return {
    metrics: [metric('Drops to cut', totalDrops, 'number', 'drops'), metric('Cut length per drop', drop, 'length'),
      metric('Usable drops per roll', drops, 'number', 'drops')],
    purchases: [{ item: 'Wallpaper', packs: packageCount(totalDrops, drops), packUnit: 'roll',
      packageSize: metric('Roll length', v.rollLength!, 'length'), priceField: 'price', spec: specification(width, repeat ?? 0) }],
  };
}

export const materialModels: Record<Slug, (values: Values) => MaterialModel> = {
  ...expansionModels,
  paint, flooring, tile, concrete, pavers: (values) => masonry(values, 'paver'), brick: (values) => masonry(values, 'brick'),
  gravel, wallpaper, mulch, insulation,
};
