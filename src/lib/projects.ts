import { estimate } from './estimate.ts';
import { currencyScale, priceInMinor } from './quantities.ts';
import {
  estimatedMaterials, sameQuantity, sameShoppingItem, shoppingLines,
  type ManualMaterial, type PurchaseEdit, type PurchaseMark, type ShoppingLine,
} from './shopping.ts';
import { currencies, slugs, tools, type Currency, type Field, type Slug, type Values } from './tools.ts';
import type { UnitSystem } from './units.ts';

export const MAX_BACKUP_BYTES = 1_000_000;
export const PROJECT_KEY = 'build-toolkit.projects';
const VERSION = 1;
const MAX_PROJECTS = 40;
const MAX_ZONES = 50;
const MAX_ESTIMATES = 120;
const MAX_STORAGE_BYTES = 2_000_000;
const MAX_NAME = 80;
const MAX_NOTES = 1000;
const idPattern = /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i;

export type Zone = { id: string; name: string };
export type SavedEstimate = {
  id: string; name: string; zoneId: string | null; tool: Slug; units: UnitSystem; currency: Currency;
  values: Record<string, number>; createdAt: string; updatedAt: string;
};
export type Project = {
  id: string; name: string; currency: Currency; units: UnitSystem; notes: string;
  zones: Zone[]; estimates: SavedEstimate[]; createdAt: string; updatedAt: string;
  manualMaterials: ManualMaterial[]; purchaseEdits: PurchaseEdit[];
};
export type ProjectDraft = Pick<Project, 'name' | 'currency' | 'units' | 'notes'>;
export type EstimateDraft = Pick<SavedEstimate, 'name' | 'zoneId' | 'tool' | 'units' | 'currency'> & { values: Values };
export type ProjectsData = { version: typeof VERSION; projects: Project[] };
type PurchaseChanges = { purchaseReview?: boolean; quoteCleared?: boolean; referenceCleared?: boolean };
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;

export class ProjectError extends Error {}

function invalid(): never {
  throw new ProjectError('The project data contains invalid or unsupported values.');
}

function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return invalid();
  return input as Record<string, unknown>;
}

function verifyId(input: unknown): string {
  if (typeof input !== 'string' || !idPattern.test(input)) return invalid();
  return input.toLowerCase();
}

function name(input: unknown): string {
  if (typeof input !== 'string' || !input.trim() || input.length > MAX_NAME) {
    throw new ProjectError('Enter a name between 1 and 80 characters.');
  }
  return input.trim();
}

function notes(input: unknown): string {
  if (typeof input !== 'string' || input.length > MAX_NOTES) return invalid();
  return input.trim();
}

function timestamp(input: unknown): string {
  if (typeof input !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(input)) return invalid();
  const date = new Date(input);
  if (Number.isNaN(date.getTime()) || date.toISOString() !== input) return invalid();
  return input;
}

function choice<T extends string>(input: unknown, choices: readonly T[]): T {
  if (typeof input !== 'string' || !choices.includes(input as T)) return invalid();
  return input as T;
}

function uniqueList<T extends { id: string }>(input: unknown, maximum: number, parse: (entry: unknown) => T): T[] {
  if (!Array.isArray(input) || input.length > maximum) return invalid();
  const entries = input.map(parse);
  if (new Set(entries.map(({ id }) => id)).size !== entries.length) {
    throw new ProjectError('The project data contains duplicate identifiers.');
  }
  return entries;
}

function parseValues(tool: Slug, input: unknown): Record<string, number> {
  const groups: Field[][] = tools[tool].fields;
  const allowed = new Map(groups.flat().map((field) => [field.id, field]));
  return Object.fromEntries(Object.entries(record(input)).map(([key, value]) => {
    const field = allowed.get(key);
    if (!field || typeof value !== 'number' || !Number.isFinite(value) || value < field.min || value > field.max ||
      (field.integer && !Number.isInteger(value))) return invalid();
    return [key, value];
  }));
}

function parseSavedEstimate(input: unknown): SavedEstimate {
  const data = record(input);
  const tool = choice(data.tool, slugs);
  const currency = choice(data.currency, currencies);
  const values = parseValues(tool, data.values);
  try { estimate(tool, values, currency); }
  catch { return invalid(); }
  return {
    id: verifyId(data.id), name: name(data.name), zoneId: data.zoneId === null ? null : verifyId(data.zoneId),
    tool, units: choice(data.units, ['metric', 'imperial']), currency, values,
    createdAt: timestamp(data.createdAt), updatedAt: timestamp(data.updatedAt),
  };
}

function parseProject(input: unknown): Project {
  const data = record(input);
  const zones = uniqueList(data.zones, MAX_ZONES, (item) => {
    const zone = record(item);
    return { id: verifyId(zone.id), name: name(zone.name) };
  });
  const estimates = uniqueList(data.estimates, MAX_ESTIMATES, parseSavedEstimate);
  const zoneIds = new Set(zones.map(({ id }) => id));
  if (estimates.some(({ zoneId }) => zoneId !== null && !zoneIds.has(zoneId))) return invalid();
  const manualMaterials = uniqueList(data.manualMaterials === undefined ? [] : data.manualMaterials, 100, parseManualMaterial);
  if (manualMaterials.some(({ zoneId }) => zoneId !== null && !zoneIds.has(zoneId))) return invalid();
  const edits = uniqueList(data.purchaseEdits === undefined ? [] : data.purchaseEdits, 240, parsePurchaseEdit);
  const materials = new Map(estimatedMaterials({ estimates: edits.length ? estimates : [] }).map(({ id, purchase }) => [id, purchase]));
  const purchaseEdits = edits.filter(({ id }) => materials.has(id));
  if (purchaseEdits.some(({ id, purchasedQuantity }) =>
    purchasedQuantity !== undefined && !materials.get(id)?.quantityDimension && !Number.isInteger(purchasedQuantity))) return invalid();
  return {
    id: verifyId(data.id), name: name(data.name), currency: choice(data.currency, currencies),
    units: choice(data.units, ['metric', 'imperial']), notes: notes(data.notes), zones, estimates,
    manualMaterials, purchaseEdits,
    createdAt: timestamp(data.createdAt), updatedAt: timestamp(data.updatedAt),
  };
}

function numberInRange(input: unknown, min: number, max: number): number {
  if (typeof input !== 'number' || !Number.isFinite(input) || input < min || input > max) return invalid();
  return input;
}

function parseManualMaterial(input: unknown): ManualMaterial {
  const data = record(input);
  if (typeof data.unit !== 'string' || !data.unit.trim() || data.unit.length > 32) return invalid();
  return {
    id: verifyId(data.id), name: name(data.name), zoneId: data.zoneId === null ? null : verifyId(data.zoneId),
    quantity: numberInRange(data.quantity, 0.001, 1_000_000), unit: data.unit.trim(),
    currency: choice(data.currency, currencies), price: data.price === null ? null : numberInRange(data.price, 0, 1_000_000),
    ...parsePurchaseMark(data),
  };
}

function parsePurchaseEdit(input: unknown): PurchaseEdit {
  const data = record(input);
  if (typeof data.id !== 'string' || !/^[\da-z:/e.+-]{45,180}$/i.test(data.id) ||
    typeof data.productCode !== 'string' || data.productCode.length > 80) return invalid();
  return {
    id: data.id, productCode: data.productCode.trim(),
    price: data.price === null ? null : numberInRange(data.price, 0, 1_000_000),
    ...parsePurchaseMark(data),
  };
}

function parsePurchaseMark(data: Record<string, unknown>): PurchaseMark {
  if (typeof data.bought !== 'boolean' || (data.reviewPurchase !== undefined && data.reviewPurchase !== true)) return invalid();
  const checkedQuantity = data.checkedQuantity === undefined
    ? undefined : numberInRange(data.checkedQuantity, Number.MIN_VALUE, Number.MAX_SAFE_INTEGER);
  const purchasedQuantity = data.purchasedQuantity === undefined
    ? undefined : numberInRange(data.purchasedQuantity, Number.MIN_VALUE, Number.MAX_SAFE_INTEGER);
  if (purchasedQuantity !== undefined && (data.bought || checkedQuantity !== undefined || data.reviewPurchase)) return invalid();
  return { bought: data.bought, checkedQuantity, purchasedQuantity, reviewPurchase: data.reviewPurchase };
}

function clearPurchaseMark(mark: PurchaseMark): boolean {
  if (!mark.bought && !mark.reviewPurchase && mark.purchasedQuantity === undefined) return false;
  mark.bought = false;
  mark.checkedQuantity = undefined;
  mark.purchasedQuantity = undefined;
  mark.reviewPurchase = true;
  return true;
}

export function purchaseUpdateMessage(changes: PurchaseChanges): string {
  const messages = [];
  if (changes.purchaseReview) messages.push('Purchase status was reset. Review the current quantity and product before marking it purchased.');
  if (changes.referenceCleared) messages.push('The old product reference was removed because its material or purchase unit changed.');
  if (changes.quoteCleared) messages.push('The previous price override was cleared. Review the price for this product and currency.');
  return messages.join(' ');
}

function checkPrice(price: number | null, quantity: number, currency: Currency) {
  if (price !== null && !Number.isSafeInteger(priceInMinor(price * quantity, currencyScale(currency)))) {
    throw new ProjectError('The price and quantity give a cost above the supported range.');
  }
}

function parseJson(text: string, maximumBytes: number): Record<string, unknown> {
  if (text.length > maximumBytes || new TextEncoder().encode(text).length > maximumBytes) {
    throw new ProjectError('This project data exceeds the size limit.');
  }
  let data: unknown;
  try { data = JSON.parse(text); }
  catch { throw new ProjectError('This file does not contain valid JSON.'); }
  const parsed = record(data);
  if (parsed.version !== VERSION) throw new ProjectError('This project format version is not supported.');
  return parsed;
}

export function projectBackup(project: Project): string {
  return JSON.stringify({ version: VERSION, project }, null, 2) + '\n';
}

export function parseBackup(text: string): Project {
  return parseProject(parseJson(text, MAX_BACKUP_BYTES).project);
}

export class ProjectStore {
  private readonly storage: StoragePort;

  constructor(storage: StoragePort) { this.storage = storage; }

  recoveryData(): string | null {
    try { return this.storage.getItem(PROJECT_KEY); }
    catch { throw new ProjectError('Browser storage is unavailable. Enable site storage to use My Projects.'); }
  }

  private decode(text: string | null): ProjectsData {
    if (text === null) return { version: VERSION, projects: [] };
    const data = parseJson(text, MAX_STORAGE_BYTES);
    return { version: VERSION, projects: uniqueList(data.projects, MAX_PROJECTS, parseProject) };
  }

  read(): ProjectsData {
    return this.decode(this.recoveryData());
  }

  update<T>(change: (projects: Project[]) => T): T {
    const initial = this.recoveryData();
    const data = this.decode(initial);
    const result = change(data.projects);
    data.projects = uniqueList(data.projects, MAX_PROJECTS, parseProject);
    const text = JSON.stringify(data);
    if (new TextEncoder().encode(text).length > MAX_STORAGE_BYTES) {
      throw new ProjectError('Project storage is full. Export a backup and free some space.');
    }
    if (initial !== this.recoveryData()) {
      throw new ProjectError('Projects changed in another tab while saving. Review the current data and retry.');
    }
    try { this.storage.setItem(PROJECT_KEY, text); }
    catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        throw new ProjectError('Browser storage is full. Existing projects are still saved.');
      }
      throw new ProjectError('The browser could not save the change. Check that site storage is enabled.');
    }
    return result;
  }
}

export function browserProjects(): ProjectStore {
  return new ProjectStore({
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
  });
}

export function findProject(projects: readonly Project[], id: string): Project {
  const project = projects.find((entry) => entry.id === id);
  if (!project) throw new ProjectError('This project is no longer available in this browser.');
  return project;
}

export function changeProject(projects: Project[], id: string, change: (project: Project) => void): Project {
  const project = findProject(projects, id);
  change(project);
  project.updatedAt = new Date().toISOString();
  return project;
}

export function createProject(projects: Project[], draft: ProjectDraft): Project {
  if (projects.length >= MAX_PROJECTS) throw new ProjectError('The browser already has 40 projects.');
  const now = new Date().toISOString();
  const project = parseProject({ ...draft, id: crypto.randomUUID(), createdAt: now, updatedAt: now, zones: [], estimates: [] });
  projects.push(project);
  return project;
}

export function duplicateProject(projects: Project[], original: Project, suffix = ' copy'): Project {
  const copy = createProject(projects, { ...original, name: original.name.slice(0, MAX_NAME - suffix.length) + suffix });
  const remap = new Map(original.zones.map(({ id }) => [id, crypto.randomUUID()]));
  copy.zones = original.zones.map((zone) => ({ ...zone, id: remap.get(zone.id)! }));
  const estimateIds = new Map(original.estimates.map(({ id }) => [id, crypto.randomUUID()]));
  const mapZone = (id: string | null) => id === null ? null : remap.get(id)!;
  copy.estimates = original.estimates.map((saved) =>
    ({ ...saved, values: { ...saved.values }, id: estimateIds.get(saved.id)!, zoneId: mapZone(saved.zoneId) }));
  copy.manualMaterials = original.manualMaterials.map((material) =>
    ({ ...material, id: crypto.randomUUID(), zoneId: mapZone(material.zoneId) }));
  copy.purchaseEdits = original.purchaseEdits.map((edit) =>
    ({ ...edit, id: estimateIds.get(edit.id.slice(0, 36))! + edit.id.slice(36) }));
  return copy;
}

export function importProject(projects: Project[], text: string): Project {
  const project = parseBackup(text);
  if (projects.some(({ id }) => id === project.id)) return duplicateProject(projects, project, ' (imported)');
  if (projects.length >= MAX_PROJECTS) throw new ProjectError('The browser already has 40 projects.');
  projects.push(project);
  return project;
}

export function renameProject(project: Project, draft: ProjectDraft) {
  project.name = name(draft.name);
  project.units = choice(draft.units, ['metric', 'imperial']);
  project.currency = choice(draft.currency, currencies);
  project.notes = notes(draft.notes);
}

export function addZone(project: Project, label: string) {
  if (project.zones.length >= MAX_ZONES) throw new ProjectError('This project already has 50 rooms or zones.');
  project.zones.push({ id: crypto.randomUUID(), name: name(label) });
}

export function duplicateZone(project: Project, zoneId: string): Zone {
  const source = project.zones.find(({ id }) => id === zoneId);
  if (!source) throw new ProjectError('This room or zone is no longer available.');
  if (project.zones.length >= MAX_ZONES) throw new ProjectError('This project already has 50 rooms or zones.');
  const estimates = project.estimates.filter((saved) => saved.zoneId === zoneId);
  const materials = project.manualMaterials.filter((material) => material.zoneId === zoneId);
  if (project.estimates.length + estimates.length > MAX_ESTIMATES || project.manualMaterials.length + materials.length > 100) {
    throw new ProjectError('This room would exceed the project limit of 120 estimates or 100 manual materials.');
  }
  const existingNames = new Set(project.zones.map(({ name }) => name));
  let duplicateName = source.name.slice(0, MAX_NAME - 5) + ' copy';
  for (let index = 2; existingNames.has(duplicateName); index++) {
    const suffix = ` copy ${index}`;
    duplicateName = source.name.slice(0, MAX_NAME - suffix.length) + suffix;
  }
  const zone = { id: crypto.randomUUID(), name: duplicateName };
  const remap = new Map(estimates.map(({ id }) => [id, crypto.randomUUID()]));
  const now = new Date().toISOString();
  project.zones.push(zone);
  project.estimates.push(...estimates.map((saved) => ({
    ...saved, values: { ...saved.values }, id: remap.get(saved.id)!, zoneId: zone.id, createdAt: now, updatedAt: now,
  })));
  const pending: PurchaseMark = { bought: false, checkedQuantity: undefined, purchasedQuantity: undefined, reviewPurchase: undefined };
  project.manualMaterials.push(...materials.map((line) => ({
    ...line, ...pending, id: crypto.randomUUID(), zoneId: zone.id,
  })));
  project.purchaseEdits.push(...project.purchaseEdits.flatMap((edit) => {
    const id = remap.get(edit.id.slice(0, 36));
    return id ? [{ ...edit, ...pending, id: id + edit.id.slice(36) }] : [];
  }));
  return zone;
}

export function storeEstimate(project: Project, draft: EstimateDraft, estimateId?: string, expected?: SavedEstimate): PurchaseChanges {
  const index = estimateId === undefined ? -1 : project.estimates.findIndex(({ id }) => id === estimateId);
  if (estimateId && index < 0) throw new ProjectError('This estimate is no longer available.');
  if (index < 0 && project.estimates.length >= MAX_ESTIMATES) throw new ProjectError('This project already has 120 estimates.');
  const now = new Date().toISOString();
  const prior = project.estimates[index];
  if (expected && JSON.stringify(prior) !== JSON.stringify(expected)) {
    throw new ProjectError('This estimate changed in another tab. Reload it before saving your edits.');
  }
  const saved = parseSavedEstimate({
    ...draft, values: Object.fromEntries(Object.entries(draft.values).filter(([, value]) => value !== undefined)),
    id: prior?.id ?? crypto.randomUUID(), createdAt: prior?.createdAt ?? now, updatedAt: now,
  });
  if (saved.zoneId !== null && !project.zones.some(({ id }) => id === saved.zoneId)) {
    throw new ProjectError('The selected zone is no longer available.');
  }
  const changes = prior ? reconcilePurchases(project, prior, saved) : {};
  if (prior) project.estimates[index] = saved;
  else project.estimates.push(saved);
  return changes;
}

function reconcilePurchases(project: Project, prior: SavedEstimate, saved: SavedEstimate): PurchaseChanges {
  const changes: PurchaseChanges = {};
  if (!project.purchaseEdits.some(({ id }) => id.startsWith(prior.id + ':'))) return changes;
  const previous = new Map(estimatedMaterials({ estimates: [prior] }).map((line) => [line.id, line.purchase.packs]));
  const revised = new Map(estimatedMaterials({ estimates: [saved] }).map((line) => [line.id, line.purchase.packs]));
  project.purchaseEdits = project.purchaseEdits.flatMap((original) => {
    if (!original.id.startsWith(prior.id + ':')) return [original];
    const edit = { ...original };
    const quantity = revised.get(edit.id);
    if (quantity === undefined) {
      if (edit.bought || edit.reviewPurchase || edit.purchasedQuantity !== undefined) changes.purchaseReview = true;
      if (edit.productCode) changes.referenceCleared = true;
      if (edit.price !== null) changes.quoteCleared = true;
      return [];
    }
    if (edit.purchasedQuantity === undefined && !sameQuantity(previous.get(edit.id) ?? quantity, quantity) &&
      clearPurchaseMark(edit)) changes.purchaseReview = true;
    if (prior.currency !== saved.currency && edit.price !== null) {
      edit.price = null;
      changes.quoteCleared = true;
    }
    checkPrice(edit.price, quantity, saved.currency);
    return [edit];
  });
  return changes;
}

type ManualDraft = Omit<ManualMaterial, keyof PurchaseMark | 'id' | 'price'> & { price?: number | null };
export function saveManualMaterial(project: Project, input: ManualDraft, id?: string): PurchaseChanges {
  const prior = id ? project.manualMaterials.find((line) => line.id === id) : undefined;
  if (id && !prior) throw new ProjectError('This material is no longer available.');
  if (!prior && project.manualMaterials.length >= 100) throw new ProjectError('This project already has 100 manual materials.');
  const differentItem = Boolean(prior && (input.name.trim() !== prior.name || input.unit.trim() !== prior.unit));
  const differentPriceBasis = differentItem || Boolean(prior && input.currency !== prior.currency);
  const price = input.price !== undefined ? input.price : differentPriceBasis ? null : prior?.price ?? null;
  const quoteCleared = Boolean(differentPriceBasis && prior?.price != null && price === null);
  const entry = parseManualMaterial({ ...prior, ...input, price, id: prior?.id ?? crypto.randomUUID(), bought: prior?.bought ?? false });
  const reset = Boolean(prior && (differentItem ||
    (prior.purchasedQuantity === undefined && !sameQuantity(prior.quantity, entry.quantity))) && clearPurchaseMark(entry));
  if (prior) Object.assign(prior, entry);
  else project.manualMaterials.push(entry);
  return { purchaseReview: reset, quoteCleared };
}

export function savePurchaseEdit(
  project: Project, input: { id: string; productCode: string; price?: number | null },
): PurchaseChanges {
  const line = estimatedMaterials(project).find(({ id }) => id === input.id);
  if (!line) throw new ProjectError('This material is no longer available.');
  const index = project.purchaseEdits.findIndex(({ id }) => id === input.id);
  const prior = project.purchaseEdits[index];
  const changedProduct = input.productCode.trim() !== (prior?.productCode ?? '');
  const price = input.price !== undefined ? input.price : changedProduct ? null : prior?.price ?? null;
  const entry = parsePurchaseEdit({ ...prior, ...input, price, bought: prior?.bought ?? false });
  checkPrice(entry.price, line.purchase.packs, line.saved.currency);
  const reset = changedProduct && clearPurchaseMark(entry);
  if (index >= 0) project.purchaseEdits[index] = entry;
  else project.purchaseEdits.push(entry);
  return { purchaseReview: reset, quoteCleared: Boolean(changedProduct && prior?.price != null && price === null) };
}

export function assertCurrentMaterial(project: Project, previous: ShoppingLine): ShoppingLine {
  const current = shoppingLines(project).find(({ id }) => id === previous.id);
  if (!current || !sameShoppingItem(current, previous)) {
    throw new ProjectError('This material changed in another tab. Close this form and reopen the current material.');
  }
  return current;
}

export function recordPurchasedQuantity(project: Project, previous: ShoppingLine, quantity: number) {
  const line = assertCurrentMaterial(project, previous);
  const maximum = Math.max(line.quantity, line.purchasedQuantity);
  if (!Number.isFinite(quantity) || quantity < 0 || (quantity > maximum && !sameQuantity(quantity, maximum))) {
    throw new ProjectError('Enter a purchased quantity between zero and the amount shown in the form.');
  }
  if (line.kind === 'estimated' && !line.purchase.quantityDimension && !Number.isSafeInteger(quantity)) {
    throw new ProjectError('Enter a whole number of purchase units.');
  }
  const mark: PurchaseMark = {
    bought: false, checkedQuantity: undefined, reviewPurchase: undefined,
    purchasedQuantity: quantity > 0 ? Math.min(quantity, maximum) : undefined,
  };
  if (line.kind === 'manual') {
    Object.assign(project.manualMaterials.find(({ id }) => id === line.id)!, mark);
  } else {
    const prior = project.purchaseEdits.find(({ id }) => id === line.id);
    if (prior) Object.assign(prior, mark);
    else project.purchaseEdits.push({ id: line.id, productCode: '', price: null, ...mark });
  }
}

export function setPurchased(project: Project, selected: readonly ShoppingLine[], bought: boolean) {
  const current = new Map(shoppingLines(project).map((line) => [line.id, line]));
  const edits = new Map(project.purchaseEdits.map((edit) => [edit.id, edit]));
  for (const line of selected) {
    const updated = current.get(line.id);
    if (!updated || !sameShoppingItem(updated, line)) {
      throw new ProjectError('The materials changed in another tab. Review them before marking the purchase.');
    }
  }
  for (const { id, quantity, kind } of selected) {
    const mark: PurchaseMark = {
      bought, checkedQuantity: bought ? quantity : undefined, purchasedQuantity: undefined, reviewPurchase: undefined,
    };
    if (kind === 'estimated') {
      const prior = edits.get(id);
      edits.set(id, { id, productCode: prior?.productCode ?? '', price: prior?.price ?? null, ...mark });
    } else {
      const material = project.manualMaterials.find((item) => item.id === id)!;
      Object.assign(material, mark);
    }
  }
  project.purchaseEdits = [...edits.values()];
}
