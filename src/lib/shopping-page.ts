import { downloadFile } from './download.ts';
import {
  assertCurrentMaterial, ProjectError, purchaseUpdateMessage, recordPurchasedQuantity, saveManualMaterial, savePurchaseEdit,
  setPurchased, type Project,
} from './projects.ts';
import {
  filterShoppingCsv, formatMinor, groupShopping, shoppingDescription, shoppingLines, shoppingQuantity,
  shoppingTotals, shoppingZone, type ShoppingGroup, type ShoppingLine,
} from './shopping.ts';
import type { Currency } from './tools.ts';
import { ui } from './ui.ts';
import { fromDisplay, inputNumber, unitLabel } from './units.ts';

type Mutate = (message: string | (() => string), change: (project: Project) => void, showProblem?: (problem: unknown) => void) => boolean;

export function mountShopping(root: HTMLElement, mutate: Mutate) {
  const get = <T extends HTMLElement = HTMLElement>(key: string) => root.querySelector<T>(`[data-${key}]`)!;
  const zone = get<HTMLSelectElement>('shopping-zone');
  const status = get<HTMLSelectElement>('shopping-status');
  const dialog = get<HTMLDialogElement>('shopping-dialog');
  const form = get<HTMLFormElement>('shopping-form');
  const heading = root.querySelector('h2')!;
  const price = form.elements.namedItem('price') as HTMLInputElement;
  const dialogError = get('shopping-error');
  const progressDialog = get<HTMLDialogElement>('progress-dialog');
  const progressValue = get<HTMLInputElement>('progress-value');
  const progressError = get('progress-error');
  let project: Project;
  let edit: ShoppingLine | undefined;
  let editorUnits: Project['units'];
  let progress: { line: ShoppingLine; units: Project['units'] } | undefined;
  let editedPrice = false;
  let groups: ShoppingGroup[] = [];

  function showError(problem: unknown) {
    dialogError.hidden = false;
    dialogError.textContent = problem instanceof ProjectError ? problem.message : 'The material could not be saved.';
  }

  function controls(node: HTMLElement, enabled: boolean) {
    node.hidden = !enabled;
    node.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select').forEach((input) => { input.disabled = !enabled; });
  }

  function openEditor(line?: ShoppingLine) {
    edit = line;
    editorUnits = project.units;
    editedPrice = false;
    form.reset();
    dialogError.hidden = true;
    const automatic = line?.kind === 'estimated';
    const set = (key: string, value: string) => { (form.elements.namedItem(key) as HTMLInputElement).value = value; };
    const selectZone = form.elements.namedItem('zone') as HTMLSelectElement;
    selectZone.replaceChildren(new Option('Unassigned', ''), ...project.zones.map(({ name, id }) => new Option(name, id)));
    root.querySelectorAll<HTMLElement>('[data-manual-only]').forEach((node) => controls(node, !automatic));
    controls(get('estimated-only'), automatic);
    get('shopping-title').textContent = line ? `Edit ${line.name}` : 'Add material';
    get('shopping-price-label').textContent = 'Price per purchase unit (optional)';
    price.max = '1000000';
    price.placeholder = '';
    if (automatic) {
      const dim = line.purchase.quantityDimension;
      const factor = dim ? fromDisplay(1, dim, editorUnits) : 1;
      const unit = dim ? unitLabel(dim, editorUnits) : line.purchase.packUnit;
      get('shopping-price-label').textContent = `Override price (${line.currency} per ${unit})`;
      set('product', line.productCode);
      price.max = String(1_000_000 * factor);
      const override = project.purchaseEdits.find(({ id }) => id === line.id)?.price;
      if (override !== null && override !== undefined) set('price', String(Number((override * factor).toPrecision(12))));
      if (line.purchase.unitPrice !== undefined) price.placeholder = `Estimate: ${Number((line.purchase.unitPrice * factor).toPrecision(6))}`;
    } else {
      set('zone', line ? line.zoneId ?? '' : (zone.value === '*' ? '' : zone.value));
      set('currency', line?.currency ?? project.currency);
      if (line?.kind === 'manual') {
        set('name', line.name);
        set('quantity', String(line.quantity));
        set('unit', line.unit);
        if (line.price !== undefined) set('price', String(line.price));
      }
    }
    dialog.showModal();
  }

  function openProgress(line: ShoppingLine) {
    const units = project.units;
    progress = { line, units };
    const dimension = line.kind === 'estimated' ? line.purchase.quantityDimension : undefined;
    const unit = line.kind === 'manual' ? line.unit : dimension ? unitLabel(dimension, units) : line.purchase.packUnit;
    progressValue.step = line.kind === 'estimated' && !dimension ? '1' : 'any';
    progressValue.inputMode = progressValue.step === '1' ? 'numeric' : 'decimal';
    progressValue.value = dimension ? inputNumber(line.purchasedQuantity, dimension, units) : String(line.purchasedQuantity);
    progressError.hidden = true;
    get('progress-title').textContent = `Record purchase · ${line.name}`;
    get('progress-label').textContent = `Purchased quantity (${unit})`;
    const needed = shoppingQuantity(line, line.quantity, units);
    const maximum = Math.max(line.quantity, line.purchasedQuantity);
    const limit = dimension ? inputNumber(maximum, dimension, units) : String(maximum);
    get('progress-help').textContent = `Planned: ${needed}. Enter a quantity from 0 to ${limit} ${unit}. Zero clears the recorded amount.`;
    progressDialog.showModal();
  }

  function renderGroup(group: ShoppingGroup): HTMLLIElement {
    const first = group.lines[0];
    const row = ui('li', undefined, 'shopping-item');
    const header = ui('div', undefined, 'shopping-heading');
    const check = ui('input');
    check.type = 'checkbox';
    check.checked = group.lines.every((line) => line.bought);
    check.indeterminate = group.purchasedQuantity > 0 && !check.checked;
    const reference = first.kind === 'estimated' ? first.productCode : '';
    const places = [...new Set(group.lines.map(({ zoneId }) => shoppingZone(project, zoneId)))];
    check.setAttribute('aria-label', `Purchased ${first.name}${reference ? ' ' + reference : ''} · ${places.join(', ')}`);
    check.addEventListener('change', () => {
      const checked = check.checked;
      const updated = mutate(checked ? 'Marked purchased.' : 'Marked pending.',
        (entry) => setPurchased(entry, group.lines, checked));
      if (updated) heading.focus();
      else {
        check.checked = group.lines.every((line) => line.bought);
        check.indeterminate = group.purchasedQuantity > 0 && !check.checked;
      }
    });
    header.append(ui('strong', first.name), ui('span', shoppingQuantity(first, group.quantity, project.units), 'shopping-quantity'), check);
    const description = [shoppingDescription(first, group.quantity, project.units), reference, places.join(', ')].filter(Boolean).join(' · ');
    const lineCost = group.missing === group.lines.length ? 'Price needed'
      : formatMinor(group.known, first.currency) + (group.missing ? ' known · some prices needed' : '');
    const state = check.checked ? 'Purchased' : check.indeterminate ? 'Partly purchased' : 'Pending';
    row.append(header, ui('p', description, 'project-meta'), ui('p', `${lineCost} · ${state}`, 'project-meta'));
    if (group.purchasedQuantity > 0) {
      const purchased = shoppingQuantity(first, group.purchasedQuantity, project.units);
      const pending = shoppingQuantity(first, group.pendingQuantity, project.units);
      row.append(ui('p', `${purchased} purchased · ${pending} pending`, 'project-meta'));
    }
    if (group.lines.some((line) => line.reviewPurchase)) {
      row.append(ui('p', 'Review the previous purchase mark against the current quantity and product.', 'project-meta'));
    }
    const actions = ui('div', undefined, 'project-toolbar shopping-controls');
    for (const line of group.lines) {
      const editLabel = line.kind === 'manual' ? 'Edit material' : `Edit ${line.estimateName}`;
      const button = ui('button', editLabel, 'button button-quiet');
      button.type = 'button';
      button.addEventListener('click', () => openEditor(line));
      const record = ui('button', 'Record purchase', 'button button-quiet');
      record.type = 'button';
      const label = line.kind === 'estimated' ? line.estimateName : line.name;
      record.setAttribute('aria-label', `Record purchase for ${label}`);
      record.addEventListener('click', () => openProgress(line));
      actions.append(button, record);
    }
    if (first.kind === 'manual') {
      const remove = ui('button', 'Remove material', 'button button-quiet');
      remove.type = 'button';
      remove.addEventListener('click', () => {
        if (!window.confirm(`Remove “${first.name}” from the shopping list?`)) return;
        if (mutate('Material removed.', (entry) => {
          entry.manualMaterials = entry.manualMaterials.filter(({ id }) => id !== first.id);
        })) heading.focus();
      });
      actions.append(remove);
    }
    row.append(actions);
    return row;
  }

  function renderView() {
    const scoped = shoppingLines(project).filter((line) => zone.value === '*' || (line.zoneId ?? '') === zone.value);
    groups = groupShopping(scoped, { zone: '*', pendingOnly: status.value === 'pending' });
    const completed = scoped.filter((line) => line.bought).length;
    const progressSummary = get('shopping-progress');
    progressSummary.hidden = scoped.length === 0;
    progressSummary.textContent = `${completed} of ${scoped.length} material lines fully purchased.`;
    get('shopping-empty').hidden = groups.length > 0;
    get<HTMLButtonElement>('shopping-download').disabled = groups.length === 0;
    get<HTMLButtonElement>('shopping-print').disabled = groups.length === 0;
    get('shopping-rows').replaceChildren(...groups.map(renderGroup));
    get('shopping-totals').replaceChildren(...Array.from(shoppingTotals(groups), ([currency, { known, missing }]) =>
      ui('li', `Known subtotal: ${formatMinor(known, currency)}${missing ? ` · ${missing} unpriced material line(s)` : ''}`)));
    get('shopping-print-name').textContent = project.name;
    get('shopping-scope').textContent = `${zone.selectedOptions[0]?.text} · ${status.selectedOptions[0]?.text}`;
  }

  zone.addEventListener('change', renderView);
  status.addEventListener('change', renderView);
  get('shopping-add').addEventListener('click', () => openEditor());
  get('shopping-cancel').addEventListener('click', () => dialog.close());
  get('progress-cancel').addEventListener('click', () => progressDialog.close());
  get('shopping-print').addEventListener('click', () => window.print());
  get('shopping-download').addEventListener('click', () => {
    downloadFile('build-prep-kit-project-shopping.csv', filterShoppingCsv(project, groups), 'text/csv;charset=utf-8');
  });
  price.addEventListener('input', () => { editedPrice = true; });
  get<HTMLFormElement>('progress-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!progress) return;
    const { line, units } = progress;
    const dimension = line.kind === 'estimated' ? line.purchase.quantityDimension : undefined;
    const amount = progressValue.valueAsNumber;
    const maximum = Math.max(line.quantity, line.purchasedQuantity);
    const quantity = dimension && progressValue.value === inputNumber(maximum, dimension, units)
      ? maximum : dimension ? fromDisplay(amount, dimension, units) : amount;
    const saved = mutate('Purchase progress saved.', (entry) => recordPurchasedQuantity(entry, line, quantity), (problem) => {
      progressError.hidden = false;
      progressError.textContent = problem instanceof ProjectError ? problem.message : 'Purchase progress could not be saved.';
    });
    if (saved) {
      progressDialog.close();
      heading.focus();
    }
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '');
    const entered = !editedPrice ? undefined : price.value === '' ? null : price.valueAsNumber;
    let notice = '';
    const saved = mutate(() => ['Material saved.', notice].filter(Boolean).join(' '), (entry) => {
      if (edit) assertCurrentMaterial(entry, edit);
      if (edit?.kind === 'estimated') {
        const dim = edit.purchase.quantityDimension;
        notice = purchaseUpdateMessage(savePurchaseEdit(entry, { id: edit.id, productCode: value('product'),
          price: entered == null || !dim ? entered : entered / fromDisplay(1, dim, editorUnits) }));
      } else {
        notice = purchaseUpdateMessage(saveManualMaterial(entry, {
          name: value('name'), zoneId: value('zone') || null, quantity: Number(value('quantity')),
          unit: value('unit'), currency: value('currency') as Currency, price: entered,
        }, edit?.id));
      }
    }, showError);
    if (saved) {
      dialog.close();
      heading.focus();
    }
  });

  return {
    render(next: Project) {
      const priorZone = project?.id === next.id ? zone.value : '*';
      if (project?.id !== next.id) status.value = 'all';
      project = next;
      zone.replaceChildren(new Option('All zones', '*'), new Option('Unassigned', ''),
        ...project.zones.map(({ name, id }) => new Option(name, id)));
      zone.value = Array.from(zone.options).some(({ value }) => value === priorZone) ? priorZone : '*';
      renderView();
    },
  };
}
