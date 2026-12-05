export const MIN_DATE = '1970-01-01';
export const MAX_DATE = '2100-12-31';
const DAY = 86_400_000;
const MINUTE = 60_000;

export type ClockMode = 'wall' | 'elapsed';
export type Fold = 'earlier' | 'later';
export type ClockSettings = { mode: ClockMode; zone: string; fold: Fold };
export type Shift = { start: string; end: string; breaks: number[] };
const formatterCache = new Map<string, Intl.DateTimeFormat>();

export function dateValue(date: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < MIN_DATE || date > MAX_DATE) {
    throw new Error('Use a date between 1970 and 2100.');
  }
  const timestamp = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
    throw new Error('Enter a real calendar date.');
  }
  return timestamp;
}

export function addDays(date: string, days: number): string {
  const result = new Date(dateValue(date) + days * DAY).toISOString().slice(0, 10);
  dateValue(result);
  return result;
}

export function daysBetween(from: string, to: string): number {
  return (dateValue(to) - dateValue(from)) / DAY;
}

export function timeValue(value: string): number {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new Error('Enter a clock time in HH:MM format.');
  }
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

export function breakValues(value: string): number[] {
  if (!value.trim()) return [];
  const parts = value.split(',').map(part => part.trim());
  if (parts.length > 12 || parts.some(part => !/^\d{1,4}$/.test(part))) {
    throw new Error('Enter up to 12 whole-minute breaks, separated by commas.');
  }
  const minutes = parts.map(Number);
  if (minutes.some(amount => amount > 1440)) {
    throw new Error('Each break must be between 0 and 1440 minutes.');
  }
  return minutes;
}

export function sumBreaks(values: number[]): number {
  if (values.length > 12 || values.some(value => !Number.isInteger(value) || value < 0 || value > 1440)) {
    throw new Error('Use up to 12 breaks of 0 to 1440 whole minutes each.');
  }
  return values.reduce((total, value) => total + value, 0);
}

function zoneFormatter(zone: string): Intl.DateTimeFormat {
  const cached = formatterCache.get(zone);
  if (cached) return cached;
  if (!/^[A-Za-z][A-Za-z0-9_+\-/]{0,80}$/.test(zone)) {
    throw new Error('Enter an IANA time zone such as Europe/Madrid.');
  }
  try {
    const formatter = new Intl.DateTimeFormat('en-GB-u-ca-gregory-nu-latn', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
    if (formatterCache.size >= 24) formatterCache.clear();
    formatterCache.set(zone, formatter);
    return formatter;
  } catch {
    throw new Error('Enter an IANA time zone such as Europe/Madrid.');
  }
}

export function validateClock(clock: ClockSettings): void {
  if (clock.mode !== 'wall' && clock.mode !== 'elapsed') throw new Error('Choose a time calculation mode.');
  if (clock.fold !== 'earlier' && clock.fold !== 'later') throw new Error('Choose how to handle repeated clock times.');
  zoneFormatter(clock.zone);
}

function localTimestamp(formatter: Intl.DateTimeFormat, instant: number): number {
  const parts = Object.fromEntries(formatter.formatToParts(instant).map(part => [part.type, part.value]));
  return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(parts.hour), Number(parts.minute), Number(parts.second));
}

export function zonedInstant(date: string, time: string, zone: string, fold: Fold): number {
  const formatter = zoneFormatter(zone);
  const target = dateValue(date) + timeValue(time) * MINUTE;
  const offsets = new Set<number>();
  for (let hours = -36; hours <= 36; hours += 6) {
    const probe = target + hours * 60 * MINUTE;
    offsets.add(localTimestamp(formatter, probe) - probe);
  }
  const candidates = Array.from(offsets, offset => target - offset)
    .filter(instant => localTimestamp(formatter, instant) === target)
    .sort((left, right) => left - right);
  if (candidates.length === 0) {
    throw new Error(date + ' at ' + time + ' does not exist in ' + zone + '. Choose a valid clock time.');
  }
  return fold === 'earlier' ? candidates[0]! : candidates[candidates.length - 1]!;
}

export function measure(
  date: string, shift: Shift, clock: ClockSettings, explicitEndDate?: string,
): { gross: number; unpaid: number; net: number; endDate: string } {
  const from = timeValue(shift.start);
  const to = timeValue(shift.end);
  const endDate = explicitEndDate ?? (to < from ? addDays(date, 1) : date);
  const days = daysBetween(date, endDate);
  if (days < 0 || days > 31) throw new Error('Use an end date within 31 days of the start.');
  const wallMinutes = days * 1440 + to - from;
  const gross = clock.mode === 'wall' ? wallMinutes
    : (zonedInstant(endDate, shift.end, clock.zone, clock.fold)
      - zonedInstant(date, shift.start, clock.zone, clock.fold)) / MINUTE;
  if (gross < 0) throw new Error('The end must be at or after the start.');
  const unpaid = sumBreaks(shift.breaks);
  if (unpaid > gross) throw new Error('Unpaid breaks cannot exceed the shift duration.');
  return { gross, unpaid, net: gross - unpaid, endDate };
}

export function validateShift(shift: Shift): void {
  const start = timeValue(shift.start);
  const end = timeValue(shift.end);
  if (start === end) throw new Error('Choose different start and end times for a shift.');
  sumBreaks(shift.breaks);
}

export function wholeOrDecimalHours(value: string): number {
  if (!/^\d{1,4}(?:\.\d{1,6})?$/.test(value) || Number(value) > 9999) {
    throw new Error('Enter hours from 0 to 9999 using a decimal point.');
  }
  return Number(value);
}

export function durationMinutes(value: string): number {
  if (!/^\d{1,4}:[0-5]\d$/.test(value)) throw new Error('Enter a duration like 7:45.');
  const [hours, minutes] = value.split(':').map(Number);
  return hours! * 60 + minutes!;
}

export function hhmm(minutes: number): string {
  const rounded = Math.round(Math.abs(minutes));
  return (minutes < 0 ? '−' : '') + Math.floor(rounded / 60) + ':' + String(rounded % 60).padStart(2, '0');
}

export function overtime(minutes: number, threshold: number, rate: number, multiplier: number) {
  if (![minutes, threshold, rate, multiplier].every(value => Number.isFinite(value) && value >= 0)) {
    throw new Error('Hours, rate and multiplier must be non-negative.');
  }
  const regular = Math.min(minutes, threshold);
  const extra = Math.max(0, minutes - threshold);
  return { regular, extra, pay: (regular + extra * multiplier) * rate / 60 };
}
