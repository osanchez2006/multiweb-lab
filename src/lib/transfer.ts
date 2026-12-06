const maxBackupBytes = 64_000;

type CsvValue = string | number;

export function csv(rows: readonly (readonly CsvValue[])[]): string {
  return rows.map((row) => row.map((field) => {
    if (typeof field === 'number' && Number.isFinite(field)) return String(field);
    const text = String(field);
    const safeText = /^(?:[\t\r\n]|[\s\uFEFF]*[=+@\-])/u.test(text.normalize('NFKC')) ? `'${text}` : text;
    return `"${safeText.replaceAll('"', '""')}"`;
  }).join(',')).join('\r\n') + '\r\n';
}

export function backup<T>(namespace: string, value: T): string {
  return JSON.stringify({ namespace, version: 1, data: value }, null, 2);
}

export function readBackup<T>(raw: string, namespace: string, validate: (value: unknown) => T): T {
  if (new TextEncoder().encode(raw).byteLength > maxBackupBytes) throw new Error('The backup is too large.');
  let document: unknown;
  try {
    document = JSON.parse(raw);
  } catch {
    throw new Error('The backup must contain valid JSON.');
  }
  if (!document || typeof document !== 'object' || !('namespace' in document) || document.namespace !== namespace ||
    !('version' in document) || document.version !== 1 || !('data' in document)) {
    throw new Error('This backup belongs to a different tool or version.');
  }
  return validate(document.data);
}

export async function readBackupFile<T>(file: File, namespace: string, validate: (value: unknown) => T): Promise<T> {
  if (file.size > maxBackupBytes) throw new Error('The backup is too large.');
  return readBackup(await file.text(), namespace, validate);
}

export function download(name: string, contents: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([contents], { type: mime }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
