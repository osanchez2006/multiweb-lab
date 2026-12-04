import { materialModels } from './material-models.ts';
import { currencyScale, InputError, priceInMinor, type Metric, type Purchase } from './quantities.ts';
import { currencies, fieldActive, tools, type Currency, type Field, type Slug, type Values } from './tools.ts';
import { fromDisplay, toDisplay, unitLabel, type UnitSystem } from './units.ts';

export { InputError };
export type { Purchase };
export type Estimate = { metrics: Metric[]; purchases: Purchase[]; cost?: number; currency: Currency };

export function moneyFormatter(currency: Currency) {
  return new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'code' });
}

export function estimate(slug: Slug, values: Values, currency: Currency): Estimate {
  const groups: Field[][] = tools[slug].fields;
  for (const field of groups.flat()) {
    if (!fieldActive(field, values)) continue;
    const value = values[field.id];
    if (value === undefined && field.optional) continue;
    if (value === undefined || !Number.isFinite(value) || value < field.min || value > field.max ||
      (field.integer && !Number.isInteger(value))) {
      throw new InputError(field.id, `Enter a valid value for ${field.label.toLowerCase()}.`);
    }
  }

  if (!currencies.includes(currency)) throw new InputError('currency', 'Choose a supported currency.');
  const model = materialModels[slug](values);
  const scale = currencyScale(currency);
  let totalMinor = 0;
  let priced = true;
  const purchases = model.purchases.map(({ priceField, ...purchase }): Purchase => {
    const { packs, quantityDimension } = purchase;
    if (!Number.isFinite(packs) || packs <= 0 || (!quantityDimension && !Number.isSafeInteger(packs))) {
      throw new InputError('length', 'The estimate exceeds the supported quantity.');
    }
    const unitPrice = values[priceField];
    if (unitPrice === undefined) {
      priced = false;
      return purchase;
    }
    const costMinor = priceInMinor(packs * unitPrice, scale);
    totalMinor += costMinor;
    if (!Number.isSafeInteger(totalMinor)) {
      throw new InputError(priceField, 'The estimate is too large to represent in this currency.');
    }
    return { ...purchase, unitPrice, cost: costMinor / scale };
  });
  return { metrics: model.metrics, purchases, currency, cost: priced ? totalMinor / scale : undefined };
}

export function metricText(metric: Metric, system: UnitSystem): string {
  const value = toDisplay(metric.value, metric.dimension, system);
  const small = value > 0 && value < 0.001;
  const formatter = new Intl.NumberFormat('en', small ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: 3 });
  const symbol = metric.unit ?? unitLabel(metric.dimension, system);
  return `${formatter.format(value)} ${symbol}`.trim();
}

export function quantityText({ packs, packUnit, quantityDimension }: Purchase, system: UnitSystem = 'metric'): string {
  if (quantityDimension) return metricText({ label: '', value: packs, dimension: quantityDimension }, system);
  const plural = packUnit === 'box' ? 'boxes' : packUnit === 'paver' ? 'pavers' : `${packUnit}s`;
  return `${packs.toLocaleString('en')} ${packs === 1 ? packUnit : plural}`;
}

export function packageDetail({ packageSize, packUnit, packs, quantityDimension }: Purchase, system: UnitSystem): string {
  if (quantityDimension) return `Loose material priced per ${unitLabel(quantityDimension, system)}`;
  const singlePackage = `${metricText(packageSize, system)} per ${packUnit}`;
  if (!packageSize.unit || packUnit === 'paver' || packUnit === 'brick') return singlePackage;
  return `${singlePackage} · ${(packs * packageSize.value).toLocaleString('en')} ${packageSize.unit} total`;
}

export function displayUnitPrice(purchase: Purchase, system: UnitSystem): number | undefined {
  if (purchase.unitPrice === undefined || !purchase.quantityDimension) return purchase.unitPrice;
  return Number((purchase.unitPrice * fromDisplay(1, purchase.quantityDimension, system)).toPrecision(12));
}
