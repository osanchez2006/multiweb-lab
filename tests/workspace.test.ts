import assert from 'node:assert/strict';
import test from 'node:test';
import { calendarIcs, timesheetCsv } from '../src/lib/transfers.ts';
import { defaultWorkspace, monthDates, normalizePattern, readWorkspace, rowFor,
  summary, typeAt, weekKey, exportDates, setShiftException } from '../src/lib/workspace.ts';

test('a 4-on 4-off cycle retains phase through leap day and dates before the anchor', () => {
  const anchor = '2024-02-27';
  const days = ['2024-02-26', ...monthDates('2024-02').slice(-3), ...monthDates('2024-03').slice(0, 6)];
  assert.equal(days.map(day => typeAt(day, anchor, 'DDDDOOOO')).join(''), 'ODDDDOOOOD');
});
test('custom cycles support day, night and off symbols and reject invalid patterns', () => {
  const pattern = normalizePattern('d,n o d');
  assert.equal(pattern, 'DNOD');
  assert.equal(typeAt('2024-06-02', '2024-06-01', pattern), 'N');
  assert.equal(typeAt('2024-06-03', '2024-06-01', pattern), 'O');
  assert.equal(typeAt('2024-06-05', '2024-06-01', pattern), 'D');
  assert.throws(() => normalizePattern('OOO'), /including at least one shift/);
  assert.throws(() => normalizePattern('DAY'), /D, N or O/);
});
test('February length and Monday week boundary reflect real civil dates', () => {
  assert.equal(monthDates('2024-02').length, 29);
  assert.equal(monthDates('2025-02').length, 28);
  assert.equal(weekKey('2025-01-01'), '2024-12-30');
  assert.equal(weekKey('2025-01-05'), '2024-12-30');
  assert.equal(weekKey('2025-01-06'), '2025-01-06');
});
test('weekly hours from the previous month contribute to the first partial week', () => {
  const workspace = defaultWorkspace('2025-03-31');
  workspace.settings.pattern = 'D';
  workspace.settings.day = { start: '07:00', end: '15:00', breaks: [] };
  workspace.settings.pay = { threshold: 10, rate: 20, multiplier: 1.5, currency: 'USD' };
  workspace.actuals = {
    '2025-03-31': workspace.settings.day,
    '2025-04-01': workspace.settings.day,
  };
  assert.deepEqual(summary(['2025-04-01', '2025-04-02'], workspace), {
    plannedMinutes: 960, actualMinutes: 480, variance: 0, problems: 0, regular: 120, extra: 360, pay: 220,
  });
  const week = summary(['2025-03-31', '2025-04-01'], workspace);
  assert.equal(week.pay, 380);
});
test('variance separates unlogged dates, unplanned logged shifts and unavailable plans', () => {
  const workspace = defaultWorkspace('2025-03-29', 'Europe/Madrid');
  workspace.settings.clock.mode = 'elapsed';
  workspace.settings.pattern = 'ODO';
  workspace.settings.day = { start: '02:30', end: '05:30', breaks: [] };
  workspace.actuals['2025-03-30'] = { start: '03:15', end: '05:15', breaks: [] };
  workspace.actuals['2025-03-31'] = { start: '07:00', end: '08:00', breaks: [] };
  assert.match(rowFor('2025-03-30', workspace).problem!, /Planned shift.*02:30 does not exist/);
  assert.equal(summary(['2025-03-30'], workspace).variance, null);
  assert.equal(summary(['2025-03-30', '2025-03-31'], workspace).variance, 60);
  assert.equal(summary(['2025-03-29'], workspace).variance, null);
});
test('JSON import round-trips valid data and rejects version, dates and invalid shifts', () => {
  const workspace = defaultWorkspace('2025-01-15');
  workspace.actuals['2025-01-15'] = { start: '20:00', end: '04:30', breaks: [30, 10] };
  const encoded = JSON.parse(JSON.stringify(workspace));
  assert.deepEqual(readWorkspace({ ...encoded, extra: 'ignored' }), workspace);
  assert.throws(() => readWorkspace({ ...encoded, version: 3 }), /version is unsupported/);
  assert.throws(() => readWorkspace({ ...encoded, actuals: { '2025-02-29': workspace.actuals['2025-01-15'] } }), /real calendar date/);
  assert.throws(() => readWorkspace({ ...encoded, actuals: { '2025-01-15': { start: '07:00', end: '08:00', breaks: [61] } } }), /cannot exceed/);
});
test('CSV preserves planned and actual durations, integer minutes and negative variance', () => {
  const workspace = defaultWorkspace('2025-01-15');
  workspace.actuals['2025-01-15'] = { start: '07:00', end: '18:30', breaks: [30] };
  const csv = timesheetCsv(['2025-01-15'], workspace);
  assert.match(csv, /"2025-01-15","D","07:00","19:00","30","690","07:00","18:30","30","660","-30","wall","",""\r\n$/);
});
test('calendar export assigns overnight end to the next date and omits days off', () => {
  const workspace = defaultWorkspace('2025-01-31');
  workspace.settings.pattern = 'NO';
  const ics = calendarIcs(['2025-01-31', '2025-02-01'], workspace, Date.parse('2025-01-01T00:00:00Z'));
  assert.match(ics, /DTSTAMP:20250101T000000Z\r\nDTSTART:20250131T190000\r\nDTEND:20250201T070000/);
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 1);
});
test('calendar export timestamps the chosen DST occurrence in UTC', () => {
  const workspace = defaultWorkspace('2025-10-26', 'Europe/Madrid');
  workspace.settings.clock = { mode: 'elapsed', zone: 'Europe/Madrid', fold: 'later' };
  workspace.settings.day = { start: '02:15', end: '03:15', breaks: [] };
  const ics = calendarIcs(['2025-10-26'], workspace);
  assert.match(ics, /DTSTART:20251026T011500Z\r\nDTEND:20251026T021500Z/);
});


test('calendar identifiers distinguish overlapping schedules and preserve legacy event IDs',()=>{const workspace=defaultWorkspace('2025-01-15');const dates=['2025-01-15'];const time=Date.parse('2025-01-01T00:00:00Z');assert.match(calendarIcs(dates,workspace,time),/UID:2025-01-15@work-toolkit/);const first=calendarIcs(dates,workspace,time,'Rota-A');const second=calendarIcs(dates,workspace,time,'rota-b');assert.match(first,/UID:2025-01-15-rota-a@work-toolkit/);assert.match(second,/UID:2025-01-15-rota-b@work-toolkit/);assert.equal(calendarIcs(dates,workspace,time,'rota-a'),first);assert.throws(()=>calendarIcs(dates,workspace,time,'bad\nname'),/calendar identifier/);});


test('export ranges cover full civil months, including leap day and year rollover',()=>{const leap=exportDates('2024-02',3);assert.equal(leap.length,90);assert.equal(leap[0],'2024-02-01');assert.equal(leap.at(-1),'2024-04-30');assert.ok(leap.includes('2024-02-29'));const annual=exportDates('2023-12',12);assert.equal(annual.length,366);assert.equal(annual.at(-1),'2024-11-30');assert.equal(new Set(annual).size,366);assert.throws(()=>exportDates('2100-12',3),/1970 and 2100/);assert.throws(()=>exportDates('2024-02',2),/export months/);});


test('single-date exceptions preserve rotation and actuals, migrate backups and flow into exports',()=>{const original=defaultWorkspace('2025-01-15');original.actuals['2025-01-15']={start:'07:00',end:'15:00',breaks:[]};const next=setShiftException(original,'2025-01-15','O');assert.equal(next.version,2);assert.equal(rowFor('2025-01-15',next).plannedMinutes,0);assert.equal(rowFor('2025-01-15',next).actualMinutes,480);assert.equal(summary(['2025-01-15'],next).variance,480);assert.equal(rowFor('2025-01-16',next).type,'D');assert.equal(rowFor('2025-01-15',original).type,'D');assert.equal(calendarIcs(['2025-01-15'],next).includes('BEGIN:VEVENT'),false);assert.match(timesheetCsv(['2025-01-15'],next),/"2025-01-15","O"/);const restored=readWorkspace(JSON.parse(JSON.stringify(next)));assert.deepEqual(restored,next);const night=setShiftException(restored,'2025-01-15','N');assert.match(calendarIcs(['2025-01-15'],night),/DTEND:20250116T070000/);assert.equal(rowFor('2025-01-15',setShiftException(night,'2025-01-15',null)).type,'D');assert.throws(()=>readWorkspace({...next,exceptions:{'2025-02-29':'D'}}),/real calendar date/);assert.throws(()=>readWorkspace({...next,exceptions:{'2025-01-15':'X'}}),/Invalid shift exception/);assert.throws(()=>readWorkspace({...next,version:1}),/require backup version 2/);});
