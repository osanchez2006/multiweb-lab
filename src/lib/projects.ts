import { estimate } from './estimate.ts';
import { estimatedMaterials, type ManualMaterial, type PurchaseEdit } from './shopping.ts';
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
  const materialIds = edits.length ? new Set(estimatedMaterials({ estimates }).map(({ id }) => id)) : new Set<string>();
  return {
    id: verifyId(data.id), name: name(data.name), currency: choice(data.currency, currencies),
    units: choice(data.units, ['metric', 'imperial']), notes: notes(data.notes), zones, estimates,
    manualMaterials, purchaseEdits: edits.filter(({ id }) => materialIds.has(id)),
    createdAt: timestamp(data.createdAt), updatedAt: timestamp(data.updatedAt),
  };
}

function numberInRange(input: unknown, min: number, max: number): number {
  if (typeof input !== 'number' || !Number.isFinite(input) || input < min || input > max) return invalid();
  return input;
}

function parseManualMaterial(input: unknown): ManualMaterial {
  const data = record(input);
  if (typeof data.unit !== 'string' || !data.unit.trim() || data.unit.length > 32 || typeof data.bought !== 'boolean') return invalid();
  return {
    id: verifyId(data.id), name: name(data.name), zoneId: data.zoneId === null ? null : verifyId(data.zoneId),
    quantity: numberInRange(data.quantity, 0.001, 1_000_000), unit: data.unit.trim(),
    currency: choice(data.currency, currencies), price: data.price === null ? null : numberInRange(data.price, 0, 1_000_000),
    bought: data.bought,
  };
}

function parsePurchaseEdit(input: unknown): PurchaseEdit {
  const data = record(input);
  if (typeof data.id !== 'string' || !/^[\da-z:/e.+-]{45,180}$/i.test(data.id) ||
    typeof data.productCode !== 'string' || data.productCode.length > 80 || typeof data.bought !== 'boolean') return invalid();
  return {
    id: data.id, productCode: data.productCode.trim(),
    price: data.price === null ? null : numberInRange(data.price, 0, 1_000_000),
    bought: data.bought,
  };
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

  read(): ProjectsData {
    let text: string | null;
    try { text = this.storage.getItem(PROJECT_KEY); }
    catch { throw new ProjectError('Browser storage is unavailable. Enable site storage to use My Projects.'); }
    if (text === null) return { version: VERSION, projects: [] };
    const data = parseJson(text, MAX_STORAGE_BYTES);
    return { version: VERSION, projects: uniqueList(data.projects, MAX_PROJECTS, parseProject) };
  }

  update<T>(change: (projects: Project[]) => T): T {
    const data = this.read();
    const result = change(data.projects);
    data.projects = uniqueList(data.projects, MAX_PROJECTS, parseProject);
    const text = JSON.stringify(data);
    if (new TextEncoder().encode(text).length > MAX_STORAGE_BYTES) {
      throw new ProjectError('Project storage is full. Export a backup and free some space.');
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

export function storeEstimate(project: Project, draft: EstimateDraft, estimateId?: string): SavedEstimate {
  const index = estimateId === undefined ? -1 : project.estimates.findIndex(({ id }) => id === estimateId);
  if (estimateId && index < 0) throw new ProjectError('This estimate is no longer available.');
  if (index < 0 && project.estimates.length >= MAX_ESTIMATES) throw new ProjectError('This project already has 120 estimates.');
  const now = new Date().toISOString();
  const prior = project.estimates[index];
  const saved = parseSavedEstimate({
    ...draft, values: Object.fromEntries(Object.entries(draft.values).filter(([, value]) => value !== undefined)),
    id: prior?.id ?? crypto.randomUUID(), createdAt: prior?.createdAt ?? now, updatedAt: now,
  });
  if (saved.zoneId !== null && !project.zones.some(({ id }) => id === saved.zoneId)) {
    throw new ProjectError('The selected zone is no longer available.');
  }
  if (prior) project.estimates[index] = saved;
  else project.estimates.push(saved);
  return saved;
}

export function saveManualMaterial(project: Project, input: Omit<ManualMaterial, 'id' | 'bought'>, id?: string) {
  const prior = id ? project.manualMaterials.find((line) => line.id === id) : undefined;
  if (id && !prior) throw new ProjectError('This material is no longer available.');
  if (!prior && project.manualMaterials.length >= 100) throw new ProjectError('This project already has 100 manual materials.');
  const entry = parseManualMaterial({ ...input, id: prior?.id ?? crypto.randomUUID(), bought: prior?.bought ?? false });
  if (prior) Object.assign(prior, entry);
  else project.manualMaterials.push(entry);
}

export function savePurchaseEdit(project: Project, input: PurchaseEdit) {
  const line = estimatedMaterials(project).find(({ id }) => id === input.id);
  if (!line) throw new ProjectError('This material is no longer available.');
  const entry = parsePurchaseEdit(input);
  if (entry.price !== null && entry.price * line.purchase.packs > Number.MAX_SAFE_INTEGER / 100) {
    throw new ProjectError('The price and quantity give a cost above the supported range.');
  }
  const index = project.purchaseEdits.findIndex(({ id }) => id === entry.id);
  if (index >= 0) project.purchaseEdits[index] = entry;
  else project.purchaseEdits.push(entry);
}

export function setPurchased(project: Project, ids: readonly string[], bought: boolean) {
  const selected = new Set(ids);
  const edits = new Map(project.purchaseEdits.map((edit) => [edit.id, edit]));
  for (const { id } of estimatedMaterials(project)) {
    if (!selected.has(id)) continue;
    const prior = edits.get(id);
    edits.set(id, { id, productCode: prior?.productCode ?? '', price: prior?.price ?? null, bought });
  }
  project.purchaseEdits = [...edits.values()];
  for (const material of project.manualMaterials) {
    if (selected.has(material.id)) material.bought = bought;
  }
}
