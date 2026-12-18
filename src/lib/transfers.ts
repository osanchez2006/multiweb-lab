import { measure, zonedInstant } from './time.ts';
import { rowFor, type Workspace } from './workspace.ts';

function cell(value: string | number): string {
  let safe = String(value);
  if (typeof value === 'string' && /^[\s\uFEFF]*[=+\-@\t\r\n]/u.test(safe.normalize('NFKC'))) safe = "'" + safe;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function timesheetCsv(dates: string[], workspace: Workspace): string {
  const rows: (string | number)[][] = [[
    'Date (shift start)', 'Planned code', 'Planned start', 'Planned end', 'Planned unpaid minutes',
    'Planned net minutes', 'Actual start', 'Actual end', 'Actual unpaid minutes', 'Actual net minutes',
    'Actual minus planned minutes (logged dates)', 'Mode', 'Time zone (elapsed only)', 'Issue',
  ]];
  for (const date of dates) {
    const row = rowFor(date, workspace);
    const minutes = (breaks: number[] | undefined) => breaks?.reduce((total, value) => total + value, 0) ?? '';
    rows.push([
      date, row.type, row.planned?.start ?? '', row.planned?.end ?? '', minutes(row.planned?.breaks),
      row.plannedMinutes ?? '', row.actual?.start ?? '', row.actual?.end ?? '', minutes(row.actual?.breaks),
      row.actualMinutes ?? '', row.actualMinutes === null || row.plannedMinutes === null ? '' : row.actualMinutes - row.plannedMinutes,
      workspace.settings.clock.mode, workspace.settings.clock.mode === 'elapsed' ? workspace.settings.clock.zone : '',
      row.problem ?? '',
    ]);
  }
  return rows.map(row => row.map(cell).join(',')).join('\r\n') + '\r\n';
}

function icalDate(date: string, time: string): string {
  return date.replaceAll('-', '') + 'T' + time.replace(':', '') + '00';
}

function icalInstant(timestamp: number): string {
  return new Date(timestamp).toISOString().replaceAll(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function calendarIcs(dates: string[], workspace: Workspace, timestamp = Date.now(), calendarIdentifier = ''): string {
  const identifier = calendarIdentifier.trim().toLowerCase();
  if (identifier && !/^[a-z0-9][a-z0-9-]{0,19}$/.test(identifier)) throw new Error('Use up to 20 letters, digits or hyphens for the calendar identifier.');
  const { clock } = workspace.settings;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Multiweb Lab//Work Toolkit//EN', 'CALSCALE:GREGORIAN'];
  for (const date of dates) {
    const row = rowFor(date, workspace);
    if (!row.planned) continue;
    const shift = row.planned;
    const period = measure(date, shift, clock);
    function stamp(eventDate: string, time: string) {
      return clock.mode === 'wall' ? icalDate(eventDate, time)
        : icalInstant(zonedInstant(eventDate, time, clock.zone, clock.fold));
    }
    lines.push('BEGIN:VEVENT', 'UID:' + date + (identifier ? '-' + identifier : '') + '@work-toolkit.multiweblab.local',
      'DTSTAMP:' + icalInstant(timestamp), 'DTSTART:' + stamp(date, shift.start),
      'DTEND:' + stamp(period.endDate, shift.end), 'SUMMARY:' + (row.type === 'D' ? 'Day shift' : 'Night shift'),
      'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
