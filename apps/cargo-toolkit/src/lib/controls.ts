import { compareQuote, isItem, isLengthUnit, isQuote, pallet, type Item, type Quote } from './cargo';

export const planKey = 'multiweb:cargo-toolkit:plan:v1';
export const handoffKey = 'multiweb:cargo-toolkit:add-carton:v1';

export function element<T extends Element>(root: ParentNode, selector: string): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`Missing form element ${selector}`);
  return found;
}

export function field(root: ParentNode, name: string) {
  return element<HTMLInputElement | HTMLSelectElement>(root, `[name="${name}"]`);
}

function value(root: ParentNode, name: string) {
  return field(root, name).value;
}

function number(root: ParentNode, name: string) {
  return element<HTMLInputElement>(root, `[name="${name}"]`).valueAsNumber;
}

export function setFields(root: ParentNode, values: Record<string, string | number | boolean | null>) {
  for (const [name, value] of Object.entries(values)) {
    const control = root.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
    if (!control) continue;
    if (control instanceof HTMLInputElement && control.type === 'checkbox') control.checked = value === true;
    else control.value = value === null ? '' : String(value);
  }
}

export function readItem(root: ParentNode): Item {
  const item = {
    sku: root.querySelector<HTMLInputElement>('[name="sku"]')?.value.trim() ?? '',
    length: number(root, 'length'), width: number(root, 'width'), height: number(root, 'height'),
    unit: value(root, 'unit'), weight: number(root, 'weight'), weightUnit: value(root, 'weightUnit'),
    quantity: number(root, 'quantity'),
  };
  if (!isItem(item)) throw new RangeError('Check that each side is 0.1–6,000 cm and gross weight is 0–100,000 kg or equivalents. Quantity must be a whole number from 1 to 100,000.');
  return item;
}

export function readQuote(root: ParentNode): Quote {
  const quote = {
    name: root.querySelector<HTMLInputElement>('[name="name"]')?.value.trim() ?? 'Billing estimate',
    basis: value(root, 'basis'), divisor: number(root, 'divisor'), step: number(root, 'step'),
    roundSides: element<HTMLInputElement>(root, '[name="roundSides"]').checked, scope: value(root, 'scope'),
    rate: root.querySelector<HTMLInputElement>('[name="rate"]')?.value ? number(root, 'rate') : null,
    baseFee: root.querySelector<HTMLInputElement>('[name="baseFee"]') ? number(root, 'baseFee') : 0,
  };
  if (!isQuote(quote)) throw new RangeError('Check the divisor, optional price, base fee and weight increment. Use 0 for no rounding, or an increment of 0.001–1,000.');
  return quote;
}

export function readPallet(root: ParentNode, item: Item) {
  const unit = value(root, 'deckUnit');
  if (!isLengthUnit(unit)) throw new RangeError('Select a pallet dimension unit.');
  return pallet(item, {
    length: number(root, 'deckLength'), width: number(root, 'deckWidth'), deckHeight: number(root, 'deckHeight'),
    maxHeight: number(root, 'maxHeight'), unit, payloadKg: value(root, 'payloadKg') ? number(root, 'payloadKg') : null,
  });
}

const formatter = new Intl.NumberFormat('en', { maximumSignificantDigits: 9 });
export const format = (value: number) => formatter.format(value);

export function metrics(entries: [label: string, value: string][]) {
  const list = document.createElement('dl');
  list.className = 'metrics';
  for (const [label, value] of entries) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = label;
    detail.textContent = value;
    row.append(term, detail);
    list.append(row);
  }
  return list;
}

export function billingMetrics(result: ReturnType<typeof compareQuote>, price: string): [string, string][] {
  const { actual, dimensional, chargeable, unit } = result;
  return [['Actual weight', `${format(actual)} ${unit}`], ['Dimensional weight', `${format(dimensional)} ${unit}`],
    ['Chargeable weight', `${format(chargeable)} ${unit}`], ['Cost estimate', price]];
}

export function palletResult(result: ReturnType<typeof pallet>) {
  const summary = metrics([
    ['Cartons per layer', format(result.perLayer)], ['Layers within height', format(result.layers)],
    ['Cartons per pallet', format(result.capacity)], ['Pallets needed', result.pallets === null ? 'No fit' : format(result.pallets)],
    ['Deck area covered by a full layer', `${format(result.occupancy * 100)}%`],
    ['Carton orientation', result.useRotated ? 'Turned 90°' : 'As entered'],
  ]);
  const figure = document.createElement('div');
  figure.className = 'pallet-diagram';
  figure.setAttribute('aria-hidden', 'true');
  figure.style.aspectRatio = String(result.length / result.width);
  if (!result.perLayer || result.perLayer > 160 || !result.layers || !result.capacity) return [summary];
  const grid = document.createElement('div');
  grid.className = 'pallet-grid';
  grid.style.gridTemplateColumns = `repeat(${result.columns}, minmax(0, 1fr))`;
  grid.style.gridTemplateRows = `repeat(${result.rows}, minmax(0, 1fr))`;
  grid.style.width = `${100 * result.columns * result.gridLength / result.length}%`;
  grid.style.height = `${100 * result.rows * result.gridWidth / result.width}%`;
  for (let index = 0; index < result.perLayer; index += 1) grid.append(document.createElement('span'));
  figure.append(grid);
  return [summary, figure];
}

export function download(name: string, text: string, contentType: string) {
  const url = URL.createObjectURL(new Blob([text], { type: contentType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const message = (error: unknown) => error instanceof Error ? error.message : 'Check your entries.';
