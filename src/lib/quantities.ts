import type { Currency, Values } from './tools.ts';
import type { Dimension } from './units.ts';

export type Metric = { label: string; value: number; dimension: Dimension; unit?: string };
export type Purchase = {
  item: string;
  packs: number;
  packUnit: 'can' | 'box' | 'roll' | 'bag' | 'pack' | 'paver' | 'brick' | 'volume' | 'weight' | 'board' | 'sheet' | 'block' | 'cap' | 'bundle' | 'panel' | 'post' | 'piece' | 'pallet' | 'cartridge';
  packageSize: Metric;
  spec?: string;
  quantityDimension?: 'bulkVolume' | 'bulkMass' | 'boardFoot';
  unitPrice?: number;
  cost?: number;
};
export type MaterialModel = {
  metrics: Metric[];
  purchases: Array<Omit<Purchase, 'unitPrice' | 'cost'> & { priceField: string }>;
};

export class InputError extends Error {
  readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.field = field;
  }
}

function snapInteger(value: number): number {
  const nearest = Math.round(value);
  const tolerance = Math.min(1e-5, Number.EPSILON * Math.max(1, value) * 8);
  return nearest > 0 && Math.abs(value - nearest) <= tolerance ? nearest : value;
}

export function packageCount(required: number, size: number): number {
  return Math.ceil(snapInteger(required / size));
}

export function fullDrops(length: number, drop: number): number {
  return Math.floor(snapInteger(length / drop));
}

export function netRectangle(length: number, width: number, deduction: number): number {
  const area = length * width - deduction;
  if (area <= 0) throw new InputError('deduction', 'The area you subtract must be smaller than the measured surface.');
  return area;
}

export function requiredInput(values: Values, field: string, message: string): number {
  const value = values[field];
  if (value === undefined) throw new InputError(field, message);
  return value;
}

export function metric(label: string, value: number, dimension: Dimension, unit?: string): Metric {
  return { label, value, dimension, unit };
}

export function currencyScale(currency: Currency): number {
  return 10 ** new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits!;
}

export function priceInMinor(amount: number, scale: number): number {
  const exact = amount * scale;
  return Math.round(exact + Math.min(Number.EPSILON * exact * 4, 1e-7));
}
