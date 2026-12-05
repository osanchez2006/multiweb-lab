import { createPlan, isCurrency, isItem, MAX_LINES, samplePlan, shipment, volume, type Item, type Plan } from './cargo';
import { billingMetrics, download, element, field, format, handoffKey, message, metrics, palletResult, planKey, readItem, readPallet, readQuote, setFields } from './controls';
import { readItemsCsv, readPlanJson, validateFileSize, writeShipmentCsv } from './files';

const form = element<HTMLFormElement>(document, '[data-planner]');
const items = element(form, '[data-items]');
const tpl = element<HTMLTemplateElement>(document, '[data-item-template]');
const quoteForms = [...form.querySelectorAll('[data-quote]')];
const status = element(form, '[data-message]');
const transferStatus = element(document, '[data-transfer-message]');
const results = element(document, '.planner section [data-result]');
const palletForm = element<HTMLFormElement>(document, '[data-pallet-form]');
const palletSelect = element<HTMLSelectElement>(palletForm, '[name="palletItem"]');
const palletStatus = element(palletForm, '[data-message]');
const palletResults = element(palletForm, '[data-result]');
const addButton = element<HTMLButtonElement>(form, '[data-add]');
const exampleButton = element<HTMLButtonElement>(form, '[data-example]');
const csvButton = element<HTMLButtonElement>(document, '[data-csv]');
const jsonButton = element<HTMLButtonElement>(document, '[data-json]');
const printButton = element<HTMLButtonElement>(document, '[data-print]');
const exports = [csvButton, jsonButton, printButton];
let lastCalculated: Plan | undefined;
let revision = 0;
let storedSnapshot: string | null | undefined;
let corrupted = false;
const recoverButton = element<HTMLButtonElement>(document, '[data-recover]');

const rows = () => [...items.querySelectorAll<HTMLFieldSetElement>('[data-item]')];

function labelRows() {
  const cartonRows = rows();
  addButton.disabled = cartonRows.length >= MAX_LINES;
  cartonRows.forEach((row, index) => {
    element(row, 'legend').textContent = `Carton ${index + 1}`;
    element(row, '[data-duplicate]').setAttribute('aria-label', `Duplicate carton ${index + 1}`);
    element(row, '[data-remove]').setAttribute('aria-label', `Remove carton ${index + 1}`);
  });
}

function setCurrentRows(items: Item[]) {
  const fragment = document.createDocumentFragment();
  for (const item of items) {
    const row = tpl.content.cloneNode(true) as DocumentFragment;
    setFields(row, { ...item });
    fragment.append(row);
  }
  return fragment;
}

function addRow(current?: HTMLFieldSetElement) {
  if (rows().length >= MAX_LINES) {
    status.textContent = `The shipment supports up to ${MAX_LINES} carton lines.`;
    return;
  }
  const fragment = tpl.content.cloneNode(true) as DocumentFragment;
  const row = element<HTMLFieldSetElement>(fragment, '[data-item]');
  if (current) {
    for (const control of row.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select')) {
      control.value = field(current, control.name).value;
    }
    current.after(fragment);
  } else items.append(fragment);
  labelRows();
  invalidate();
  element<HTMLInputElement>(row, 'input').focus();
  status.textContent = current ? 'Carton duplicated.' : 'Carton added.';
}

function writePlan(plan: Plan) {
  revision += 1;
  setFields(form, { title: plan.title, currency: plan.currency });
  quoteForms.forEach((root, index) => setFields(root, { ...plan.quotes[index] }));
  items.replaceChildren(setCurrentRows(plan.items));
  if (plan.items.length === 0) items.append(tpl.content.cloneNode(true));
  labelRows();
}

function readPlan(): Plan {
  const currency = field(form, 'currency').value;
  if (!isCurrency(currency)) throw new RangeError('Select a quote currency.');
  const parsedItems = rows().map((row, index) => {
    try { return readItem(row); }
    catch (error) { throw new RangeError(`Carton ${index + 1}. ${message(error)}`); }
  });
  return { version: 1, title: field(form, 'title').value.trim(), currency, items: parsedItems,
    quotes: [readQuote(quoteForms[0]), readQuote(quoteForms[1])] };
}

function clearPallet() {
  palletSelect.replaceChildren(new Option('Calculate a shipment first', ''));
  palletResults.replaceChildren();
  delete palletForm.dataset.ready;
  palletStatus.textContent = '';
}

function invalidate(text = 'Calculate and save to update the shipment summary.') {
  revision += 1;
  lastCalculated = undefined;
  for (const button of exports) button.disabled = true;
  results.textContent = text;
  clearPallet();
}

function draw(plan: Plan) {
  const totals = shipment(plan);
  const heading = document.createElement('h3');
  heading.textContent = plan.title || 'Untitled shipment';
  results.replaceChildren(heading, metrics([
    ['Cartons', format(totals.cartons)], ['Volume', `${format(totals.m3)} m³`],
    ['Volume in cubic feet', `${format(totals.m3 / 0.028316846592)} ft³`], ['Gross weight', `${format(totals.kg)} kg`],
  ]));
  const money = new Intl.NumberFormat('en', { style: 'currency', currency: plan.currency, currencyDisplay: 'code' });
  const costs = document.createElement('div');
  costs.className = 'quotes';
  totals.quotes.forEach((result, index) => {
    const quote = plan.quotes[index];
    const group = document.createElement('section');
    const label = document.createElement('h3');
    label.textContent = quote.name || `Option ${index + 1}`;
    const assumption = document.createElement('p');
    assumption.className = 'muted';
    assumption.textContent = `Divisor ${format(quote.divisor)} ${quote.basis === 'metric' ? 'cm³/kg' : 'in³/lb'} · ${quote.scope === 'piece' ? 'Per carton' : 'Whole shipment'} · ${quote.step ? `Round up by ${format(quote.step)} ${result.unit}` : 'No weight rounding'}${quote.roundSides ? ' · Sides rounded up' : ''}`;
    const price = result.estimate === null ? 'Rate needed' : money.format(result.estimate);
    group.append(label, assumption, metrics(billingMetrics(result, price)));
    if (quote.rate !== null) {
      const inputs = document.createElement('p');
      inputs.className = 'muted';
      inputs.textContent = `Rate ${plan.currency} ${format(quote.rate)}/${result.unit} · base fee ${money.format(quote.baseFee)}`;
      group.append(inputs);
    }
    costs.append(group);
  });
  const [first, second] = totals.quotes.map((quote) => quote.estimate);
  if (first !== null && second !== null) {
    const comparison = document.createElement('p');
    comparison.className = 'comparison';
    const lower = first < second ? 0 : 1;
    comparison.textContent = money.format(first) === money.format(second) ? 'Both estimates are equal at currency precision.'
      : `${plan.quotes[lower].name || `Option ${lower + 1}`} has the lower estimate using the entered assumptions.`;
    costs.append(comparison);
  }
  results.append(costs);

  const headingCartons = document.createElement('h3');
  headingCartons.textContent = 'Carton breakdown';
  const breakdown = document.createElement('ul');
  breakdown.className = 'breakdown';
  plan.items.forEach((item, index) => {
    const line = volume(item);
    const entry = document.createElement('li');
    entry.textContent = `${item.sku || `Carton ${index + 1}`} · ${format(item.quantity)} × ${format(item.length)} × ${format(item.width)} × ${format(item.height)} ${item.unit} · ${format(line.totalM3)} m³ · ${format(line.totalKg)} kg gross`;
    breakdown.append(entry);
  });
  results.append(headingCartons, breakdown);
  const pricingNote = document.createElement('p');
  pricingNote.className = 'muted';
  pricingNote.textContent = 'Cost estimates use the entered rate and base fee. Confirm carrier rules, taxes and other charges separately.';
  results.append(pricingNote);

  const selection = palletSelect.value;
  palletSelect.replaceChildren(...plan.items.map((item, index) => new Option(`${index + 1}. ${item.sku || 'Carton'}`, String(index))));
  if (selection && plan.items[Number(selection)]) palletSelect.value = selection;
  palletResults.replaceChildren();
  delete palletForm.dataset.ready;
  palletStatus.textContent = '';
  lastCalculated = plan;
  for (const button of exports) button.disabled = false;
}

function save(plan: Plan): 'saved' | 'conflict' | 'corrupt' | 'unavailable' {
  try {
    if (storedSnapshot === undefined) return 'unavailable';
    if (localStorage.getItem(planKey) !== storedSnapshot) return 'conflict';
    if (corrupted) return 'corrupt';
    const serialized = JSON.stringify(plan);
    localStorage.setItem(planKey, serialized);
    storedSnapshot = serialized;
    return 'saved';
  } catch { return 'unavailable'; }
}

function saveMessage(plan: Plan, success: string) {
  const result = save(plan);
  if (result === 'saved') return success;
  if (result === 'conflict') return 'Not saved: another tab changed the stored shipment. Download a JSON backup of this result before reloading.';
  if (result === 'corrupt') return 'Not saved: stored data is unreadable. Download the original data and your JSON backup before clearing saved data.';
  return 'Not saved: local storage is unavailable. Download a JSON backup.';
}

window.addEventListener('storage', (event) => {
  if ((event.key === planKey || event.key === null) && event.newValue !== storedSnapshot) {
    transferStatus.textContent = 'Stored shipment changed in another tab. Save a JSON backup of your current result before reloading.';
  }
});

recoverButton.addEventListener('click', () => {
  if (corrupted && typeof storedSnapshot === 'string') {
    download('cargo-unreadable-storage.txt', storedSnapshot, 'text/plain;charset=utf-8');
  }
});

function calculate() {
  if (!form.reportValidity()) return;
  try {
    const plan = readPlan();
    if (plan.items.length === 0) throw new RangeError('Add at least one carton before calculating.');
    draw(plan);
    status.textContent = saveMessage(plan, 'Shipment calculated and saved in this browser.');
  } catch (error) {
    invalidate();
    status.textContent = message(error);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  calculate();
});
form.addEventListener('input', () => {
  invalidate();
  status.textContent = '';
});
form.addEventListener('invalid', (event) => {
  const details = (event.target as HTMLElement).closest('details');
  if (details) details.open = true;
}, true);
items.addEventListener('click', (event) => {
  if (!(event.target instanceof HTMLButtonElement)) return;
  const row = event.target.closest<HTMLFieldSetElement>('[data-item]');
  if (!row) return;
  if (event.target.hasAttribute('data-duplicate')) addRow(row);
  if (event.target.hasAttribute('data-remove')) {
    const target = row.nextElementSibling?.querySelector('input') ?? row.previousElementSibling?.querySelector('input') ?? addButton;
    row.remove();
    labelRows();
    invalidate();
    target.focus();
    status.textContent = 'Carton removed.';
  }
});
addButton.addEventListener('click', () => addRow());
exampleButton.addEventListener('click', () => {
  writePlan(samplePlan());
  calculate();
});
palletForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const carton = palletSelect.value && lastCalculated?.items[Number(palletSelect.value)];
  if (!carton) {
    palletStatus.textContent = 'Calculate the shipment before selecting a carton.';
    return;
  }
  try {
    palletResults.replaceChildren(...palletResult(readPallet(palletForm, carton)));
    palletForm.dataset.ready = 'true';
    palletStatus.textContent = 'Pallet estimate updated.';
  } catch (error) {
    palletResults.replaceChildren();
    delete palletForm.dataset.ready;
    palletStatus.textContent = message(error);
  }
});
palletForm.addEventListener('input', () => {
  palletResults.replaceChildren();
  delete palletForm.dataset.ready;
  palletStatus.textContent = 'Calculate again to use the current pallet settings.';
});
csvButton.addEventListener('click', () => {
  if (lastCalculated) download('cargo-shipment.csv', writeShipmentCsv(lastCalculated), 'text/csv;charset=utf-8');
});
jsonButton.addEventListener('click', () => {
  if (lastCalculated) download('cargo-shipment.json', JSON.stringify(lastCalculated, null, 2), 'application/json');
});
printButton.addEventListener('click', () => window.print());

async function restore(input: HTMLInputElement, type: 'csv' | 'json') {
  const file = input.files?.[0];
  if (!file) return;
  const start = ++revision;
  input.value = '';
  try {
    validateFileSize(file);
    const text = await file.text();
    if (start !== revision) return;
    const plan = type === 'json' ? readPlanJson(text) : {
      ...createPlan(), title: field(form, 'title').value.trim(), currency: field(form, 'currency').value as Plan['currency'],
      quotes: [readQuote(quoteForms[0]), readQuote(quoteForms[1])] as Plan['quotes'], items: readItemsCsv(text),
    };
    shipment(plan);
    writePlan(plan);
    if (plan.items.length > 0) draw(plan);
    else invalidate('This backup has no cartons. Add a carton to start.');
    status.textContent = '';
    transferStatus.textContent = saveMessage(plan, 'Shipment imported and saved.');
  } catch (error) {
    if (start === revision) transferStatus.textContent = `Import failed. ${message(error)}`;
  }
}

const csvInput = element<HTMLInputElement>(document, '[data-import-csv]');
const jsonInput = element<HTMLInputElement>(document, '[data-import-json]');
csvInput.addEventListener('change', () => { void restore(csvInput, 'csv'); });
jsonInput.addEventListener('change', () => { void restore(jsonInput, 'json'); });
element(document, '[data-clear]').addEventListener('click', () => {
  if (!window.confirm('Clear the saved shipment in this browser and reset the planner?')) return;
  try {
    if (storedSnapshot === undefined || localStorage.getItem(planKey) !== storedSnapshot) {
      transferStatus.textContent = 'Not cleared: stored data changed or could not be read. Download a JSON backup and reload before clearing.';
      return;
    }
    localStorage.removeItem(planKey);
    storedSnapshot = null;
    corrupted = false;
    recoverButton.hidden = true;
    sessionStorage.removeItem(handoffKey);
    writePlan(createPlan());
    invalidate('Add your carton details and calculate to see your totals.');
    status.textContent = '';
    transferStatus.textContent = 'Saved shipment cleared.';
  } catch {
    transferStatus.textContent = 'This browser blocked access to storage. You can clear the site’s data in your browser settings.';
  }
});

function initialize() {
  let plan = createPlan();
  let handoff: Item | undefined;
  try {
    storedSnapshot = localStorage.getItem(planKey);
    if (storedSnapshot !== null) {
      try { plan = readPlanJson(storedSnapshot); }
      catch {
        corrupted = true;
        recoverButton.hidden = false;
        transferStatus.textContent = 'Saved data could not be read. Download the original data before clearing it. New calculations will not overwrite it.';
      }
    }
  } catch { transferStatus.textContent = 'Local storage is unavailable. Download JSON backups to keep your work.'; }
  try {
    const pending = sessionStorage.getItem(handoffKey);
    if (pending) {
      const item: unknown = JSON.parse(pending);
      if (isItem(item)) handoff = item;
      sessionStorage.removeItem(handoffKey);
    }
  } catch { status.textContent = 'The carton could not be transferred. You can enter it here.'; }
  const full = plan.items.length >= MAX_LINES;
  if (handoff && !full) plan.items.push(handoff);
  writePlan(plan);
  if (plan.items.length > 0) draw(plan);
  if (handoff && !full) status.textContent = saveMessage(plan, 'Carton added from the calculator.');
  if (handoff && full) status.textContent = `Your shipment already has ${MAX_LINES} lines. Remove a carton before transferring another.`;
  form.inert = false;
  palletForm.inert = false;
}

initialize();
