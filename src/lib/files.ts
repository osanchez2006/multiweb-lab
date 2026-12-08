import { isItem, isPlan, MAX_LINES, shipment, volume, type Item, type Plan } from './cargo.ts';

const MAX_FILE = 256 * 1024;
const columns = ['sku', 'length', 'width', 'height', 'length_unit', 'weight', 'weight_unit', 'quantity'];

function needsQuote(value: string) {
  return /^\s*[=+\-@']/u.test(value.normalize('NFKC'));
}

function safeText(value: string) {
  return needsQuote(value) ? `'${value}` : value;
}

function csvCell(value: string | number) {
  return `"${String(typeof value === 'string' ? safeText(value) : value).replaceAll('"', '""')}"`;
}

export function writeShipmentCsv(plan: Plan): string {
  shipment(plan);
  const heading = [...columns, 'piece_m3', 'total_m3', 'total_kg'];
  const rows = plan.items.map((item) => {
    const line = volume(item);
    return [item.sku, item.length, item.width, item.height, item.unit, item.weight, item.weightUnit, item.quantity,
      Number(line.pieceM3.toPrecision(14)), Number(line.totalM3.toPrecision(14)), Number(line.totalKg.toPrecision(14))];
  });
  const csv = [heading, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  return '\uFEFF' + csv + '\r\n';
}

function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/u, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  let quoteClosed = false;
  const endCell = () => {
    row.push(cell);
    cell = '';
    quoteClosed = false;
  };
  const endRow = () => {
    endCell();
    if (row.some((value) => value !== '')) rows.push(row);
    if (rows.length > MAX_LINES + 1) throw new RangeError(`CSV supports up to ${MAX_LINES} lines.`);
    row = [];
  };

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character !== '"') cell += character;
      else if (text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = false;
        quoteClosed = true;
      }
    } else if (character === ',') endCell();
    else if (character === '\n' || character === '\r') {
      endRow();
      if (character === '\r' && text[index + 1] === '\n') index += 1;
    } else if (quoteClosed) throw new RangeError('Unexpected text after a quoted CSV field.');
    else if (character === '"') {
      if (cell.length > 0) throw new RangeError('Invalid quotation in CSV field.');
      quoted = true;
    } else cell += character;
  }
  if (quoted) throw new RangeError('A quoted CSV field is incomplete.');
  if (row.length || cell || quoteClosed) endRow();
  return rows;
}

function decimal(value: string) {
  const text = value.trim();
  return /^[+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/u.test(text) ? Number(text) : Number.NaN;
}

export function readItemsCsv(text: string): Item[] {
  if (text.length > MAX_FILE || new TextEncoder().encode(text).byteLength > MAX_FILE) throw new RangeError('CSV exceeds 256 KB.');
  const [header, ...rows] = parseCsv(text);
  if (!header || rows.length === 0 || !columns.every((column, index) => header[index]?.trim() === column)) {
    throw new RangeError(`Use these CSV columns in order: ${columns.join(', ')}.`);
  }
  const authored = header.length === 11 && header[8] === 'piece_m3' && header[9] === 'total_m3' && header[10] === 'total_kg';
  if (!authored && header.length !== columns.length) throw new RangeError('Unexpected CSV columns.');
  return rows.map((row, index) => {
    if (row.length !== header.length) throw new RangeError(`CSV data row ${index + 1} has the wrong number of columns.`);
    const [sku, length, width, height, unit, weight, weightUnit, quantity] = row;
    const item = {
      sku: authored && sku.startsWith("'") && needsQuote(sku.slice(1)) ? sku.slice(1) : sku,
      length: decimal(length), width: decimal(width), height: decimal(height), unit: unit.trim(),
      weight: decimal(weight), weightUnit: weightUnit.trim(), quantity: decimal(quantity),
    };
    if (!isItem(item)) throw new RangeError(`Check measurements, units and quantity in CSV data row ${index + 1}.`);
    return item;
  });
}

export function readPlanJson(text: string): Plan {
  if (text.length > MAX_FILE || new TextEncoder().encode(text).byteLength > MAX_FILE) throw new RangeError('JSON exceeds 256 KB.');
  let data: unknown;
  try { data = JSON.parse(text.replace(/^\uFEFF/u, '')); }
  catch { throw new RangeError('This file does not contain valid JSON.'); }
  if (!isPlan(data)) throw new RangeError('This is not a valid Cargo Toolkit V1 backup.');
  return copyPlan(data);
}

export function copyPlan(data: Plan): Plan {
  const { title, currency } = data;
  const items = data.items.map(({ sku, length, width, height, unit, weight, weightUnit, quantity }) =>
    ({ sku, length, width, height, unit, weight, weightUnit, quantity }));
  const quote = ({ name, basis, divisor, step, roundSides, scope, rate, baseFee }: Plan['quotes'][number]) =>
    ({ name, basis, divisor, step, roundSides, scope, rate, baseFee });
  return { version: 1, title, currency, items, quotes: [quote(data.quotes[0]), quote(data.quotes[1])] };
}

export function validateFileSize(file: File) {
  if (file.size > MAX_FILE) throw new RangeError('File exceeds 256 KB.');
}
