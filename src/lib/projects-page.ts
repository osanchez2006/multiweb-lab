import { toolPath } from '../content/catalog.ts';
import { downloadFile } from './download.ts';
import { estimate, quantityText } from './estimate.ts';
import { mountShopping } from './shopping-page.ts';
import { ui } from './ui.ts';
import {
  addZone, browserProjects, changeProject, createProject, duplicateProject, duplicateZone, findProject, importProject,
  MAX_BACKUP_BYTES, PROJECT_KEY, projectBackup, ProjectError, renameProject, type Project, type ProjectDraft,
} from './projects.ts';
import type { Currency } from './tools.ts';
import type { UnitSystem } from './units.ts';

export function mountProjects(root: HTMLElement) {
  const store = browserProjects();
  const get = <T extends HTMLElement = HTMLElement>(key: string) => root.querySelector<T>(`[data-${key}]`)!;
  const details = get('project-detail');
  const list = get('project-list');
  const status = get('project-status');
  const error = get('project-error');
  const recovery = get<HTMLButtonElement>('project-recovery');
  const heading = get('project-title');
  const dialog = get<HTMLDialogElement>('project-dialog');
  const form = get<HTMLFormElement>('project-form');
  const dialogError = get('project-dialog-error');
  const fileInput = get<HTMLInputElement>('project-file');
  const zoneForm = get<HTMLFormElement>('zone-form');
  let selected: Project | undefined;
  let editing: string | undefined;

  function showError(problem: unknown, target = error) {
    target.hidden = false;
    target.textContent = problem instanceof ProjectError ? problem.message : 'The project could not be updated.';
  }

  function notify(message: string) {
    error.hidden = true;
    status.hidden = false;
    status.textContent = message;
  }

  function render(focus = false) {
    try {
      const { projects } = store.read();
      if (!recovery.hidden) error.hidden = true;
      recovery.hidden = true;
      const id = location.hash.match(/^#project=([a-f\d-]{36})$/i)?.[1];
      selected = projects.find((project) => project.id === id);
      get('project-toolbar').hidden = false;
      get('project-empty').hidden = projects.length > 0;
      list.replaceChildren(...projects.map((project) => {
        const row = ui('li');
        const link = ui('a', project.name);
        link.href = `#project=${project.id}`;
        link.addEventListener('click', () => { if (location.hash === link.hash) heading.focus(); });
        if (project.id === id) link.setAttribute('aria-current', 'location');
        row.append(link, ui('span', `${project.estimates.length} estimate(s) · ${project.currency}`, 'project-meta'));
        return row;
      }));
      details.hidden = !selected;
      if (!selected) return;
      const project = selected;
      heading.textContent = project.name;
      const projectNotes = get('project-notes');
      projectNotes.textContent = project.notes;
      projectNotes.hidden = !project.notes;
      get('zone-list').replaceChildren(...project.zones.map(({ id, name }) => {
        const row = ui('li', undefined, 'saved-estimate');
        const duplicate = ui('button', 'Duplicate room', 'button button-quiet');
        duplicate.type = 'button';
        duplicate.setAttribute('aria-label', `Duplicate room ${name}`);
        duplicate.addEventListener('click', () => {
          let copyName = '';
          if (mutate(() => `Created ${copyName} with pending materials.`,
            (entry) => { copyName = duplicateZone(entry, id).name; })) get('zones-heading').focus();
        });
        row.append(ui('strong', name), duplicate);
        return row;
      }));
      get('estimate-empty').hidden = project.estimates.length > 0;
      get('estimate-list').replaceChildren(...project.estimates.map((saved) => {
        const result = estimate(saved.tool, saved.values, saved.currency);
        const zone = project.zones.find(({ id: zoneId }) => zoneId === saved.zoneId)?.name ?? 'Unassigned';
        const row = ui('li', undefined, 'saved-estimate');
        const summary = ui('div');
        summary.append(ui('strong', saved.name), ui('p', `${zone} · ${saved.currency}`, 'project-meta'),
          ui('p', result.purchases.map((purchase) => `${purchase.item}: ${quantityText(purchase, project.units)}`).join(' · ')));
        const actions = ui('div', undefined, 'project-toolbar');
        const edit = ui('a', 'Edit estimate');
        edit.href = `${toolPath(saved.tool)}#edit=${project.id}/${saved.id}`;
        edit.setAttribute('aria-label', `Edit estimate ${saved.name}`);
        const remove = ui('button', 'Remove estimate', 'button button-quiet');
        remove.type = 'button';
        remove.setAttribute('aria-label', `Remove estimate ${saved.name}`);
        remove.addEventListener('click', () => {
          if (!window.confirm(`Remove “${saved.name}” from this project?`)) return;
          mutate('Estimate removed.', (entry) => { entry.estimates = entry.estimates.filter(({ id }) => id !== saved.id); });
          heading.focus();
        });
        actions.append(edit, remove);
        row.append(summary, actions);
        return row;
      }));
      shopping.render(project);
      if (focus) heading.focus();
    } catch (problem) {
      selected = undefined;
      details.hidden = true;
      status.hidden = true;
      get('project-empty').hidden = true;
      get('project-toolbar').hidden = true;
      list.replaceChildren();
      try { recovery.hidden = store.recoveryData() === null; }
      catch { recovery.hidden = true; }
      showError(problem);
    }
  }

  function openProject(project: Project, message: string) {
    history.replaceState(null, '', `#project=${project.id}`);
    render(true);
    notify(message);
  }

  function mutate(message: string | (() => string), action: (project: Project) => void, showProblem = showError): boolean {
    if (!selected) return false;
    try {
      const id = selected.id;
      store.update((projects) => changeProject(projects, id, action));
      render();
      notify(typeof message === 'string' ? message : message());
      return true;
    } catch (problem) { showProblem(problem); return false; }
  }

  function openDialog(project?: Project) {
    editing = project?.id;
    form.reset();
    dialogError.hidden = true;
    get('project-dialog-title').textContent = editing ? 'Edit project details' : 'New project';
    if (project) {
      for (const key of ['name', 'units', 'currency', 'notes'] as const) {
        (form.elements.namedItem(key) as HTMLInputElement).value = project[key];
      }
    }
    dialog.showModal();
  }

  get('new-project').addEventListener('click', () => openDialog());
  get('edit-project').addEventListener('click', () => openDialog(selected));
  get('cancel-project').addEventListener('click', () => dialog.close());
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const draft: ProjectDraft = {
      name: String(data.get('name')), units: data.get('units') as UnitSystem,
      currency: data.get('currency') as Currency, notes: String(data.get('notes')),
    };
    try {
      const project = store.update((projects) => editing
        ? changeProject(projects, editing, (entry) => renameProject(entry, draft))
        : createProject(projects, draft));
      dialog.close();
      openProject(project, editing ? 'Project updated.' : 'Project created.');
    } catch (problem) { showError(problem, dialogError); }
  });
  get('duplicate-project').addEventListener('click', () => {
    if (!selected) return;
    const id = selected.id;
    try {
      const project = store.update((projects) => duplicateProject(projects, findProject(projects, id)));
      openProject(project, 'Project duplicated.');
    } catch (problem) { showError(problem); }
  });
  get('delete-project').addEventListener('click', () => {
    if (!selected || !window.confirm(`Delete “${selected.name}” and its saved estimates from this browser?`)) return;
    const id = selected.id;
    try {
      store.update((projects) => {
        const position = projects.indexOf(findProject(projects, id));
        projects.splice(position, 1);
      });
      history.replaceState(null, '', location.pathname);
      render();
      get<HTMLButtonElement>('new-project').focus();
      notify('Project deleted.');
    } catch (problem) { showError(problem); }
  });
  zoneForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = String(new FormData(zoneForm).get('zoneName'));
    if (mutate('Zone added.', (project) => addZone(project, name))) zoneForm.reset();
  });
  get('export-project').addEventListener('click', () => {
    if (selected) downloadFile(`build-prep-kit-${selected.id}-project.json`, projectBackup(selected), 'application/json');
  });
  get('import-project').addEventListener('click', () => fileInput.click());
  recovery.addEventListener('click', () => {
    try {
      const contents = store.recoveryData();
      if (contents === null) throw new ProjectError('There is no stored project data to download.');
      downloadFile('build-prep-kit-storage-recovery.json', contents, 'application/json');
    } catch (problem) { showError(problem); }
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new ProjectError('The backup exceeds the 1 MB import limit.');
      const text = await file.text();
      const project = store.update((projects) => importProject(projects, text));
      openProject(project, 'Project imported.');
    } catch (problem) { showError(problem); }
    finally { fileInput.value = ''; }
  });
  window.addEventListener('hashchange', () => render(true));
  window.addEventListener('storage', (event) => { if (event.key === PROJECT_KEY || event.key === null) render(); });
  const shopping = mountShopping(get('project-shopping'), mutate);
  render();
}
