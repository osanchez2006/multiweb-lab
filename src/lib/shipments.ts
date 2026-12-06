import { isPlan, isRecord, type Plan } from './cargo.ts';
import { copyPlan } from './files.ts';

// Keep the original key so a tab on V1 detects the migration as a concurrent change.
export const planKey = 'multiweb:cargo-toolkit:plan:v1';
export const MAX_SAVED_SHIPMENTS = 24;
const MAX_STORAGE_BYTES = 1024 * 1024;
const legacyId = 'legacy-v1';
const shipmentId = /^(?:legacy-v1|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/;

export interface SavedShipment {
  id: string;
  plan: Plan;
}

function checkSize(raw: string) {
  if (new TextEncoder().encode(raw).byteLength > MAX_STORAGE_BYTES) {
    throw new RangeError('Saved shipments are limited to 1 MiB. Export a backup and remove a shipment before adding more.');
  }
}

export function readShipments(raw: string | null): SavedShipment[] {
  if (raw === null) return [];
  checkSize(raw);
  const data: unknown = JSON.parse(raw);
  if (isPlan(data)) return [{ id: legacyId, plan: copyPlan(data) }];
  if (!isRecord(data) || data.version !== 2 || !Array.isArray(data.shipments) || data.shipments.length > MAX_SAVED_SHIPMENTS) {
    throw new RangeError('Stored shipment data is not supported.');
  }
  const ids = new Set<string>();
  return data.shipments.map((entry) => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || !shipmentId.test(entry.id)
      || ids.has(entry.id) || !isPlan(entry.plan)) {
      throw new RangeError('A saved shipment contains invalid data.');
    }
    ids.add(entry.id);
    return { id: entry.id, plan: copyPlan(entry.plan) };
  });
}

export function encodeShipments(shipments: SavedShipment[]): string {
  const serialized = JSON.stringify({ version: 2, shipments });
  checkSize(serialized);
  return serialized;
}

export function putShipment(shipments: SavedShipment[], id: string | null, plan: Plan): SavedShipment[] {
  if (!isPlan(plan)) throw new RangeError('Check shipment data.');
  if (id !== null) {
    if (!shipments.some((entry) => entry.id === id)) throw new RangeError('This shipment is no longer saved.');
    return shipments.map((entry) => entry.id === id ? { id, plan: copyPlan(plan) } : entry);
  }
  if (shipments.length >= MAX_SAVED_SHIPMENTS) {
    throw new RangeError('You can save up to 24 shipments. Export a backup and remove a shipment before adding more.');
  }
  return [{ id: crypto.randomUUID(), plan: copyPlan(plan) }, ...shipments];
}

type StorageAccess = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type WriteResult = 'saved' | 'conflict' | 'unavailable';

export function replaceIfUnchanged(storage: StorageAccess, previous: string | null, next: string | null): WriteResult {
  try {
    if (storage.getItem(planKey) !== previous) return 'conflict';
    if (next === null) storage.removeItem(planKey);
    else storage.setItem(planKey, next);
    return storage.getItem(planKey) === next ? 'saved' : 'conflict';
  } catch {
    return 'unavailable';
  }
}
