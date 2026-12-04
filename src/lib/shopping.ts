import { encodeCsv } from './csv.ts';
import { estimate, metricText, moneyFormatter, packageDetail, quantityText, type Purchase } from './estimate.ts';
import type { Project } from './projects.ts';
import { currencyScale, priceInMinor } from './quantities.ts';
import type { Currency } from './tools.ts';
import { toDisplay, unitLabel } from './units.ts';

export type PurchaseMark = { bought: boolean; checkedQuantity?: number; reviewPurchase?: true };
export type ManualMaterial = PurchaseMark & {
  id: string; name: string; zoneId: string | null; quantity: number; unit: string;
  currency: Currency; price: number | null;
};
export type PurchaseEdit = PurchaseMark & { id: string; productCode: string; price: number | null };
type ShoppingBase = {
  id: string; name: string; zoneId: string | null; currency: Currency;
  price: number | undefined; cost: bigint | undefined; bought: boolean; quantity: number; reviewPurchase: boolean;
};
export type ShoppingLine = ShoppingBase & (
  { kind: 'manual'; unit: string } |
  { kind: 'estimated'; purchase: Purchase; productCode: string; estimateName: string }
);
export type ShoppingGroup = { key: string; lines: ShoppingLine[]; quantity: number; known: bigint; missing: number };
export type ShoppingFilter = { zone: string; pendingOnly: boolean };

function costMinor(quantity: number, price: number | undefined, currency: Currency): bigint | undefined {
  if (price === undefined) return undefined;
  const minor = priceInMinor(quantity * price, currencyScale(currency));
  return Number.isSafeInteger(minor) ? BigInt(minor) : undefined;
}

export function sameQuantity(first: number, second: number): boolean {
  if (first === second) return true;
  if (Number.isInteger(first) && Number.isInteger(second)) return false;
  return Math.abs(first - second) <= 8 * Number.EPSILON * Math.max(first, second);
}

function purchaseStatus(mark: PurchaseMark | undefined, quantity: number) {
  const bought = Boolean(mark?.bought && mark.checkedQuantity !== undefined && sameQuantity(mark.checkedQuantity, quantity));
  return { bought, reviewPurchase: !bought && Boolean(mark?.bought || mark?.reviewPurchase) };
}

export function sameShoppingItem(current: ShoppingLine, previous: ShoppingLine): boolean {
  if (!sameQuantity(current.quantity, previous.quantity) || current.id !== previous.id) return false;
  if (current.kind === 'manual' && previous.kind === 'manual') {
    return current.name === previous.name && current.unit === previous.unit;
  }
  return current.kind === 'estimated' && previous.kind === 'estimated' && current.productCode === previous.productCode;
}

export function estimatedMaterials(project: Pick<Project, 'estimates'>) {
  return project.estimates.flatMap((saved) =>
    estimate(saved.tool, saved.values, saved.currency).purchases.map((purchase, index) => ({
      id: [saved.id, index, purchase.packUnit, purchase.packageSize.dimension, purchase.packageSize.value, purchase.spec ?? '-'].join(':'),
      saved, purchase,
    })));
}

export function shoppingLines(project: Project): ShoppingLine[] {
  const edits = new Map(project.purchaseEdits.map((edit) => [edit.id, edit]));
  const automatic = estimatedMaterials(project).map(({ id, saved, purchase }): ShoppingLine => {
    const edit = edits.get(id);
    const price = edit?.price ?? purchase.unitPrice;
    return {
      kind: 'estimated', id, name: purchase.item, currency: saved.currency, zoneId: saved.zoneId,
      purchase, estimateName: saved.name, productCode: edit?.productCode ?? '', price, ...purchaseStatus(edit, purchase.packs),
      quantity: purchase.packs, cost: costMinor(purchase.packs, price, saved.currency),
    };
  });
  return [...automatic, ...project.manualMaterials.map((material): ShoppingLine => ({
    ...material, kind: 'manual', price: material.price ?? undefined, ...purchaseStatus(material, material.quantity),
    cost: costMinor(material.quantity, material.price ?? undefined, material.currency),
  }))];
}

function shoppingKey(line: ShoppingLine): string {
  if (line.kind === 'manual' || !line.productCode) return line.id;
  const p = line.purchase;
  return JSON.stringify([line.productCode, line.name, line.currency, p.packUnit,
    p.packageSize.dimension, Number(p.packageSize.value.toPrecision(12)), p.packageSize.unit, p.spec]);
}

export function groupShopping(lines: ShoppingLine[], filter: ShoppingFilter): ShoppingGroup[] {
  const groups = new Map<string, ShoppingGroup>();
  for (const line of lines) {
    if ((filter.zone !== '*' && (line.zoneId ?? '') !== filter.zone) || (filter.pendingOnly && line.bought)) continue;
    const key = shoppingKey(line);
    let group = groups.get(key);
    if (!group) {
      group = { key, lines: [], quantity: 0, known: 0n, missing: 0 };
      groups.set(key, group);
    }
    group.lines.push(line);
    group.quantity += line.quantity;
    group.known += line.cost ?? 0n;
    if (line.cost === undefined) group.missing++;
  }
  return [...groups.values()];
}

export function shoppingTotals(groups: ShoppingGroup[]) {
  const totals = new Map<Currency, { known: bigint; missing: number }>();
  for (const group of groups) {
    const { currency } = group.lines[0];
    const total = totals.get(currency) ?? { known: 0n, missing: 0 };
    total.known += group.known;
    total.missing += group.missing;
    totals.set(currency, total);
  }
  return totals;
}

export function shoppingQuantity(group: ShoppingGroup, units: Project['units']): string {
  const line = group.lines[0];
  if (line.kind === 'manual') {
    return `${group.quantity.toLocaleString('en', { maximumFractionDigits: 3 })} ${line.unit}`;
  }
  return quantityText({ ...line.purchase, packs: group.quantity }, units);
}

export function shoppingDescription(line: ShoppingLine, units: Project['units']): string {
  return line.kind === 'estimated' ? packageDetail(line.purchase, units) : 'Manual material';
}

function fraction(value: bigint, currency: Currency): { integer: bigint; digits: string } {
  const scale = currencyScale(currency);
  return { integer: value / BigInt(scale), digits: (value % BigInt(scale)).toString().padStart(String(scale).length - 1, '0') };
}

export function formatMinor(value: bigint, currency: Currency): string {
  const { integer, digits } = fraction(value, currency);
  return moneyFormatter(currency).formatToParts(integer).map((part) => part.type === 'fraction' ? digits : part.value).join('');
}

function decimalMinor(value: bigint, currency: Currency): string {
  const { integer, digits } = fraction(value, currency);
  return currencyScale(currency) === 1 ? integer.toString() : `${integer}.${digits}`;
}

export function shoppingZone(project: Project, zoneId: string | null): string {
  return project.zones.find(({ id }) => id === zoneId)?.name ?? 'Unassigned';
}

export function filterShoppingCsv(project: Project, groups: ShoppingGroup[]): string {
  const rows: Array<Array<string | number | undefined>> = [
    ['Material', 'Quantity', 'Unit', 'Package details', 'Product reference', 'Rooms or zones', 'Purchased',
      'Known cost', 'Currency', 'Lines without a price'],
  ];
  for (const group of groups) {
    const line = group.lines[0];
    const dimension = line.kind === 'estimated' ? line.purchase.quantityDimension : undefined;
    const unit = line.kind === 'manual' ? line.unit
      : dimension ? unitLabel(dimension, project.units) : line.purchase.packUnit;
    const quantity = dimension ? toDisplay(group.quantity, dimension, project.units) : group.quantity;
    const bought = group.lines.filter((item) => item.bought).length;
    const review = group.lines.some((item) => item.reviewPurchase);
    rows.push([
      line.name, Number(quantity.toPrecision(12)), unit,
      line.kind === 'estimated' && !dimension ? metricText(line.purchase.packageSize, project.units) : undefined,
      line.kind === 'estimated' ? line.productCode : undefined,
      Array.from(new Set(group.lines.map(({ zoneId }) => shoppingZone(project, zoneId)))).join(' / '),
      review ? (bought ? 'Partial — review purchase' : 'No — review purchase')
        : bought === 0 ? 'No' : bought === group.lines.length ? 'Yes' : 'Partial',
      group.missing < group.lines.length ? decimalMinor(group.known, line.currency) : undefined, line.currency, group.missing,
    ]);
  }
  for (const [currency, total] of shoppingTotals(groups)) {
    rows.push(['Known subtotal', undefined, undefined, undefined, undefined, undefined, undefined,
      decimalMinor(total.known, currency), currency, total.missing]);
  }
  return encodeCsv(rows);
}
