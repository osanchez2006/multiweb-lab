import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const intake = process.argv[2];
if (!intake) throw new Error('Usage: node platform/economics.mjs <month.json>');
const data = JSON.parse(await readFile(intake, 'utf8'));
const registry = JSON.parse(await readFile(new URL('./registry.json', import.meta.url), 'utf8'));
const products = new Set(registry.products.map(({ slug }) => slug));
const quantities = ['pageViews', 'users', 'organicImpressions', 'organicClicks', 'toolUses', 'returningUsers',
  'adPageViews', 'adsRevenueCents', 'complementRevenueCents', 'costCents', 'maintenanceMinutes'];
assert.match(data.month, /^\d{4}-(0[1-9]|1[0-2])$/);
assert.equal(data.currency, 'EUR', 'Convert source currency to EUR with a documented exchange rate first.');
assert.ok(Array.isArray(data.rows) && data.rows.length, 'At least one monthly row is required.');
const labels = new Set();

for (const row of data.rows) {
  assert.ok(products.has(row.product), `Unknown product: ${row.product}.`);
  assert.ok(['observed', 'hypothesis'].includes(row.kind), 'Use observed or hypothesis.');
  const label = `${row.product}/${row.kind}`;
  assert.ok(!labels.has(label), `Duplicate monthly row: ${label}.`);
  labels.add(label);
  assert.ok(Array.isArray(row.references) && row.references.every((reference) => typeof reference === 'string' && reference.trim()));
  for (const field of quantities) {
    assert.ok(row[field] === null || (Number.isSafeInteger(row[field]) && row[field] >= 0), `Invalid or absent ${field} in ${label}.`);
  }
  if (quantities.some((field) => row[field] !== null)) assert.ok(row.references.length, `Record sources or assumptions for ${label}.`);
}

const money = new Intl.NumberFormat('es-ES', { style: 'currency', currency: data.currency });
const sumFields = (rows, key) => rows.length && rows.every((row) => row[key] !== null)
  ? rows.reduce((sum, row) => sum + row[key], 0) : null;
const asMoney = (value) => value === null ? 'sin datos' : money.format(value / 100);

for (const kind of ['observed', 'hypothesis']) {
  const rows = data.rows.filter((row) => row.kind === kind);
  if (!rows.length) continue;
  console.log(`\n${data.month} · ${kind === 'observed' ? 'Datos observados' : 'Hipótesis'}`);
  const output = [...rows, {
    product: 'Subtotal de productos incluidos',
    ...Object.fromEntries(quantities.map((key) => [key, sumFields(rows, key)])),
  }];
  for (const row of output) {
    const { adPageViews, adsRevenueCents, complementRevenueCents, costCents, maintenanceMinutes } = row;
    const rpm = adPageViews > 0 && adsRevenueCents !== null ? 1_000 * adsRevenueCents / adPageViews : null;
    const profit = [adsRevenueCents, complementRevenueCents, costCents].includes(null)
      ? null : adsRevenueCents + complementRevenueCents - costCents;
    console.log(`  ${row.product} · RPM ${asMoney(rpm)} · beneficio ${asMoney(profit)} · mantenimiento ${maintenanceMinutes ?? 'sin datos'} min`);
  }
}
