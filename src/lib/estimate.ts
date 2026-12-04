import { tools, type Currency, type Field, type Slug } from './tools.ts';
import { toDisplay, unitLabel, type Dimension, type UnitSystem } from './units.ts';

type Values = Readonly<Record<string, number | undefined>>;
type Metric = { label: string; value: number; dimension: Dimension; unit?: string };
type Purchase = {
  item: string;
  packs: number;
  packUnit: 'can' | 'box' | 'roll';
  packageSize: Metric;
  unitPrice?: number;
  cost?: number;
};
export type Estimate = { metrics: Metric[]; purchases: Purchase[]; cost?: number; currency: Currency };

export class InputError extends Error {
  readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.field = field;
  }
}

function packageCount(required: number, size: number): number {
  const exact = required / size;
  const nearest = Math.round(exact);
  // Absorb binary floating-point noise at genuine pack boundaries.
  const tolerance = Number.EPSILON * Math.max(1, exact) * 8;
  if (nearest > 0 && Math.abs(exact - nearest) <= tolerance) return nearest;
  return Math.ceil(exact);
}

export function moneyFormatter(currency: Currency) {
  return new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'code' });
}

export function estimate(slug: Slug, values: Values, currency: Currency): Estimate {
  const groups: Field[][] = tools[slug].fields;
  for (const field of groups.flat()) {
    const value = values[field.id];
    if (value === undefined && field.optional) continue;
    if (value === undefined || !Number.isFinite(value) || value < field.min || value > field.max ||
      (field.integer && !Number.isInteger(value))) {
      throw new InputError(field.id, `Enter a valid value for ${field.label.toLowerCase()}.`);
    }
  }

  const value = (id: string) => values[id]!;
  const metric = (label: string, result: number, dimension: Dimension, unit?: string): Metric =>
    ({ label, value: result, dimension, unit });
  const wasteFactor = 1 + value('waste') / 100;
  const grossArea = slug === 'paint'
    ? 2 * (value('length') + value('width')) * value('height')
    : value('length') * value('width');
  const netArea = grossArea - value('deduction');
  if (netArea <= 0) {
    throw new InputError('deduction', 'The area you subtract must be smaller than the measured surface.');
  }

  const scale = 10 ** moneyFormatter(currency).resolvedOptions().maximumFractionDigits!;
  let totalMinor = 0;
  const purchases: Purchase[] = [];

  function addPurchase(item: string, packs: number, packUnit: Purchase['packUnit'],
    packageSize: Metric, priceField: string) {
    const unitPrice = values[priceField];
    const exactMinor = unitPrice === undefined ? undefined : packs * unitPrice * scale;
    const costMinor = exactMinor === undefined ? undefined
      : Math.round(exactMinor + Math.min(Number.EPSILON * exactMinor * 4, 1e-7));
    if (costMinor !== undefined) {
      totalMinor += costMinor;
      if (!Number.isSafeInteger(totalMinor)) {
        throw new InputError(priceField, 'The estimate is too large to represent in this currency.');
      }
    }
    purchases.push({ item, packs, packUnit, packageSize, unitPrice, cost: costMinor === undefined ? undefined : costMinor / scale });
  }

  let metrics: Metric[];
  if (slug === 'paint') {
    const required = netArea * value('coats') / value('coverage') * wasteFactor;
    const packs = packageCount(required, value('pack'));
    addPurchase('Paint', packs, 'can', metric('Can size', value('pack'), 'volume'), 'price');
    metrics = [
      metric('Net wall area', netArea, 'area'),
      metric('Paint needed with waste', required, 'volume'),
      metric('Paint in full cans', packs * value('pack'), 'volume'),
    ];
  } else if (slug === 'flooring') {
    const required = netArea * wasteFactor;
    const packs = packageCount(required, value('pack'));
    addPurchase('Flooring', packs, 'box', metric('Coverage per box', value('pack'), 'area'), 'price');
    const underlayPack = values.underlayPack;
    if (underlayPack !== undefined) {
      addPurchase('Underlay', packageCount(required, underlayPack), 'roll',
        metric('Coverage per roll', underlayPack, 'area'), 'underlayPrice');
    } else if (values.underlayPrice !== undefined) {
      throw new InputError('underlayPack', 'Enter the coverage per roll to include underlay in the estimate.');
    }
    metrics = [
      metric('Net floor area', netArea, 'area'),
      metric('Floor area with waste', required, 'area'),
      metric('Flooring in full boxes', packs * value('pack'), 'area'),
    ];
  } else {
    const required = netArea * wasteFactor;
    const tiles = packageCount(required, value('tileLength') * value('tileWidth'));
    const packs = packageCount(tiles, value('perBox'));
    addPurchase('Tiles', packs, 'box', metric('Tiles per box', value('perBox'), 'number', 'tiles'), 'price');
    metrics = [
      metric('Net surface area', netArea, 'area'),
      metric('Tile area with waste', required, 'area'),
      metric('Tiles needed with waste', tiles, 'number', 'tiles'),
    ];
  }

  return { metrics, purchases, currency, cost: purchases.every(({ cost }) => cost !== undefined) ? totalMinor / scale : undefined };
}

export function metricText(metric: Metric, system: UnitSystem): string {
  const value = toDisplay(metric.value, metric.dimension, system);
  const small = value > 0 && value < 0.001;
  const formatter = new Intl.NumberFormat('en', small ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: 3 });
  const symbol = metric.unit ?? unitLabel(metric.dimension, system);
  return `${formatter.format(value)} ${symbol}`.trim();
}

export function quantityText({ packs, packUnit }: Purchase): string {
  const plural = packUnit === 'box' ? 'boxes' : `${packUnit}s`;
  return `${packs.toLocaleString('en')} ${packs === 1 ? packUnit : plural}`;
}

export function packageDetail({ packageSize, packUnit, packs }: Purchase, system: UnitSystem): string {
  const singlePackage = `${metricText(packageSize, system)} per ${packUnit}`;
  if (packageSize.unit !== 'tiles') return singlePackage;
  return `${singlePackage} · ${(packs * packageSize.value).toLocaleString('en')} tiles total`;
}
