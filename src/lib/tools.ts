import type { Dimension } from './units.ts';

export const slugs = ['paint', 'flooring', 'tile'] as const;
export type Slug = (typeof slugs)[number];
export const currencies = ['EUR', 'USD', 'GBP', 'CAD', 'AUD', 'NZD', 'MXN', 'CHF', 'JPY', 'INR', 'BRL', 'ZAR'] as const;
export type Currency = (typeof currencies)[number];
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

export const tools = {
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
} satisfies Record<Slug, { name: string; fields: Field[][] }>;

export function defaultValues(slug: Slug): Record<string, number | undefined> {
  const fields: Field[][] = tools[slug].fields;
  return Object.fromEntries(fields.flat().map(({ id, initial }) => [id, initial]));
}
