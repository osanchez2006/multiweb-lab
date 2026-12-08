import { breakValues, dateValue, hhmm, MAX_DATE, measure, MIN_DATE, validateShift,
  type ClockSettings, type Shift } from '../lib/time';
import { defaultWorkspace, MAX_IMPORT_BYTES, MAX_RECORDS, monthDates, normalizePattern, readWorkspace,
  rowFor, STORAGE_KEY, summary, exportDates, setShiftException, typeAt, type PatternCode, weekKey, weekday, type Currency, type Settings, type Workspace } from '../lib/workspace';
import { calendarIcs, timesheetCsv } from '../lib/transfers';
import { input, money, value } from './form';

function find<T extends HTMLElement = HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function localDate(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const today = localDate();
let workspace = defaultWorkspace(today, zone);
let selected = today;
let cached: string | null = null;
let storageReady = true;
let restoreRequired = false;
let workspaceRevision = 0;

const status = find('workspace-status');
const workspaceError = find('workspace-error');
const recoverOriginal = find<HTMLButtonElement>('recover-original');
const actualForm = find<HTMLFormElement>('actual-form');
const rotation = find<HTMLDetailsElement>('rotation');
const rotationForm = find<HTMLFormElement>('rotation-form');
const patternPreset = find<HTMLSelectElement>('pattern-preset');
const dateInput = find<HTMLInputElement>('date-input');
const monthInput = find<HTMLInputElement>('month-input');
const calendar = find('calendar-grid');
const actualError = find('actual-error');
const rotationError = find('rotation-error');
const exportError = find('export-error');
const copyPlan = find<HTMLButtonElement>('copy-plan');
const removeActual = find<HTMLButtonElement>('remove-actual');
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const monthFormat = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'full', timeZone: 'UTC' });

try {
  cached = localStorage.getItem(STORAGE_KEY);
} catch {
  storageReady = false;
  workspaceError.textContent = 'Browser storage is unavailable. Use a JSON backup to keep any changes from this session.';
}
if (cached !== null) {
  try {
    workspace = readWorkspace(JSON.parse(cached));
  } catch {
    restoreRequired = true;
    recoverOriginal.hidden = false;
    workspaceError.textContent = 'Saved data could not be opened. Download the original data before restoring a compatible JSON backup.';
  }
}

function persist(next: Workspace, restoring = false) {
  if (restoreRequired && !restoring) throw new Error('Restore a backup before editing this workspace.');
  if (storageReady) {
    try {
      if (localStorage.getItem(STORAGE_KEY) !== cached) {
        throw new Error('The saved workspace changed in another tab. Reload this page before saving.');
      }
      const payload = JSON.stringify(next);
      localStorage.setItem(STORAGE_KEY, payload);
      cached = payload;
      restoreRequired = false;
      recoverOriginal.hidden = true;
      workspaceError.textContent = '';
    } catch (issue) {
      if ((issue as Error).message.startsWith('The saved workspace')) throw issue;
      storageReady = false;
      workspaceError.textContent = 'Browser storage could not save this change. Download a JSON backup before leaving.';
    }
  }
  workspace = next;
  workspaceRevision += 1;
}

function readRotation(): Settings {
  const mode = value(rotationForm, 'mode') as ClockSettings['mode'];
  return {
    anchor: value(rotationForm, 'anchor'), pattern: normalizePattern(value(rotationForm, 'pattern')),
    day: { start: value(rotationForm, 'dayStart'), end: value(rotationForm, 'dayEnd'),
      breaks: breakValues(value(rotationForm, 'dayBreaks')) },
    night: { start: value(rotationForm, 'nightStart'), end: value(rotationForm, 'nightEnd'),
      breaks: breakValues(value(rotationForm, 'nightBreaks')) },
    clock: mode === 'wall' ? { ...workspace.settings.clock, mode } : {
      mode, zone: value(rotationForm, 'zone').trim(), fold: value(rotationForm, 'fold') as ClockSettings['fold'],
    },
    pay: { threshold: Number(value(rotationForm, 'threshold')), rate: Number(value(rotationForm, 'rate')),
      multiplier: Number(value(rotationForm, 'multiplier')), currency: value(rotationForm, 'currency') as Currency },
  };
}

function syncPreset() {
  const pattern = value(rotationForm, 'pattern').toUpperCase().replace(/[\s,]/g, '');
  patternPreset.value = Array.from(patternPreset.options).some(option => option.value === pattern) ? pattern : 'custom';
}

function syncElapsed() {
  const panel = rotationForm.querySelector<HTMLElement>('[data-elapsed]')!;
  panel.hidden = value(rotationForm, 'mode') === 'wall';
  input(rotationForm, 'zone').disabled = panel.hidden;
  input(rotationForm, 'fold').disabled = panel.hidden;
}

function renderSettings() {
  const data = workspace.settings;
  const values = {
    anchor: data.anchor, pattern: data.pattern,
    dayStart: data.day.start, dayEnd: data.day.end, dayBreaks: data.day.breaks.join(', '),
    nightStart: data.night.start, nightEnd: data.night.end, nightBreaks: data.night.breaks.join(', '),
    mode: data.clock.mode, zone: data.clock.zone, fold: data.clock.fold,
    threshold: String(data.pay.threshold), rate: String(data.pay.rate),
    multiplier: String(data.pay.multiplier), currency: data.pay.currency,
  };
  for (const [name, dataValue] of Object.entries(values)) input(rotationForm, name).value = dataValue;
  syncPreset();
  syncElapsed();
}

function setActualForm(shift: Shift | null) {
  input(actualForm, 'start').value = shift?.start ?? '';
  input(actualForm, 'end').value = shift?.end ?? '';
  input(actualForm, 'breaks').value = shift?.breaks.join(', ') ?? '';
}

function dateRangeForWeek(date: string): string[] {
  const split = weekKey(date);
  return Array.from({ length: 7 }, (_, index) =>
    new Date(Date.parse(split + 'T00:00:00Z') + index * 86_400_000).toISOString().slice(0, 10),
  ).filter(day => day >= MIN_DATE && day <= MAX_DATE);
}

function term(name: string, value: string) {
  const block = document.createElement('div');
  const label = document.createElement('dt');
  const data = document.createElement('dd');
  label.textContent = name;
  data.textContent = value;
  block.append(label, data);
  return block;
}

function renderMetrics(id: string, dates: string[]) {
  const result = summary(dates, workspace);
  const items = [
    term('Planned', hhmm(result.plannedMinutes)), term('Actual', hhmm(result.actualMinutes)),
    term('Variance', result.variance === null ? '—' : (result.variance > 0 ? '+' : '') + hhmm(result.variance)),
    term('Overtime', hhmm(result.extra)), term('Gross estimate', money(result.pay, workspace.settings.pay.currency)),
  ];
  if (result.problems > 0) items.push(term('Shifts to review', String(result.problems)));
  find(id).replaceChildren(...items);
}

function renderCalendar(month: string, dates: string[], focusedDate: string | null) {
  calendar.replaceChildren();
  for (const day of weekdays) {
    const label = document.createElement('span');
    label.className = 'calendar-weekday';
    label.textContent = day;
    calendar.append(label);
  }
  for (let i = 0; i < weekday(dates[0]!); i++) calendar.append(document.createElement('span'));
  for (const day of dates) {
    const row = rowFor(day, workspace);
    const button = document.createElement('button');
    const code = row.type === 'D' ? 'Day shift' : row.type === 'N' ? 'Night shift' : 'Off';
    button.type = 'button';
    button.className = 'calendar-day' + (row.type === 'D' ? ' is-day' : row.type === 'N' ? ' is-night' : '');
    button.dataset.date = day;
    button.setAttribute('aria-pressed', String(day === selected));
    button.setAttribute('aria-label', dateFormat.format(dateValue(day)) + ', ' + code
      + (workspace.exceptions?.[day] ? ', planned exception' : '') + (row.actual ? ', actual logged' : '') + (row.problem ? ', check shift' : ''));
    button.append(String(Number(day.slice(8))));
    if (row.actual || row.problem || workspace.exceptions?.[day]) {
      const note = document.createElement('span');
      note.className = 'logged';
      note.textContent = row.problem ? 'Check' : row.actual ? 'Logged' : 'Changed';
      button.append(note);
    }
    calendar.append(button);
    if (day === focusedDate) button.focus();
  }
  find('month-name').textContent = monthFormat.format(dateValue(month + '-01'));
}

function renderReport(dates: string[]) {
  const report = find('logged-report');
  const rows = dates.map(date => rowFor(date, workspace)).filter(row => row.actual || row.problem);
  const title = document.createElement('h3');
  title.textContent = 'Logged dates and issues';
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'subtle';
    empty.textContent = 'No actual shifts are logged for this month.';
    report.replaceChildren(title, empty);
    return;
  }
  const list = document.createElement('ul');
  list.className = 'data-list';
  for (const row of rows) {
    const line = document.createElement('li');
    line.textContent = row.date + ' · ' + (row.actualMinutes === null ? 'No actual duration' : hhmm(row.actualMinutes) + ' actual')
      + ' · ' + (row.plannedMinutes === null ? 'Planned duration unavailable' : hhmm(row.plannedMinutes) + ' planned')
      + (row.problem ? ' · ' + row.problem : '');
    list.append(line);
  }
  report.replaceChildren(title, list);
}

function render(focusedDate: string | null = null) {
  const month = selected.slice(0, 7);
  const dates = monthDates(month);
  const week = dateRangeForWeek(selected);
  dateInput.value = selected;
  monthInput.value = month;
  find<HTMLButtonElement>('previous-month').disabled = month === MIN_DATE.slice(0, 7);
  find<HTMLButtonElement>('next-month').disabled = month === MAX_DATE.slice(0, 7);
  renderCalendar(month, dates, focusedDate);
  renderMetrics('month-metrics', dates);
  renderMetrics('week-metrics', week);
  renderReport(dates);
  find('period-week').textContent = 'Week of ' + weekKey(selected);
  const row = rowFor(selected, workspace);
  find('selected-date').textContent = dateFormat.format(dateValue(selected));
  find('selected-plan').textContent = row.planned
    ? 'Planned ' + row.planned.start + '–' + row.planned.end
      + (row.plannedMinutes === null ? '' : ' · ' + hhmm(row.plannedMinutes) + ' net')
    : 'No planned shift.';
  find('selected-problem').textContent = row.problem ?? '';
  const exception = workspace.exceptions?.[selected];
  find<HTMLSelectElement>('shift-exception').value = exception ?? 'rotation';
  find('exception-note').textContent = 'Rotation: ' + ({D:'Day shift',N:'Night shift',O:'Off'}[typeAt(selected,workspace.settings.anchor,workspace.settings.pattern)]) + (exception ? ' · Exception saved' : '');
  find('exception-error').textContent = '';
  copyPlan.disabled = !row.planned || row.plannedMinutes === null;
  removeActual.hidden = !row.actual;
  setActualForm(row.actual);
  actualError.textContent = '';
}

function changeDate(date: string, focusedDate: string | null = null) {
  try {
    dateValue(date);
    selected = date;
    render(focusedDate);
  } catch (issue) {
    workspaceError.textContent = (issue as Error).message;
  }
}

function changeMonth(offset: number) {
  const now = new Date(dateValue(selected.slice(0, 7) + '-01'));
  now.setUTCMonth(now.getUTCMonth() + offset);
  changeDate(now.toISOString().slice(0, 10));
}

dateInput.addEventListener('change', () => { if (dateInput.validity.valid) changeDate(dateInput.value); });
monthInput.addEventListener('change', () => { if (monthInput.validity.valid) changeDate(monthInput.value + '-01'); });
find('previous-month').addEventListener('click', () => changeMonth(-1));
find('next-month').addEventListener('click', () => changeMonth(1));
calendar.addEventListener('click', event => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-date]');
  if (button?.dataset.date) changeDate(button.dataset.date, button.dataset.date);
});

rotationForm.addEventListener('submit', event => {
  event.preventDefault();
  rotationError.textContent = '';
  try {
    const next = readWorkspace({ ...workspace, settings: readRotation() });
    const moved = next.settings.anchor !== workspace.settings.anchor;
    persist(next);
    if (moved) selected = next.settings.anchor;
    renderSettings();
    render();
    status.textContent = 'Rotation and rates updated.';
  } catch (issue) {
    rotationError.textContent = (issue as Error).message;
  }
});
patternPreset.addEventListener('change', () => {
  if (patternPreset.value !== 'custom') input(rotationForm, 'pattern').value = patternPreset.value;
});
input(rotationForm, 'pattern').addEventListener('input', syncPreset);
input(rotationForm, 'mode').addEventListener('change', syncElapsed);

actualForm.addEventListener('submit', event => {
  event.preventDefault();
  actualError.textContent = '';
  try {
    const shift = { start: value(actualForm, 'start'), end: value(actualForm, 'end'),
      breaks: breakValues(value(actualForm, 'breaks')) };
    validateShift(shift);
    measure(selected, shift, workspace.settings.clock);
    if (!workspace.actuals[selected] && Object.keys(workspace.actuals).length >= MAX_RECORDS) {
      throw new Error('This workspace already has 1,000 actual shifts. Save a backup before removing any.');
    }
    persist({ ...workspace, actuals: { ...workspace.actuals, [selected]: shift } });
    render();
    status.textContent = 'Actual shift saved for ' + selected + '.';
  } catch (issue) {
    actualError.textContent = (issue as Error).message;
  }
});
find('save-exception').addEventListener('click', () => {
  try {
    const code = find<HTMLSelectElement>('shift-exception').value;
    if (code !== 'rotation' && code !== 'D' && code !== 'N' && code !== 'O') throw new Error('Choose a valid planned shift.');
    // Rendering resets actual fields; protect an unsaved actual shift draft.
    const actual = workspace.actuals[selected];
    const draft = [value(actualForm,'start'),value(actualForm,'end'),value(actualForm,'breaks')];
    const saved = [actual?.start ?? '',actual?.end ?? '',actual?.breaks.join(', ') ?? ''];
    if (draft.some((v,i)=>v!==saved[i]) && !window.confirm('Discard unsaved actual shift fields before changing the planned shift?')) return;
    persist(setShiftException(workspace,selected,code==='rotation'?null:code as PatternCode));
    render();
    status.textContent = (code==='rotation'?'Rotation restored for ':'Planned exception saved for ')+selected+'.';
  } catch (issue) { find('exception-error').textContent = (issue as Error).message; }
});
copyPlan.addEventListener('click', () => {
  setActualForm(rowFor(selected, workspace).planned);
  status.textContent = 'Planned times copied into the actual shift form.';
  input(actualForm, 'start').focus();
});
removeActual.addEventListener('click', () => {
  if (!window.confirm('Remove the actual shift for ' + selected + '?')) return;
  try {
    const actuals = { ...workspace.actuals };
    delete actuals[selected];
    persist({ ...workspace, actuals });
    render();
    input(actualForm, 'start').focus();
    status.textContent = 'Actual shift removed for ' + selected + '.';
  } catch (issue) {
    actualError.textContent = (issue as Error).message;
  }
});

function download(name: string, mime: string, data: string) {
  const url = URL.createObjectURL(new Blob([data], { type: mime }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
recoverOriginal.addEventListener('click', () => {
  if (restoreRequired && cached !== null) download('work-unreadable-storage.txt', 'text/plain;charset=utf-8', cached);
});
function exportMonth(extension: 'csv' | 'ics') {
  exportError.textContent = '';
  try {
    const month = selected.slice(0, 7);
    const dates = exportDates(month, Number(find<HTMLSelectElement>('export-months').value));
    const lastMonth = dates.at(-1)!.slice(0, 7);
    const range = month === lastMonth ? month : month + '-to-' + lastMonth;
    if (extension === 'csv') download('work-timesheet-' + range + '.csv', 'text/csv;charset=utf-8', timesheetCsv(dates, workspace));
    else download('work-shifts-' + range + '.ics', 'text/calendar;charset=utf-8', calendarIcs(dates, workspace, Date.now(), find<HTMLInputElement>('calendar-identifier').value));
    status.textContent = extension.toUpperCase() + ' export prepared.';
  } catch (issue) {
    exportError.textContent = (issue as Error).message;
  }
}
find('export-csv').addEventListener('click', () => exportMonth('csv'));
find('export-ics').addEventListener('click', () => exportMonth('ics'));
find('export-json').addEventListener('click', () => {
  download('work-toolkit-backup.json', 'application/json', JSON.stringify(workspace, null, 2));
  status.textContent = 'JSON backup prepared.';
});
find('print-workspace').addEventListener('click', () => window.print());
const file = find<HTMLInputElement>('import-json');
file.addEventListener('change', async () => {
  const source = file.files?.[0];
  file.value = '';
  if (!source) return;
  const importRevision = workspaceRevision;
  exportError.textContent = '';
  try {
    if (source.size > MAX_IMPORT_BYTES) throw new Error('Choose a JSON backup smaller than 192 KB.');
    const restored = readWorkspace(JSON.parse(await source.text()));
    if (importRevision !== workspaceRevision) throw new Error('Workspace changed during import. Select the backup again.');
    if (!window.confirm('Replace the current workspace with this backup?')) return;
    persist(restored, true);
    selected = restored.settings.anchor;
    renderSettings();
    render();
    status.textContent = 'Workspace restored from the JSON backup.';
  } catch (issue) {
    exportError.textContent = 'Could not restore the backup. ' + (issue as Error).message;
  }
});

window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY && event.newValue !== cached) {
    workspaceError.textContent = 'The saved workspace changed in another tab. Reload this page before saving.';
  }
});
if (location.hash === '#rotation') rotation.open = true;
renderSettings();
render();
actualForm.querySelector<HTMLFieldSetElement>('[data-local-fields]')!.disabled = false;
rotationForm.querySelector<HTMLFieldSetElement>('[data-local-fields]')!.disabled = false;
find<HTMLFieldSetElement>('exception-fields').disabled = false;
