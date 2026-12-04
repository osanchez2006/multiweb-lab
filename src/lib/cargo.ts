export const lengths = { cm: 1, in: 2.54, m: 100, ft: 30.48 } as const;
export const weights = { kg: 1, lb: 0.45359237 } as const;
export type LengthUnit = keyof typeof lengths;
export type WeightUnit = keyof typeof weights;
export type Basis = 'metric' | 'imperial';
export const currencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD'] as const;
export type Currency = typeof currencies[number];
export const MAX_LINES = 100;

export interface Item {
  sku: string;
  length: number;
  width: number;
  height: number;
  unit: LengthUnit;
  weight: number;
  weightUnit: WeightUnit;
  quantity: number;
}

export interface Quote {
  name: string;
  basis: Basis;
  divisor: number;
  step: number;
  roundSides: boolean;
  scope: 'piece' | 'shipment';
  rate: number | null;
  baseFee: number;
}

export interface Plan {
  version: 1;
  title: string;
  currency: Currency;
  items: Item[];
  quotes: [Quote, Quote];
}

export const isRange = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isLengthUnit(value: unknown): value is LengthUnit {
  return typeof value === 'string' && Object.hasOwn(lengths, value);
}

export function isWeightUnit(value: unknown): value is WeightUnit {
  return typeof value === 'string' && Object.hasOwn(weights, value);
}

export function isCurrency(value: unknown): value is Currency {
  return currencies.some((currency) => currency === value);
}

function isLabel(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length <= max && !/[\u0000-\u001f]/u.test(value);
}

export function isItem(item: unknown): item is Item {
  if (!isRecord(item) || !isLengthUnit(item.unit) || !isWeightUnit(item.weightUnit)) return false;
  const scale = lengths[item.unit];
  return isLabel(item.sku, 80)
    && isRange(item.length, 0.1 / scale, 6000 / scale)
    && isRange(item.width, 0.1 / scale, 6000 / scale)
    && isRange(item.height, 0.1 / scale, 6000 / scale)
    && isRange(item.weight, 0, 100000 / weights[item.weightUnit])
    && isRange(item.quantity, 1, 100000) && Number.isInteger(item.quantity);
}

export function isQuote(quote: unknown): quote is Quote {
  return isRecord(quote) && isLabel(quote.name, 50)
    && (quote.basis === 'metric' || quote.basis === 'imperial')
    && (quote.scope === 'piece' || quote.scope === 'shipment')
    && typeof quote.roundSides === 'boolean'
    && isRange(quote.divisor, 1, 1000000)
    && (quote.step === 0 || isRange(quote.step, 0.001, 1000))
    && (quote.rate === null || isRange(quote.rate, 0, 100000))
    && isRange(quote.baseFee, 0, 100000000);
}

export function createPlan(): Plan {
  const quote: Quote = { name: 'Option A', basis: 'metric', divisor: 5000, step: 0, roundSides: false, scope: 'piece', rate: null, baseFee: 0 };
  return { version: 1, title: '', currency: 'USD', items: [], quotes: [quote, { ...quote, name: 'Option B', basis: 'imperial', divisor: 139 }] };
}

export function samplePlan(): Plan {
  const plan = createPlan();
  plan.title = 'Sample shipment';
  plan.items = [
    { sku: 'LIGHT-01', length: 60, width: 40, height: 35, unit: 'cm', weight: 5, weightUnit: 'kg', quantity: 3 },
    { sku: 'DENSE-02', length: 30, width: 20, height: 18, unit: 'cm', weight: 8, weightUnit: 'kg', quantity: 2 },
  ];
  plan.quotes[0] = { ...plan.quotes[0], step: 0.5, rate: 1.65, baseFee: 8 };
  plan.quotes[1] = { ...plan.quotes[1], step: 1, rate: 0.82, baseFee: 4 };
  return plan;
}

export function isPlan(data: unknown): data is Plan {
  return isRecord(data) && data.version === 1 && isLabel(data.title, 80) && isCurrency(data.currency)
    && Array.isArray(data.items) && data.items.length <= MAX_LINES && data.items.every(isItem)
    && Array.isArray(data.quotes) && data.quotes.length === 2 && data.quotes.every(isQuote);
}

function ceilNear(value: number): number {
  const nearest = Math.round(value);
  return Math.abs(value - nearest) <= Number.EPSILON * Math.max(1, Math.abs(value)) * 4 ? nearest : Math.ceil(value);
}

function countFits(available: number, piece: number): number {
  const ratio = available / piece;
  const nearest = Math.round(ratio);
  return Math.abs(ratio - nearest) <= Number.EPSILON * Math.max(1, Math.abs(ratio)) * 4 ? nearest : Math.floor(ratio);
}

export function volume(item: Item): { pieceM3: number; totalM3: number; totalKg: number } {
  if (!isItem(item)) throw new RangeError('Check dimensions, weight and whole-number quantity.');
  const scale = lengths[item.unit] / 100;
  const pieceM3 = (item.length * scale) * (item.width * scale) * (item.height * scale);
  return { pieceM3, totalM3: pieceM3 * item.quantity, totalKg: item.weight * weights[item.weightUnit] * item.quantity };
}

function billingLine(item: Item, quote: Quote) {
  const metric = quote.basis === 'metric';
  const unitFactor = lengths[item.unit] / lengths[metric ? 'cm' : 'in'];
  const weightFactor = weights[item.weightUnit] / weights[metric ? 'kg' : 'lb'];
  const sides = [item.length, item.width, item.height].map((side) => side * unitFactor);
  const [length, width, height] = quote.roundSides ? sides.map(ceilNear) : sides;
  return { dimensional: length * width * height / quote.divisor, actual: item.weight * weightFactor };
}

export function roundUp(value: number, step: number): number {
  return step ? ceilNear(value / step) * step : value;
}

export function compareQuote(items: Item[], quote: Quote) {
  if (items.length > MAX_LINES || !items.every(isItem) || !isQuote(quote)) throw new RangeError('Check shipment items and quote settings.');
  let actual = 0;
  let dimensional = 0;
  let pieceCharge = 0;
  for (const item of items) {
    const line = billingLine(item, quote);
    actual += line.actual * item.quantity;
    dimensional += line.dimensional * item.quantity;
    pieceCharge += roundUp(Math.max(line.actual, line.dimensional), quote.step) * item.quantity;
  }
  const chargeable = quote.scope === 'piece' ? pieceCharge : roundUp(Math.max(actual, dimensional), quote.step);
  const estimate = quote.rate === null || items.length === 0 ? null : quote.baseFee + chargeable * quote.rate;
  return { unit: (quote.basis === 'metric' ? 'kg' : 'lb') as WeightUnit, actual, dimensional, chargeable, estimate };
}

export function shipment(plan: Plan) {
  if (!isPlan(plan)) throw new RangeError('Check shipment data.');
  const totals = plan.items.reduce((result, item) => {
    const line = volume(item);
    return { cartons: result.cartons + item.quantity, m3: result.m3 + line.totalM3, kg: result.kg + line.totalKg };
  }, { cartons: 0, m3: 0, kg: 0 });
  return { ...totals, quotes: plan.quotes.map((quote) => compareQuote(plan.items, quote)) };
}

export interface PalletInput {
  length: number;
  width: number;
  deckHeight: number;
  maxHeight: number;
  unit: LengthUnit;
  payloadKg: number | null;
}

export function pallet(item: Item, input: PalletInput) {
  if (!isItem(item) || !isLengthUnit(input.unit)) throw new RangeError('Check carton measurements.');
  const scale = lengths[input.unit];
  const length = input.length * scale;
  const width = input.width * scale;
  const deckHeight = input.deckHeight * scale;
  const maxHeight = input.maxHeight * scale;
  if (![length, width].every((side) => isRange(side, 0.1, 6000))
    || !isRange(deckHeight, 0, 6000) || !isRange(maxHeight, deckHeight + 0.1, 6000)
    || (input.payloadKg !== null && !isRange(input.payloadKg, 0, 100000))) {
    throw new RangeError('Check pallet measurements, loaded height and optional payload.');
  }
  const cartonLength = item.length * lengths[item.unit];
  const cartonWidth = item.width * lengths[item.unit];
  const straight = { rows: countFits(width, cartonWidth), columns: countFits(length, cartonLength) };
  const rotated = { rows: countFits(width, cartonLength), columns: countFits(length, cartonWidth) };
  const useRotated = rotated.rows * rotated.columns > straight.rows * straight.columns;
  const grid = useRotated ? rotated : straight;
  const gridLength = useRotated ? cartonWidth : cartonLength;
  const gridWidth = useRotated ? cartonLength : cartonWidth;
  const perLayer = grid.rows * grid.columns;
  const layers = countFits(maxHeight - deckHeight, item.height * lengths[item.unit]);
  const geometry = perLayer * layers;
  const weightKg = item.weight * weights[item.weightUnit];
  if (input.payloadKg !== null && weightKg === 0) throw new RangeError('Enter a positive carton weight before applying a payload limit.');
  const capacity = input.payloadKg === null ? geometry : Math.min(geometry, countFits(input.payloadKg, weightKg));
  const pallets = capacity ? Math.ceil(item.quantity / capacity) : null;
  const occupancy = perLayer * cartonLength * cartonWidth / (length * width);
  return { ...grid, useRotated, perLayer, layers, capacity, pallets, occupancy, length, width, gridLength, gridWidth };
}
