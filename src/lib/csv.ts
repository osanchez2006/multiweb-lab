import type { Estimate } from './estimate.ts';
import { toDisplay, unitLabel, type UnitSystem } from './units.ts';

function escapeCell(cell: string | number | undefined): string {
  const value = String(cell ?? '');
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function shoppingCsv(result: Estimate, system: UnitSystem): string {
  const rows = [
    ['Item', 'Packages', 'Package type', 'Quantity per package', 'Quantity unit', 'Price per package', 'Estimated cost', 'Currency'],
    ...result.purchases.map(({ item, packs, packUnit, packageSize, unitPrice, cost }) => [
      item, packs, packUnit, Number(toDisplay(packageSize.value, packageSize.dimension, system).toPrecision(12)),
      packageSize.unit ?? unitLabel(packageSize.dimension, system), unitPrice, cost, result.currency,
    ]),
    ['Total', '', '', '', '', '', result.cost, result.currency],
  ];
  return '\uFEFF' + rows.map((row) => row.map(escapeCell).join(',')).join('\r\n') + '\r\n';
}
