import { backup, readBackup } from './transfer.ts';

export function loadLocal<T>(storage: Pick<Storage, 'getItem'>, key: string, validate: (value: unknown) => T): T | null {
  const text = storage.getItem(key);
  return text === null ? null : readBackup(text, key, validate);
}

export function saveLocal<T>(storage: Pick<Storage, 'setItem'>, key: string, value: T): void {
  storage.setItem(key, backup(key, value));
}
