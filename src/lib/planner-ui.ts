import { createPlan, isCurrency, isItem, MAX_LINES, samplePlan, shipment, volume, type Item, type Plan } from './cargo';
import { billingMetrics, download, element, field, format, handoffKey, message, metrics, palletResult, readItem, readPallet, readQuote, setFields } from './controls';
import { readItemsCsv, readPlanJson, validateFileSize, writeShipmentCsv } from './files';
import { encodeShipments, MAX_SAVED_SHIPMENTS, planKey, putShipment, readShipments, replaceIfUnchanged, type SavedShipment } from './shipments';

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
const calculateButton = element<HTMLButtonElement>(form, 'button[type="submit"]');
const csvButton = element<HTMLButtonElement>(document, '[data-csv]');
const jsonButton = element<HTMLButtonElement>(document, '[data-json]');
const printButton = element<HTMLButtonElement>(document, '[data-print]');
const exports = [csvButton, jsonButton, printButton];
let lastCalculated: Plan | undefined;
let revision = 0;
let storedSnapshot: string | null | undefined;
let corrupted = false;
const recoverButton = element<HTMLButtonElement>(document, '[data-recover]');
const clearSaved = element<HTMLButtonElement>(document, '[data-clear]');
const shipmentSelect = element<HTMLSelectElement>(document, '[data-shipment-select]');
const newShipment = element<HTMLButtonElement>(document, '[data-new-shipment]');
const openShipment = element<HTMLButtonElement>(document, '[data-open-shipment]');
const copyShipment = element<HTMLButtonElement>(document, '[data-copy-shipment]');
const deleteShipment = element<HTMLButtonElement>(document, '[data-delete-shipment]');
const reloadShipments = element<HTMLButtonElement>(document, '[data-reload-shipments]');
const libraryStatus = element(document, '[data-shipment-message]');
const draftStatus = element(document, '[data-shipment-draft]');
const selectionKey = 'multiweb:cargo-toolkit:editing:v2';
let savedShipments: SavedShipment[] = [];
let editorId: string | null = null;
let dirty = false;
let writing = false;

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
  setDirty(true);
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

function beforeUnload(event: BeforeUnloadEvent) {
  event.preventDefault();
}

function setDirty(value: boolean) {
  if (value !== dirty) {
    if (value) window.addEventListener('beforeunload', beforeUnload);
    else window.removeEventListener('beforeunload', beforeUnload);
  }
  dirty = value;
  renderLibraryControls();
}

function canReplaceDraft() {
  return !writing && (!dirty || window.confirm('Discard unsaved changes to this shipment?'));
}

function rememberEditor(id: string | null) {
  editorId = id;
  try { sessionStorage.setItem(selectionKey, id ?? ''); }
  catch { /* The shipment can still be opened from the saved list. */ }
}

function renderLibraryControls() {
  const selected = savedShipments.some(({ id }) => id === shipmentSelect.value);
  shipmentSelect.disabled = writing || savedShipments.length === 0;
  newShipment.disabled = writing;
  exampleButton.disabled = writing;
  calculateButton.disabled = writing;
  openShipment.disabled = writing || !selected;
  copyShipment.disabled = writing || !selected || savedShipments.length >= MAX_SAVED_SHIPMENTS;
  deleteShipment.disabled = writing || !selected;
  clearSaved.disabled = writing;
  reloadShipments.disabled = writing;
  draftStatus.textContent = dirty ? 'This shipment has unsaved changes.'
    : `${savedShipments.length} of ${MAX_SAVED_SHIPMENTS} saved shipments in this browser.`;
}

function renderLibrary(selected = editorId) {
  const placeholder = new Option(savedShipments.length ? 'Select a saved shipment' : 'No saved shipments', '');
  shipmentSelect.replaceChildren(placeholder, ...savedShipments.map(({ id, plan }) =>
    new Option(plan.title || 'Untitled shipment', id)));
  shipmentSelect.value = selected ?? '';
  renderLibraryControls();
}

function loadEditor(id: string | null, plan = createPlan()) {
  rememberEditor(id);
  writePlan(plan);
  invalidate('Enter your carton details and calculate to see your totals.');
  if (plan.items.length > 0) draw(plan);
  setDirty(false);
  renderLibrary();
  status.textContent = '';
}

type SaveResult = 'saved' | 'conflict' | 'corrupt' | 'unavailable' | 'draft';

async function commitLibrary(next: SavedShipment[] | null, allowCorrupt = false): Promise<SaveResult> {
  const expected = storedSnapshot;
  if (expected === undefined) return 'unavailable';
  if (corrupted && !allowCorrupt) return 'corrupt';
  if (writing) return 'draft';
  const serialized = next === null ? null : encodeShipments(next);
  const started = revision;
  const write = (): SaveResult => {
    if (started !== revision) return 'draft';
    return replaceIfUnchanged(localStorage, expected, serialized);
  };
  writing = true;
  renderLibraryControls();
  try {
    const locks = navigator.locks;
    const result = locks ? await locks.request(planKey, write) : write();
    if (result === 'saved') {
      storedSnapshot = serialized;
      savedShipments = next ?? [];
      corrupted = false;
      recoverButton.hidden = true;
    } else if (result === 'conflict') reloadShipments.hidden = false;
    return result;
  } catch {
    return 'unavailable';
  } finally {
    writing = false;
    renderLibraryControls();
  }
}

function failureMessage(result: Exclude<SaveResult, 'saved'>) {
  if (result === 'conflict') return 'another tab changed the saved shipments. Download a JSON backup of this result before reloading the saved list.';
  if (result === 'corrupt') return 'stored data is unreadable. Download the original data and your JSON backup before clearing saved data.';
  if (result === 'draft') return 'the current draft changed. Review it and try again.';
  return 'local storage is unavailable or full. Download a JSON backup.';
}

async function savePlan(plan: Plan, success: string) {
  const started = revision;
  const next = putShipment(savedShipments, editorId, plan);
  const result = await commitLibrary(next);
  if (result !== 'saved') return `Not saved: ${failureMessage(result)}`;
  rememberEditor(editorId ?? next[0].id);
  if (started === revision) setDirty(false);
  renderLibrary();
  return success;
}

window.addEventListener('storage', (event) => {
  if (event.storageArea === localStorage && (event.key === planKey || event.key === null) && event.newValue !== storedSnapshot) {
    reloadShipments.hidden = false;
    transferStatus.textContent = 'Saved shipments changed in another tab. Download a JSON backup of any unsaved result before reloading the list.';
  }
});

recoverButton.addEventListener('click', () => {
  if (corrupted && typeof storedSnapshot === 'string') {
    download('cargo-unreadable-storage.txt', storedSnapshot, 'text/plain;charset=utf-8');
  }
});

async function calculate() {
  if (writing || !form.reportValidity()) return;
  let plan: Plan;
  try {
    plan = readPlan();
    if (plan.items.length === 0) throw new RangeError('Add at least one carton before calculating.');
    draw(plan);
  } catch (error) {
    invalidate();
    status.textContent = message(error);
    return;
  }
  setDirty(true);
  status.textContent = 'Saving shipment…';
  try { status.textContent = await savePlan(plan, 'Shipment calculated and saved in this browser.'); }
  catch (error) { status.textContent = `Not saved: ${message(error)} Download a JSON backup.`; }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  void calculate();
});
form.addEventListener('input', () => {
  invalidate();
  setDirty(true);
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
    setDirty(true);
    target.focus();
    status.textContent = 'Carton removed.';
  }
});
addButton.addEventListener('click', () => addRow());
exampleButton.addEventListener('click', () => {
  if (!canReplaceDraft()) return;
  rememberEditor(null);
  writePlan(samplePlan());
  void calculate();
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
  input.value = '';
  if (writing) return;
  const start = ++revision;
  let plan: Plan;
  try {
    validateFileSize(file);
    const text = await file.text();
    if (start !== revision || writing) return;
    plan = type === 'json' ? readPlanJson(text) : {
      ...createPlan(), title: field(form, 'title').value.trim(), currency: field(form, 'currency').value as Plan['currency'],
      quotes: [readQuote(quoteForms[0]), readQuote(quoteForms[1])], items: readItemsCsv(text),
    };
    shipment(plan);
  } catch (error) {
    if (start === revision) transferStatus.textContent = `Import failed. ${message(error)}`;
    return;
  }
  if (!canReplaceDraft()) return;
  if (type === 'json') rememberEditor(null);
  writePlan(plan);
  draw(plan);
  setDirty(true);
  status.textContent = '';
  try { transferStatus.textContent = await savePlan(plan, 'Shipment imported and saved.'); }
  catch (error) { transferStatus.textContent = `Import is ready. ${message(error)} Download a JSON backup.`; }
}

const csvInput = element<HTMLInputElement>(document, '[data-import-csv]');
const jsonInput = element<HTMLInputElement>(document, '[data-import-json]');
csvInput.addEventListener('change', () => { void restore(csvInput, 'csv'); });
jsonInput.addEventListener('change', () => { void restore(jsonInput, 'json'); });

function readLibrary() {
  storedSnapshot = undefined;
  savedShipments = [];
  corrupted = false;
  recoverButton.hidden = true;
  reloadShipments.hidden = true;
  transferStatus.textContent = '';
  try { storedSnapshot = localStorage.getItem(planKey); }
  catch {
    transferStatus.textContent = 'Local storage is unavailable. Download JSON backups to keep your work.';
    return;
  }
  try { savedShipments = readShipments(storedSnapshot); }
  catch {
    corrupted = true;
    recoverButton.hidden = false;
    transferStatus.textContent = 'Saved data could not be read. Download the original data before clearing it. New calculations will not overwrite it.';
  }
}

function selectedShipment() {
  return savedShipments.find(({ id }) => id === shipmentSelect.value);
}

shipmentSelect.addEventListener('change', renderLibraryControls);
newShipment.addEventListener('click', () => {
  if (!canReplaceDraft()) return;
  loadEditor(null);
  libraryStatus.textContent = 'New shipment. Add cartons, then calculate and save.';
  field(form, 'title').focus();
});
openShipment.addEventListener('click', () => {
  const selected = selectedShipment();
  if (!selected || !canReplaceDraft()) return;
  loadEditor(selected.id, selected.plan);
  libraryStatus.textContent = 'Saved shipment opened.';
  field(form, 'title').focus();
});
copyShipment.addEventListener('click', async () => {
  const selected = selectedShipment();
  if (!selected || !canReplaceDraft()) return;
  const plan = { ...selected.plan, title: `${(selected.plan.title || 'Untitled shipment').slice(0, 73)} (copy)` };
  try {
    const next = putShipment(savedShipments, null, plan);
    const started = revision;
    const result = await commitLibrary(next);
    if (result === 'saved') {
      if (started === revision) loadEditor(next[0].id, plan);
      else renderLibrary();
      libraryStatus.textContent = 'Shipment duplicated.';
    } else libraryStatus.textContent = `Not duplicated: ${failureMessage(result)}`;
  } catch (error) { libraryStatus.textContent = message(error); }
});
deleteShipment.addEventListener('click', async () => {
  const selected = selectedShipment();
  if (writing || !selected) return;
  const detail = dirty && selected.id === editorId ? ' Unsaved changes to it will also be lost.' : '';
  if (!window.confirm(`Delete “${selected.plan.title || 'Untitled shipment'}” from this browser?${detail}`)) return;
  try {
    const next = savedShipments.filter(({ id }) => id !== selected.id);
    const started = revision;
    const result = await commitLibrary(next);
    if (result === 'saved') {
      if (editorId === selected.id) {
        if (started === revision) loadEditor(next[0]?.id ?? null, next[0]?.plan);
        else rememberEditor(null);
      }
      renderLibrary();
      libraryStatus.textContent = 'Shipment deleted.';
    } else libraryStatus.textContent = `Not deleted: ${failureMessage(result)}`;
  } catch (error) { libraryStatus.textContent = message(error); }
});
reloadShipments.addEventListener('click', () => {
  if (!canReplaceDraft()) return;
  const id = editorId;
  readLibrary();
  const next = savedShipments.find((entry) => entry.id === id) ?? savedShipments[0];
  loadEditor(next?.id ?? null, next?.plan);
  libraryStatus.textContent = 'Saved list reloaded.';
  newShipment.focus();
});
clearSaved.addEventListener('click', async () => {
  if (writing || !window.confirm('Clear every saved shipment in this browser and reset the planner?')) return;
  const started = revision;
  transferStatus.textContent = 'Clearing saved shipments…';
  const result = await commitLibrary(null, true);
  if (result !== 'saved') {
    transferStatus.textContent = `Not cleared: ${failureMessage(result)}`;
    return;
  }
  try { sessionStorage.removeItem(handoffKey); }
  catch { /* The saved data was already cleared. */ }
  if (started === revision) loadEditor(null);
  else {
    rememberEditor(null);
    renderLibrary();
  }
  libraryStatus.textContent = '';
  transferStatus.textContent = 'Saved shipment cleared.';
});

function initialize() {
  readLibrary();
  let selected: SavedShipment | undefined = savedShipments[0];
  let handoff: Item | undefined;
  let handoffFailed = false;
  try {
    const current = sessionStorage.getItem(selectionKey);
    if (current === '') selected = undefined;
    else if (current) selected = savedShipments.find(({ id }) => id === current) ?? selected;
    const pending = sessionStorage.getItem(handoffKey);
    if (pending) {
      const item: unknown = JSON.parse(pending);
      if (isItem(item)) handoff = item;
      sessionStorage.removeItem(handoffKey);
    }
  } catch { handoffFailed = true; }
  const plan = selected?.plan ?? createPlan();
  loadEditor(selected?.id ?? null, plan);
  if (handoffFailed) status.textContent = 'The carton could not be transferred. You can enter it here.';
  if (handoff && plan.items.length < MAX_LINES) {
    const transfer = { ...plan, items: [...plan.items, handoff] };
    writePlan(transfer);
    draw(transfer);
    setDirty(true);
    void savePlan(transfer, 'Carton added from the calculator.')
      .then((text) => { status.textContent = text; })
      .catch((error) => { status.textContent = `Not saved: ${message(error)} Download a JSON backup.`; });
  } else if (handoff) status.textContent = `Your shipment already has ${MAX_LINES} lines. Remove a carton before transferring another.`;
  form.inert = false;
  palletForm.inert = false;
}

initialize();
