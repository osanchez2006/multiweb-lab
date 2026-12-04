import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addZone, changeProject, createProject, duplicateProject, importProject, MAX_BACKUP_BYTES, PROJECT_KEY,
  projectBackup, ProjectStore, storeEstimate,
} from '../src/lib/projects.ts';
import { defaultValues } from '../src/lib/tools.ts';

function memory() {
  const data = new Map<string, string>();
  const backend = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  return { data, backend, store: new ProjectStore(backend) };
}
const projectDraft = { name: 'Main bath', units: 'metric', currency: 'EUR', notes: '<b>Text notes</b>' } as const;
const estimateDraft = { name: 'Walls', zoneId: null, tool: 'paint', values: defaultValues('paint'), units: 'metric', currency: 'USD' } as const;

test('storage recovers original measurements and supports editing, zones and duplication', () => {
  const { backend, store } = memory();
  const project = store.update((projects) => createProject(projects, projectDraft));
  store.update((projects) => changeProject(projects, project.id, (entry) => {
    addZone(entry, 'Bath');
    storeEstimate(entry, { ...estimateDraft, zoneId: entry.zones[0].id });
  }));
  const reloaded = new ProjectStore(backend);
  const saved = reloaded.read().projects[0].estimates[0];
  assert.equal(saved.values.length, 5);
  assert.equal(saved.currency, 'USD');
  reloaded.update((projects) => changeProject(projects, project.id, (entry) => {
    storeEstimate(entry, { ...saved, values: { ...saved.values, length: 8 } }, saved.id);
  }));
  const copy = reloaded.update((projects) => duplicateProject(projects, projects[0]));
  assert.notEqual(copy.id, project.id);
  assert.notEqual(copy.estimates[0].id, saved.id);
  assert.equal(copy.estimates[0].zoneId, copy.zones[0].id);
  assert.equal(copy.estimates[0].values.length, 8);
  assert.equal(reloaded.read().projects[0].notes, '<b>Text notes</b>');
});

test('imports are validated atomically with version, byte, ID, relationship and field checks', () => {
  const { store, data } = memory();
  const project = store.update((projects) => {
    const entry = createProject(projects, projectDraft);
    addZone(entry, 'Bath');
    storeEstimate(entry, { ...estimateDraft, zoneId: entry.zones[0].id });
    return entry;
  });
  const before = data.get(PROJECT_KEY);
  const invalidFiles = [
    '{',
    JSON.stringify({ version: 2, project }),
    ' '.repeat(MAX_BACKUP_BYTES + 1),
    JSON.stringify({ version: 1, project: { ...project, zones: [project.zones[0], project.zones[0]] } }),
    JSON.stringify({ version: 1, project: { ...project, zones: [] } }),
    JSON.stringify({ version: 1, project: { ...project, estimates: [{ ...project.estimates[0], values: { length: -5 } }] } }),
    JSON.stringify({ version: 1, project: { ...project, estimates: [{ ...project.estimates[0], values: { length: null } }] } }),
  ];
  for (const file of invalidFiles) {
    assert.throws(() => store.update((projects) => importProject(projects, file)));
    assert.equal(data.get(PROJECT_KEY), before);
  }
  const copy = store.update((projects) => importProject(projects, projectBackup(project)));
  assert.notEqual(copy.id, project.id);
  assert.equal(store.read().projects.length, 2);
});

test('disabled storage, quota and invalid stored data give clear errors without replacing data', () => {
  const denied = new ProjectStore({ getItem() { throw new DOMException('Denied', 'SecurityError'); }, setItem() {} });
  assert.throws(() => denied.read(), /unavailable/);
  const { backend, store, data } = memory();
  store.update((projects) => createProject(projects, projectDraft));
  const quota = new ProjectStore({ ...backend, setItem() { throw new DOMException('Full', 'QuotaExceededError'); } });
  assert.throws(() => quota.update((projects) => createProject(projects, projectDraft)), /full/);
  assert.equal(store.read().projects.length, 1);
  data.set(PROJECT_KEY, '{ corrupt');
  assert.throws(() => store.update((projects) => createProject(projects, projectDraft)), /valid JSON/);
  assert.equal(data.get(PROJECT_KEY), '{ corrupt');
  assert.equal(store.recoveryData(), '{ corrupt');
});

test('a detected write from another store aborts without overwriting the newer project', () => {
  const { backend, store } = memory();
  const otherTab = new ProjectStore(backend);
  assert.throws(() => store.update((projects) => {
    createProject(projects, projectDraft);
    otherTab.update((recent) => createProject(recent, { ...projectDraft, name: 'Another tab' }));
  }), /changed in another tab/);
  assert.deepEqual(store.read().projects.map(({ name }) => name), ['Another tab']);
});
