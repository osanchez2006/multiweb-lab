import type { Dimension } from './units.ts';
import { expansionSlugs, expansionTools } from './expansion.ts';

export const slugs = ['paint', 'flooring', 'tile', 'concrete', 'pavers', 'brick', 'gravel', 'wallpaper', 'mulch', 'insulation', ...expansionSlugs] as const;
export type Slug = (typeof slugs)[number];
export const currencies = ['EUR', 'USD', 'GBP', 'CAD', 'AUD', 'NZD', 'MXN', 'CHF', 'JPY', 'INR', 'BRL', 'ZAR'] as const;
export type Currency = (typeof currencies)[number];
export type Values = Readonly<Record<string, number | undefined>>;
export type Field = {
  id: string;
  label: string;
  dimension: Dimension;
  min: number;
  max: number;
  initial?: number;
  optional?: boolean;
  integer?: boolean;
  price?: boolean;
  priceBasis?: Dimension;
  options?: readonly string[];
  when?: { field: string; value: number };
  help?: string;
};

const length: Field = { id: 'length', label: 'Room length', dimension: 'length', min: 0.01, max: 1000, initial: 5 };
const width: Field = { ...length, id: 'width', label: 'Room width', initial: 4 };
const waste: Field = {
  id: 'waste', label: 'Extra for waste', dimension: 'percent', min: 0, max: 100, initial: 10,
  help: 'Adjust for cuts, application loss or spare material.',
};
const price: Field = {
  id: 'price', label: 'Price per box', dimension: 'number', min: 0, max: 1_000_000,
  optional: true, price: true,
};
const floorDeduction: Field = {
  id: 'deduction', label: 'Area to subtract', dimension: 'area', min: 0, max: 1_000_000, initial: 0,
  help: 'For example, the footprint of cabinets you will leave in place.',
};
const surfaceLength = { ...length, label: 'Surface length', initial: 4 };
const surfaceWidth = { ...width, label: 'Surface width', initial: 3 };
const height = { ...length, id: 'height', label: 'Wall height', initial: 2.5 };
const count: Field = { id: 'count', label: 'Identical areas', dimension: 'number', min: 1, max: 1000, initial: 1, integer: true };
const depth: Field = { id: 'depth', label: 'Layer depth', dimension: 'tileLength', min: 0.001, max: 10, initial: 0.05 };
const face: Field = { id: 'faceLength', label: 'Face length', dimension: 'tileLength', min: 0.005, max: 10, initial: 0.2 };
const joint: Field = { id: 'joint', label: 'Joint width', dimension: 'tileLength', min: 0, max: 0.1, optional: true };
const pieces: Field = { id: 'pack', label: 'Pieces per pack', dimension: 'number', min: 1, max: 100000, integer: true, optional: true };
const priceMode = (options: readonly string[]): Field =>
  ({ id: 'mode', label: 'Purchase mode', dimension: 'number', min: 0, max: options.length - 1, initial: 0, integer: true, options });
const inMode = (value: number) => ({ field: 'mode', value });
const bulkPrice = (id: string, label: string, priceBasis: Dimension, mode: number): Field =>
  ({ ...price, id, label, priceBasis, when: inMode(mode) });

export const tools = {
  ...expansionTools,
  paint: {
    name: 'Paint calculator',
    fields: [
      [length, width,
        { ...length, id: 'height', label: 'Wall height', initial: 2.5 },
        { ...floorDeduction, label: 'Door and window area', initial: 3, help: 'Add up all openings. Enter 0 if there are none.' }],
      [
        { id: 'coats', label: 'Number of coats', dimension: 'number', min: 1, max: 20, initial: 2, integer: true },
        { id: 'coverage', label: 'Paint coverage per coat', dimension: 'coverage', min: 0.01, max: 1000, initial: 10, help: 'Use the coverage printed on the paint label.' },
        { id: 'pack', label: 'Can size', dimension: 'volume', min: 0.01, max: 1000, initial: 5 },
        waste, { ...price, label: 'Price per can' },
      ],
    ],
  },
  flooring: {
    name: 'Flooring calculator',
    fields: [
      [length, width, floorDeduction],
      [
        { id: 'pack', label: 'Flooring coverage per box', dimension: 'area', min: 0.001, max: 1000, initial: 2.2, help: 'Use the area listed on a full box.' },
        waste, price,
        { id: 'underlayPack', label: 'Underlay coverage per roll', dimension: 'area', min: 0.001, max: 1000, optional: true, help: 'Leave blank if you do not need a separate underlay.' },
        { ...price, id: 'underlayPrice', label: 'Price per underlay roll' },
      ],
    ],
  },
  tile: {
    name: 'Tile calculator',
    fields: [
      [{ ...length, label: 'Surface length', initial: 4 }, { ...width, label: 'Surface width', initial: 3 },
        { ...floorDeduction, help: 'Add up openings or surfaces you will leave untiled.' }],
      [
        { id: 'tileLength', label: 'Tile length', dimension: 'tileLength', min: 0.01, max: 10, initial: 0.3 },
        { id: 'tileWidth', label: 'Tile width', dimension: 'tileLength', min: 0.01, max: 10, initial: 0.3 },
        { id: 'perBox', label: 'Tiles per box', dimension: 'number', min: 1, max: 10000, initial: 8, integer: true },
        waste, price,
      ],
    ],
  },
  concrete: {
    name: 'Concrete calculator',
    fields: [
      [surfaceLength, surfaceWidth, { ...depth, label: 'Slab thickness', initial: 0.1 },
        { ...count, label: 'Identical slabs' }, waste],
      [priceMode(['Ready-mix by volume', 'Premixed bags']),
        { id: 'yield', label: 'Mixed yield per bag', dimension: 'yieldVolume', min: 0.0001, max: 10, optional: true,
          help: 'Use the mixed volume stated on the bag. Bag weight alone does not establish mixed yield.' },
        bulkPrice('volumePrice', 'Price per volume unit', 'bulkVolume', 0),
        { ...price, label: 'Price per bag', when: inMode(1) }],
    ],
  },
  pavers: {
    name: 'Paver calculator',
    fields: [
      [surfaceLength, surfaceWidth, floorDeduction],
      [{ ...face, label: 'Paver length' }, { ...face, id: 'faceWidth', label: 'Paver width', initial: 0.1 },
        { ...joint, help: 'Enter the planned gap between adjacent pavers. Blank uses the face area.' },
        waste, pieces, { ...price, label: 'Price per pack or loose paver', help: 'If pieces per pack is blank, enter the price of one paver.' }],
    ],
  },
  brick: {
    name: 'Brick calculator',
    fields: [
      [{ ...surfaceLength, label: 'Wall length', initial: 5 }, { ...height, initial: 2 },
        { ...floorDeduction, label: 'Door and window area', help: 'Enter the total area of openings in this wall.' }],
      [{ ...face, label: 'Brick face length', initial: 0.215 }, { ...face, id: 'faceWidth', label: 'Brick face height', initial: 0.065 },
        { ...joint, label: 'Mortar joint thickness', initial: 0.01, optional: false }, waste,
        { ...pieces, label: 'Bricks per pack or pallet' },
        { ...price, label: 'Price per pack or loose brick', help: 'If bricks per pack is blank, enter the price of one brick.' }],
    ],
  },
  gravel: {
    name: 'Gravel calculator',
    fields: [
      [surfaceLength, surfaceWidth, depth, count, { ...waste, label: 'Extra allowance' }],
      [priceMode(['Loose gravel by volume', 'Loose gravel by weight', 'Bags by weight']),
        { id: 'density', label: 'Bulk density', dimension: 'density', min: 1, max: 10000, optional: true,
          help: 'Use the supplier’s bulk density for the grade and condition you intend to buy.' },
        { id: 'pack', label: 'Bag weight', dimension: 'bagMass', min: 0.01, max: 5000, optional: true, when: inMode(2) },
        bulkPrice('volumePrice', 'Price per volume unit', 'bulkVolume', 0),
        bulkPrice('weightPrice', 'Price per weight unit', 'bulkMass', 1),
        { ...price, label: 'Price per bag', when: inMode(2) }],
    ],
  },
  insulation: {
    name: 'Insulation calculator',
    fields: [
      [surfaceLength, surfaceWidth, { ...floorDeduction, help: 'Subtract openings, framing or areas that will not receive insulation. Use the actual net installation area.' }, { ...count, label: 'Identical sections' }],
      [{ id: 'pack', label: 'Insulation coverage per package', dimension: 'area', min: 0.001, max: 1000, initial: 5, help: 'Use the labelled coverage of your selected insulation at its specified thickness and rating.' }, { ...waste, initial: 5 }, { ...price, label: 'Price per package' }],
    ],
  },
  mulch: {
    name: 'Mulch calculator',
    fields: [
      [surfaceLength, surfaceWidth, { ...floorDeduction, help: 'Subtract uncovered paths and other excluded areas.' },
        { ...depth, label: 'New mulch layer depth', initial: 0.075, help: 'Use the additional depth you want to apply, not the existing total depth.' }, count, { ...waste, label: 'Extra allowance', initial: 0 }],
      [priceMode(['Loose mulch by volume', 'Bags by volume']),
        { id: 'pack', label: 'Volume per bag', dimension: 'yieldVolume', min: 0.0001, max: 10, initial: 0.05, when: inMode(1), help: 'Use the volume printed on the bag, not its weight.' },
        bulkPrice('volumePrice', 'Price per volume unit', 'bulkVolume', 0),
        { ...price, label: 'Price per bag', when: inMode(1) }],
    ],
  },
  wallpaper: {
    name: 'Wallpaper calculator',
    fields: [
      [{ ...priceMode(['Rectangular room', 'One wall']), label: 'Surface to cover' },
        { ...length, label: 'Room or wall length', initial: 4 }, { ...width, initial: 3, when: inMode(0) }, height],
      [{ ...face, id: 'rollWidth', label: 'Roll width', initial: 0.53 },
        { ...length, id: 'rollLength', label: 'Roll length', initial: 10.05 },
        { id: 'trim', label: 'Total trim allowance per drop', dimension: 'tileLength', min: 0, max: 2, initial: 0.1,
          help: 'Combine the top and bottom trimming allowances.' },
        { id: 'match', label: 'Pattern match', dimension: 'number', min: 0, max: 1, initial: 0, integer: true,
          options: ['Free match', 'Straight match'] },
        { id: 'repeat', label: 'Pattern repeat', dimension: 'tileLength', min: 0.001, max: 5, optional: true,
          when: { field: 'match', value: 1 }, help: 'Enter the vertical repeat printed on the roll.' },
        { ...price, label: 'Price per roll' }],
    ],
  },
} satisfies Record<Slug, { name: string; fields: Field[][] }>;

export function fieldActive(field: Field, values: Values): boolean {
  return !field.when || values[field.when.field] === field.when.value;
}

export function defaultValues(slug: Slug): Record<string, number | undefined> {
  const fields: Field[][] = tools[slug].fields;
  return Object.fromEntries(fields.flat().map(({ id, initial }) => [id, initial]));
}
