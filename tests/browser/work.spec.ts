import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { publicPaths } from '../../src/lib/content.js';

test('sets a rotation, records an actual shift, prints and exports', async ({ page }) => {
  await page.goto('/rotating-shift-calendar/');
  await page.getByRole('link', { name: 'Set up a rotation' }).click();
  await expect(page.getByRole('heading', { name: 'Shift planner' })).toBeVisible();
  await page.getByLabel('Rotation anchor').fill('2024-02-27');
  await page.getByRole('button', { name: 'Save rotation and rates' }).click();
  const status = page.locator('#workspace-status');
  await expect(status).toHaveText('Rotation and rates updated.');
  await expect(page.locator('#month-name')).toHaveText('February 2024');
  await expect(page.locator('[data-date="2024-02-29"]')).toHaveAccessibleName(/Day shift/);
  await expect(page.locator('#selected-plan')).toHaveText('Planned 07:00–19:00 · 11:30 net');

  await page.getByRole('button', { name: 'Copy planned times' }).click();
  await expect(page.getByLabel('Actual start')).toHaveValue('07:00');
  await page.getByLabel('Actual end').fill('15:00');
  await page.getByLabel('Actual unpaid breaks').fill('30, 10');
  await page.getByRole('button', { name: 'Save actual shift' }).click();
  await expect(status).toHaveText('Actual shift saved for 2024-02-27.');
  await expect(page.locator('#logged-report')).toContainText('7:20 actual');
  await expect(page.locator('#month-metrics')).toContainText('−4:10');
  await page.reload();
  await page.getByLabel('Select a shift date').fill('2024-02-27');
  await expect(page.locator('#logged-report')).toContainText('7:20 actual');
  await expect(page.getByLabel('Actual end')).toHaveValue('15:00');

  const csv = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Timesheet CSV' }).click();
  const csvFile = await csv;
  expect(csvFile.suggestedFilename()).toBe('work-timesheet-2024-02.csv');
  expect(await readFile(await csvFile.path(), 'utf8')).toMatch(/"2024-02-27","D","07:00","19:00","30","690","07:00","15:00","40","440","-250"/);

  const ics = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Calendar ICS' }).click();
  const icsFile = await ics;
  expect(icsFile.suggestedFilename()).toBe('work-shifts-2024-02.ics');
  expect(await readFile(await icsFile.path(), 'utf8')).toContain('DTSTART:20240229T070000');

  const backup = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Backup JSON' }).click();
  const backupFile = await backup;
  const data = JSON.parse(await readFile(await backupFile.path(), 'utf8'));
  expect(data.actuals['2024-02-27']).toEqual({ start: '07:00', end: '15:00', breaks: [30, 10] });

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('heading', { name: 'Timesheet totals' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Backup JSON' })).toBeHidden();
});

test('imports a compatible backup and retains data after an invalid import', async ({ page }) => {
  await page.goto('/planner/');
  const backup = {
    version: 1,
    settings: {
      anchor: '2025-01-31', pattern: 'NO',
      day: { start: '07:00', end: '19:00', breaks: [30] },
      night: { start: '19:00', end: '07:00', breaks: [30] },
      clock: { mode: 'wall', zone: 'UTC', fold: 'earlier' },
      pay: { threshold: 40, rate: 20, multiplier: 1.5, currency: 'USD' },
    },
    actuals: { '2025-01-31': { start: '22:00', end: '05:00', breaks: [30] } },
  };
  const file = page.locator('#import-json');
  page.once('dialog', dialog => dialog.accept());
  await file.setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.locator('#workspace-status')).toHaveText('Workspace restored from the JSON backup.');
  await expect(page.locator('#logged-report')).toContainText('6:30 actual');
  await file.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"version":3}') });
  await expect(page.locator('#export-error')).toContainText('backup version is unsupported');
  await expect(page.locator('#logged-report')).toContainText('6:30 actual');
});

test('calculators handle DST, excessive breaks, decimal minutes and gross overtime', async ({ page }) => {
  await page.goto('/tools/time-duration-calculator/');
  await page.getByRole('button', { name: 'Calculate time' }).click();
  await expect(page.locator('[data-result]')).toContainText('7:30');
  await page.getByLabel('Time calculation').selectOption('elapsed');
  await page.getByLabel('Start date').fill('2025-03-30');
  await page.getByLabel('Start time').fill('01:15');
  await page.getByLabel('End time').fill('04:15');
  await page.getByRole('combobox', { name: /^Time zone\b/ }).fill('Europe/Madrid');
  await page.getByRole('button', { name: 'Calculate time' }).click();
  await expect(page.locator('[data-result]')).toContainText('2:00');

  await page.goto('/tools/work-hours-calculator/');
  await page.getByRole('button', { name: 'Calculate time' }).click();
  await expect(page.locator('[data-result]')).toContainText('7:50');
  await page.getByLabel('Unpaid breaks in minutes').fill('511');
  await page.getByRole('button', { name: 'Calculate time' }).click();
  await expect(page.locator('[data-error]')).toContainText('cannot exceed');

  await page.goto('/tools/decimal-hours-converter/');
  await page.getByRole('button', { name: 'Calculate conversion' }).click();
  await expect(page.locator('[data-result]')).toHaveText('7.75 decimal hours');
  await page.getByLabel('Conversion').selectOption('to-duration');
  await page.getByLabel('Decimal hours').fill('7.3');
  await page.getByRole('button', { name: 'Calculate conversion' }).click();
  await expect(page.locator('[data-result]')).toHaveText('7:18 (hours:minutes)');

  await page.goto('/tools/overtime-calculator/');
  await page.getByRole('button', { name: 'Calculate overtime' }).click();
  await expect(page.locator('[data-result]')).toHaveText(/40 regular hours · 6\.5 overtime hours · USD\s+995\.00 gross estimate/);
});

test('preview has no indexing or third-party requests, and primary pages pass WCAG checks', async ({ page, request, baseURL }) => {
  const external: string[] = [];
  page.on('request', event => { if (!event.url().startsWith(baseURL + '/')) external.push(event.url()); });
  const viewport = page.viewportSize()!;
  const auditPaths = ['/', '/planner/', '/tools/', '/tools/work-hours-calculator/'];
  for (const route of publicPaths) {
    await page.setViewportSize(viewport);
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    if (process.env.WORK_TOOLKIT_PREVIEW_URL) {
      expect(await response?.headerValue('x-robots-tag')).toMatch(/\bnoindex\b/i);
    }
    await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('main h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
    await page.setViewportSize({ width: 320, height: 780 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    if (!auditPaths.includes(route)) continue;
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(audit.violations.map(({ id }) => id)).toEqual([]);
  }
  const headers = await request.get('/_headers');
  if (headers.ok()) expect(await headers.text()).toContain('X-Robots-Tag: noindex, nofollow');
  const sitemap = await request.get('/sitemap.xml');
  expect(await sitemap.text()).not.toContain('<loc>');
  expect((await request.get('/ads.txt')).status()).toBe(404);
  const missing = await page.goto('/not-a-work-tool/');
  expect(missing?.status()).toBe(404);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow');
  expect(external).toEqual([]);
});

test('personal inputs cannot be submitted before their local handler loads', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('/planner/#rotation');
    await expect(page.getByRole('button', { name: 'Save actual shift' })).toBeDisabled();
    await expect(page.getByLabel('Actual start')).toBeDisabled();
    await page.goto('/tools/work-hours-calculator/');
    await expect(page.getByRole('button', { name: 'Calculate time' })).toBeDisabled();
    await expect(page.getByRole('heading', { name: 'Worked example' })).toBeVisible();
  } finally {
    await context.close();
  }
});


test('unreadable workspace can be downloaded without being overwritten', async ({ page }) => {
  const key = 'multiweb.work-toolkit.v1';
  await page.goto('/planner/');
  await page.evaluate(key => localStorage.setItem(key, 'unreadable workspace'), key);
  await page.reload();
  const recovery = page.getByRole('button', { name: 'Download unreadable stored data' });
  await expect(recovery).toBeVisible();
  const [backup] = await Promise.all([page.waitForEvent('download'), recovery.click()]);
  expect(await readFile(await backup.path(), 'utf8')).toBe('unreadable workspace');
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe('unreadable workspace');
});


test('calendar export identifier separates schedules on the same dates',async({page})=>{await page.goto('/planner/');const id=page.getByLabel('Calendar identifier (optional)'),button=page.getByRole('button',{name:'Calendar ICS'});await id.fill('rota-a');const [a]=await Promise.all([page.waitForEvent('download'),button.click()]);const first=await readFile(await a.path(),'utf8');expect(first).toMatch(/UID:\d{4}-\d{2}-\d{2}-rota-a@work-toolkit/);await id.fill('rota-b');const [b]=await Promise.all([page.waitForEvent('download'),button.click()]);const second=await readFile(await b.path(),'utf8');expect(second).toMatch(/UID:\d{4}-\d{2}-\d{2}-rota-b@work-toolkit/);await id.fill('bad name');await button.click();await expect(page.locator('#export-error')).toContainText('calendar identifier');});


test('three-month exports include leap day and preserve stable calendar IDs',async({page})=>{await page.goto('/planner/');await page.getByLabel('Select a shift date').fill('2024-02-01');await expect(page.locator('#month-name')).toHaveText('February 2024');await page.getByLabel('Export period').selectOption('3');await page.getByLabel('Calendar identifier (optional)').fill('rota-a');const [csv]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Timesheet CSV'}).click()]);expect(csv.suggestedFilename()).toBe('work-timesheet-2024-02-to-2024-04.csv');const lines=(await readFile(await csv.path(),'utf8')).trimEnd().split('\r\n');expect(lines.length).toBe(91);expect(lines[1]).toMatch(/^"2024-02-01"/);expect(lines.at(-1)).toMatch(/^"2024-04-30"/);expect(lines.some(l=>l.startsWith('"2024-02-29"'))).toBe(true);const [ics]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Calendar ICS'}).click()]);expect(ics.suggestedFilename()).toBe('work-shifts-2024-02-to-2024-04.ics');const calendar=await readFile(await ics.path(),'utf8');const ids=calendar.match(/^UID:.*$/gm)!;expect(ids.length).toBeGreaterThan(0);expect(new Set(ids).size).toBe(ids.length);expect(ids.every(id=>/-rota-a@work-toolkit/.test(id))).toBe(true);await page.getByLabel('Select a shift date').fill('2100-12-01');await page.getByRole('button',{name:'Timesheet CSV'}).click();await expect(page.locator('#export-error')).toContainText('1970 and 2100');});


test('one-date planned exception survives reload and leaves actual shift and rotation intact',async({page})=>{await page.goto('/planner/#rotation');await page.getByLabel('Rotation anchor').fill('2025-01-15');await page.getByRole('button',{name:'Save rotation and rates'}).click();await page.getByRole('button',{name:'Copy planned times'}).click();await page.getByRole('button',{name:'Save actual shift'}).click();await page.getByLabel('Planned shift for this date').selectOption('O');await page.getByRole('button',{name:'Save planned exception'}).click();await expect(page.locator('#selected-plan')).toHaveText('No planned shift.');await expect(page.locator('[data-date="2025-01-15"]')).toHaveAccessibleName(/Off, planned exception, actual logged/);await expect(page.locator('[data-date="2025-01-16"]')).toHaveAccessibleName(/Day shift/);await expect(page.getByLabel('Actual start')).toHaveValue('07:00');await page.reload();await page.getByLabel('Select a shift date').fill('2025-01-15');await expect(page.getByLabel('Planned shift for this date')).toHaveValue('O');await expect(page.getByLabel('Actual start')).toHaveValue('07:00');const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Backup JSON'}).click()]);const backup=JSON.parse(await readFile(await d.path(),'utf8'));expect(backup.version).toBe(2);expect(backup.exceptions).toEqual({'2025-01-15':'O'});expect(backup.actuals['2025-01-15'].start).toBe('07:00');await page.getByLabel('Planned shift for this date').selectOption('rotation');await page.getByRole('button',{name:'Save planned exception'}).click();await expect(page.locator('#selected-plan')).toContainText('Planned 07:00');});
