import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, breakValues, dateValue, durationMinutes, hhmm, measure, overtime,
  wholeOrDecimalHours, zonedInstant, type ClockSettings } from '../src/lib/time.ts';

const wall: ClockSettings = { mode: 'wall', zone: 'UTC', fold: 'earlier' };
const elapsed = (zone: string, fold: ClockSettings['fold'] = 'earlier'): ClockSettings => ({ mode: 'elapsed', zone, fold });

const spans: Array<[string, string, string, string, number[], number, string?]> = [
  ['ordinary shift', '2025-01-15', '07:00', '15:30', [], 510],
  ['overnight shift', '2025-01-15', '22:45', '06:15', [], 450],
  ['two unpaid breaks', '2025-01-15', '07:00', '15:30', [30, 10], 470],
  ['unpaid breaks across midnight', '2025-01-31', '22:00', '06:00', [30, 30], 420],
  ['leap day in interval', '2024-02-28', '23:30', '01:00', [], 1530, '2024-03-01'],
  ['non-leap February', '2025-02-28', '23:30', '01:00', [], 90, '2025-03-01'],
  ['crossing New Year', '2024-12-31', '19:00', '07:00', [], 2160, '2025-01-02'],
  ['equal clocks without end date', '2025-01-15', '00:00', '00:00', [], 0],
  ['equal clocks on consecutive dates', '2025-01-15', '07:00', '07:00', [], 1440, '2025-01-16'],
  ['exactly one hour of unpaid time', '2025-01-15', '07:00', '08:00', [60], 0],
  ['midnight ending at the start of the next date', '2025-01-15', '23:30', '00:00', [], 30],
];
for (const [label, date, start, end, breaks, net, endDate] of spans) {
  test(label, () => assert.equal(measure(date, { start, end, breaks }, wall, endDate).net, net));
}

const zonedSpans: Array<[string, string, string, string, ClockSettings, number]> = [
  ['Madrid spring gap', '2025-03-30', '01:15', '04:15', elapsed('Europe/Madrid'), 120],
  ['Madrid autumn repeat', '2025-10-26', '01:30', '03:30', elapsed('Europe/Madrid'), 180],
  ['Madrid first 02:15', '2025-10-26', '02:15', '03:15', elapsed('Europe/Madrid'), 120],
  ['Madrid second 02:15', '2025-10-26', '02:15', '03:15', elapsed('Europe/Madrid', 'later'), 60],
  ['New York spring gap', '2025-03-09', '01:15', '04:15', elapsed('America/New_York'), 120],
  ['Lord Howe half-hour repeat', '2025-04-06', '01:00', '03:00', elapsed('Australia/Lord_Howe'), 150],
  ['Kolkata half-hour offset', '2025-01-15', '22:00', '06:00', elapsed('Asia/Kolkata'), 480],
  ['UTC through spring Sunday', '2025-03-30', '01:15', '04:15', elapsed('UTC'), 180],
];
for (const [label, date, start, end, clock, net] of zonedSpans) {
  test(label, () => assert.equal(measure(date, { start, end, breaks: [] }, clock).net, net));
}

test('a clock that skips 02:30 reports the exact invalid local time', () => {
  assert.throws(() => zonedInstant('2025-03-30', '02:30', 'Europe/Madrid', 'earlier'), /02:30 does not exist/);
});
test('calendar and duration validation rejects invented dates, backwards dates and overlong spans', () => {
  assert.throws(() => dateValue('2025-02-29'), /real calendar date/);
  assert.throws(() => measure('2025-01-15', { start: '08:00', end: '09:00', breaks: [] }, wall, '2025-01-14'), /within 31 days/);
  assert.throws(() => measure('2025-01-01', { start: '08:00', end: '09:00', breaks: [] }, wall, '2025-02-02'), /within 31 days/);
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
});
test('invalid inputs report impossible clock, zone and break combinations', () => {
  assert.throws(() => measure('2025-01-15', { start: '24:00', end: '01:00', breaks: [] }, wall), /HH:MM/);
  assert.throws(() => zonedInstant('2025-01-15', '01:00', 'Europe/Invalid', 'earlier'), /IANA time zone/);
  assert.throws(() => measure('2025-01-15', { start: '07:00', end: '08:00', breaks: [45, 16] }, wall), /cannot exceed/);
  assert.throws(() => breakValues('20,,10'), /whole-minute breaks/);
  assert.throws(() => breakValues('15, -3'), /whole-minute breaks/);
  assert.deepEqual(breakValues('30, 10, 0'), [30, 10, 0]);
});
test('decimal hours display rounds only the formatted total', () => {
  assert.equal(durationMinutes('7:45') / 60, 7.75);
  assert.equal(hhmm(wholeOrDecimalHours('7.30') * 60), '7:18');
  assert.equal(hhmm(wholeOrDecimalHours('9.9999') * 60), '10:00');
  assert.equal(hhmm(-25), '−0:25');
  assert.throws(() => durationMinutes('7:77'), /duration like/);
  assert.throws(() => wholeOrDecimalHours('10.5x'), /decimal point/);
});
test('overtime pays USD 995 for 46.5 hours with a 40-hour threshold and 1.5 multiplier', () => {
  assert.deepEqual(overtime(46.5 * 60, 40 * 60, 20, 1.5), { regular: 2400, extra: 390, pay: 995 });
});
test('overtime is zero at the threshold and a zero threshold applies the supplied multiplier', () => {
  assert.deepEqual(overtime(2400, 2400, 18, 2), { regular: 2400, extra: 0, pay: 720 });
  assert.deepEqual(overtime(75, 0, 18, 2), { regular: 0, extra: 75, pay: 45 });
  assert.throws(() => overtime(60, -1, 18, 2), /non-negative/);
});
