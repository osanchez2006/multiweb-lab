import { downloadFile } from './download.ts';
import {
  assertCurrentMaterial, ProjectError, purchaseUpdateMessage, saveManualMaterial, savePurchaseEdit, setPurchased, type Project,
} from './projects.ts';
import {
  filterShoppingCsv, formatMinor, groupShopping, shoppingDescription, shoppingLines, shoppingQuantity,
  shoppingTotals, shoppingZone, type ShoppingGroup, type ShoppingLine,
} from './shopping.ts';
import type { Currency } from './tools.ts';
import { ui } from './ui.ts';
import { fromDisplay, unitLabel } from './units.ts';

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
  let project: Project;
  let edit: ShoppingLine | undefined;
  let editorUnits: Project['units'];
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

  function renderGroup(group: ShoppingGroup): HTMLLIElement {
    const first = group.lines[0];
    const row = ui('li', undefined, 'shopping-item');
    const header = ui('div', undefined, 'shopping-heading');
    const check = ui('input');
    check.type = 'checkbox';
    const bought = group.lines.filter((line) => line.bought).length;
    check.checked = bought === group.lines.length;
    check.indeterminate = bought > 0 && !check.checked;
    const reference = first.kind === 'estimated' ? first.productCode : '';
    const places = [...new Set(group.lines.map(({ zoneId }) => shoppingZone(project, zoneId)))];
    check.setAttribute('aria-label', `Purchased ${first.name}${reference ? ' ' + reference : ''} · ${places.join(', ')}`);
    check.addEventListener('change', () => {
      const checked = check.checked;
      const updated = mutate(checked ? 'Marked purchased.' : 'Marked pending.',
        (entry) => setPurchased(entry, group.lines, checked));
      if (updated) heading.focus();
      else check.checked = !checked;
    });
    header.append(ui('strong', first.name), ui('span', shoppingQuantity(group, project.units), 'shopping-quantity'), check);
    const description = [shoppingDescription(first, project.units), reference, places.join(', ')].filter(Boolean).join(' · ');
    const lineCost = group.missing === group.lines.length ? 'Price needed'
      : formatMinor(group.known, first.currency) + (group.missing ? ' known · some prices needed' : '');
    const state = bought === 0 ? 'Pending' : bought === group.lines.length ? 'Purchased' : 'Partly purchased';
    row.append(header, ui('p', description, 'project-meta'), ui('p', `${lineCost} · ${state}`, 'project-meta'));
    if (group.lines.some((line) => line.reviewPurchase)) {
      row.append(ui('p', 'Review the previous purchase mark against the current quantity and product.', 'project-meta'));
    }
    const actions = ui('div', undefined, 'project-toolbar shopping-controls');
    for (const line of group.lines) {
      const editLabel = line.kind === 'manual' ? 'Edit material' : `Edit ${line.estimateName}`;
      const button = ui('button', editLabel, 'button button-quiet');
      button.type = 'button';
      button.addEventListener('click', () => openEditor(line));
      actions.append(button);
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
    groups = groupShopping(shoppingLines(project), { zone: zone.value, pendingOnly: status.value === 'pending' });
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
  get('shopping-print').addEventListener('click', () => window.print());
  get('shopping-download').addEventListener('click', () => {
    downloadFile('build-toolkit-project-shopping.csv', filterShoppingCsv(project, groups), 'text/csv;charset=utf-8');
  });
  price.addEventListener('input', () => { editedPrice = true; });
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
