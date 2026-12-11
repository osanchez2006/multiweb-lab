import { displayUnitPrice, type Estimate } from './estimate.ts';
import { toDisplay, unitLabel, type UnitSystem } from './units.ts';

function escapeCell(cell: string | number | undefined): string {
  const raw = String(cell ?? '');
  const unsafe = typeof cell === 'string' && /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/u.test(raw.normalize('NFKC'));
  const value = unsafe ? "'" + raw : raw;
  return /[",;\t\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function encodeCsv(rows: ReadonlyArray<ReadonlyArray<string | number | undefined>>): string {
  return '\uFEFF' + rows.map((row) => row.map(escapeCell).join(',')).join('\r\n') + '\r\n';
}

export function shoppingCsv(result: Estimate, system: UnitSystem): string {
  const rows = [
    ['Item', 'Packages', 'Package type', 'Quantity per package', 'Quantity unit', 'Price per package', 'Estimated cost', 'Currency'],
    ...result.purchases.map((purchase) => {
      const { item, packs, packUnit, packageSize, quantityDimension, cost } = purchase;
      return [
        item, quantityDimension ? Number(toDisplay(packs, quantityDimension, system).toPrecision(12)) : packs, packUnit,
        quantityDimension ? 1 : Number(toDisplay(packageSize.value, packageSize.dimension, system).toPrecision(12)),
        packageSize.unit ?? unitLabel(packageSize.dimension, system), displayUnitPrice(purchase, system), cost, result.currency,
      ];
    }),
    ['Total', '', '', '', '', '', result.cost, result.currency],
  ];
  return encodeCsv(rows);
}
