import {
  addDays, dateValue, daysBetween, measure, overtime, validateClock, validateShift,
  type ClockSettings, type Shift,
} from './time.ts';

export const STORAGE_KEY = 'multiweb.work-toolkit.v1';
export const MAX_IMPORT_BYTES = 192_000;
export const MAX_RECORDS = 1000;
export const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'INR'] as const;
export type Currency = typeof CURRENCIES[number];
export type PatternCode = 'D' | 'N' | 'O';
export type PaySettings = { threshold: number; rate: number; multiplier: number; currency: Currency };
export type Settings = { anchor: string; pattern: string; day: Shift; night: Shift; clock: ClockSettings; pay: PaySettings };
export type Workspace = { version: 1 | 2; settings: Settings; actuals: Record<string, Shift>; exceptions?: Record<string, PatternCode> };
export type PlannerRow = {
  date: string;
  type: PatternCode;
  planned: Shift | null;
  actual: Shift | null;
  plannedMinutes: number | null;
  actualMinutes: number | null;
  problem: string | null;
};

export function normalizePattern(value: string): string {
  const pattern = value.toUpperCase().replace(/[\s,]/g, '');
  if (!/^[DNO]{1,42}$/.test(pattern) || !/[DN]/.test(pattern)) {
    throw new Error('Use 1–42 D, N or O symbols, including at least one shift.');
  }
  return pattern;
}

export function defaultWorkspace(anchor = new Date().toISOString().slice(0, 10), zone = 'UTC'): Workspace {
  return {
    version: 1,
    settings: {
      anchor, pattern: 'DDDDOOOO', day: { start: '07:00', end: '19:00', breaks: [30] },
      night: { start: '19:00', end: '07:00', breaks: [30] }, clock: { mode: 'wall', zone, fold: 'earlier' },
      pay: { threshold: 40, rate: 0, multiplier: 1.5, currency: 'USD' },
    },
    actuals: {},
  };
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected a data object.');
  return value as Record<string, unknown>;
}

function field(value: unknown): string {
  if (typeof value !== 'string') throw new Error('A text setting is missing or invalid.');
  return value;
}

function number(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    throw new Error('A numeric setting is outside its supported range.');
  }
  return value;
}

function readShift(value: unknown): Shift {
  const input = object(value);
  if (!Array.isArray(input.breaks) || input.breaks.length > 12) throw new Error('A break list is invalid.');
  const shift = { start: field(input.start), end: field(input.end), breaks: input.breaks.map(part => number(part, 0, 1440)) };
  validateShift(shift);
  return shift;
}

export function validateSettings(settings: Settings): void {
  dateValue(settings.anchor);
  normalizePattern(settings.pattern);
  validateClock(settings.clock);
  for (const shift of [settings.day, settings.night]) {
    validateShift(shift);
    measure('2025-01-15', shift, { ...settings.clock, mode: 'wall' });
  }
  const pay = settings.pay;
  number(pay.threshold, 0, 168);
  number(pay.rate, 0, 100000);
  number(pay.multiplier, 0, 10);
  if (!CURRENCIES.includes(pay.currency)) throw new Error('Choose a supported currency.');
}

export function readWorkspace(raw: unknown): Workspace {
  const root = object(raw);
  if (root.version !== 1 && root.version !== 2) throw new Error('This backup version is unsupported.');
  const data = object(root.settings);
  const clock = object(data.clock);
  const pay = object(data.pay);
  const settings: Settings = {
    anchor: field(data.anchor), pattern: normalizePattern(field(data.pattern)),
    day: readShift(data.day), night: readShift(data.night),
    clock: { mode: field(clock.mode) as ClockSettings['mode'], zone: field(clock.zone), fold: field(clock.fold) as ClockSettings['fold'] },
    pay: { threshold: number(pay.threshold, 0, 168), rate: number(pay.rate, 0, 100000),
      multiplier: number(pay.multiplier, 0, 10), currency: field(pay.currency) as Currency },
  };
  validateSettings(settings);
  const entries = Object.entries(object(root.actuals));
  if (entries.length > MAX_RECORDS) throw new Error('A workspace can contain up to 1,000 actual shifts.');
  const actuals = Object.fromEntries(entries.map(([date, value]) => {
    dateValue(date);
    const shift = readShift(value);
    measure(date, shift, settings.clock);
    return [date, shift];
  }));
  if (root.version === 1) {
    if (root.exceptions !== undefined) throw new Error('Shift exceptions require backup version 2.');
    return { version: 1, settings, actuals };
  }
  const overrides = Object.entries(object(root.exceptions));
  if (overrides.length > MAX_RECORDS) throw new Error('A workspace can contain up to 1,000 shift exceptions.');
  const exceptions: Record<string, PatternCode> = Object.fromEntries(overrides.map(([date, code]) => {
    dateValue(date);
    if (code !== 'D' && code !== 'N' && code !== 'O') throw new Error('Invalid shift exception.');
    return [date, code];
  }));
  return { version: 2, settings, actuals, exceptions };
}

export function typeAt(date: string, anchor: string, pattern: string): PatternCode {
  const codes = normalizePattern(pattern);
  const shift = daysBetween(anchor, date);
  return codes[((shift % codes.length) + codes.length) % codes.length] as PatternCode;
}

/** Override a single planned date without changing the rotation or the actual shift. */
export function setShiftException(workspace: Workspace, date: string, code: PatternCode | null): Workspace {
  dateValue(date);
  const exceptions = { ...workspace.exceptions };
  if (code === null) delete exceptions[date];
  else exceptions[date] = code;
  // Retain a v2 envelope even when the last override is removed. Older clients must not silently erase overrides.
  return readWorkspace({ ...workspace, version: 2, exceptions });
}

export function monthDates(month: string): string[] {
  const first = month + '-01';
  const date = new Date(dateValue(first));
  const monthLength = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  return Array.from({ length: monthLength }, (_, index) => addDays(first, index));
}

/** Consecutive complete civil months; reject rather than silently truncate the supported range. */
export function exportDates(month: string, count: number): string[] {
  const first = new Date(dateValue(month + '-01'));
  if (![1, 3, 6, 12].includes(count)) throw new Error('Choose 1, 3, 6 or 12 export months.');
  const dates: string[] = [];
  for (let i = 0; i < count; i++) {
    const next = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + i, 1));
    const key = next.toISOString().slice(0, 7);
    dates.push(...monthDates(key));
  }
  return dates;
}

export function weekday(date: string): number {
  return (new Date(dateValue(date)).getUTCDay() + 6) % 7;
}

export function weekKey(date: string): string {
  const monday = new Date(dateValue(date) - weekday(date) * 86_400_000);
  return monday.toISOString().slice(0, 10);
}

export function rowFor(date: string, workspace: Workspace): PlannerRow {
  const { settings, actuals } = workspace;
  const baseType = typeAt(date, settings.anchor, settings.pattern);
  const type = workspace.exceptions?.[date] ?? baseType;
  const planned = type === 'O' ? null : type === 'D' ? settings.day : settings.night;
  const actual = actuals[date] ?? null;
  let plannedMinutes: number | null = planned ? null : 0;
  let actualMinutes: number | null = null;
  const errors = [];
  if (planned) {
    try { plannedMinutes = measure(date, planned, settings.clock).net; }
    catch (error) { errors.push('Planned shift. ' + (error as Error).message); }
  }
  if (actual) {
    try { actualMinutes = measure(date, actual, settings.clock).net; }
    catch (error) { errors.push('Actual shift. ' + (error as Error).message); }
  }
  return { date, type, planned, actual, plannedMinutes, actualMinutes, problem: errors.join(' ') || null };
}

export function summary(dates: string[], workspace: Workspace) {
  const firstDate = dates[0]!;
  const lastDate = dates.at(-1)!;
  let plannedMinutes = 0;
  let actualMinutes = 0;
  let variance = 0;
  let comparableCount = 0;
  let problems = 0;
  for (const date of dates) {
    const row = rowFor(date, workspace);
    plannedMinutes += row.plannedMinutes ?? 0;
    actualMinutes += row.actualMinutes ?? 0;
    if (row.actualMinutes !== null && row.plannedMinutes !== null) {
      comparableCount += 1;
      variance += row.actualMinutes - row.plannedMinutes;
    }
    if (row.problem) problems += 1;
  }
  let regular = 0;
  let extra = 0;
  let pay = 0;
  let week = '';
  let previousMinutes = 0;
  const policy = workspace.settings.pay;
  const entries = Object.entries(workspace.actuals)
    .filter(([date]) => date >= weekKey(firstDate) && date <= lastDate)
    .sort(([left], [right]) => left.localeCompare(right));
  for (const [date, shift] of entries) {
    if (weekKey(date) !== week) {
      week = weekKey(date);
      previousMinutes = 0;
    }
    const minutes = measure(date, shift, workspace.settings.clock).net;
    const allocated = overtime(previousMinutes + minutes, policy.threshold * 60, policy.rate, policy.multiplier);
    const previous = overtime(previousMinutes, policy.threshold * 60, policy.rate, policy.multiplier);
    previousMinutes += minutes;
    if (date < firstDate) continue;
    regular += allocated.regular - previous.regular;
    extra += allocated.extra - previous.extra;
    pay += allocated.pay - previous.pay;
  }
  return { plannedMinutes, actualMinutes, variance: comparableCount ? variance : null, problems, regular, extra, pay };
}
