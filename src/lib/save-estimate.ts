import { browserProjects, changeProject, createProject, findProject, ProjectError, purchaseUpdateMessage, storeEstimate, type EstimateDraft, type Project, type SavedEstimate } from './projects.ts';
import { tools, type Slug } from './tools.ts';

export function setupEstimateSave(
  calculator: HTMLElement,
  slug: Slug,
  getDraft: () => Omit<EstimateDraft, 'name' | 'zoneId'> | undefined,
) {
  const button = calculator.querySelector<HTMLButtonElement>('[data-save-estimate]')!;
  const dialog = calculator.querySelector<HTMLDialogElement>('[data-save-dialog]')!;
  const form = dialog.querySelector<HTMLFormElement>('form')!;
  const name = form.elements.namedItem('name') as HTMLInputElement;
  const selectProject = form.elements.namedItem('project') as HTMLSelectElement;
  const selectZone = form.elements.namedItem('zone') as HTMLSelectElement;
  const projectName = form.elements.namedItem('projectName') as HTMLInputElement;
  const newRow = calculator.querySelector<HTMLElement>('[data-save-new-row]')!;
  const zoneRow = calculator.querySelector<HTMLElement>('[data-save-zone-row]')!;
  const error = calculator.querySelector<HTMLElement>('[data-save-error]')!;
  const message = calculator.querySelector<HTMLElement>('[data-save-message]')!;
  const link = calculator.querySelector<HTMLAnchorElement>('[data-saved-link]')!;
  const store = browserProjects();
  const edit = location.hash.match(/^#edit=([a-f\d-]{36})\/([a-f\d-]{36})$/i);
  let project: Project | undefined;
  let saved: SavedEstimate | undefined;
  if (edit) {
    try {
      project = findProject(store.read().projects, edit[1]);
      saved = project.estimates.find(({ id, tool }) => id === edit[2] && tool === slug);
      if (!saved) throw new ProjectError('This saved estimate is no longer available.');
      button.textContent = 'Save changes';
    } catch (problem) { showError(problem, message); }
  }

  function showError(problem: unknown, target: HTMLElement) {
    target.hidden = false;
    target.textContent = problem instanceof ProjectError ? problem.message : 'The estimate could not be saved.';
  }

  function updateZones() {
    const creating = selectProject.value === '';
    newRow.hidden = !creating;
    projectName.required = creating;
    projectName.disabled = !creating;
    zoneRow.hidden = creating;
    const destination = creating ? undefined : findProject(store.read().projects, selectProject.value);
    selectZone.replaceChildren(new Option('Unassigned', ''),
      ...((destination?.zones ?? []).map(({ name: label, id }) => new Option(label, id))));
  }

  button.addEventListener('click', () => {
    if (!getDraft()) return;
    form.reset();
    error.hidden = true;
    dialog.showModal();
    const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
    submit.disabled = true;
    try {
      const { projects } = store.read();
      name.value = saved?.name ?? tools[slug].name;
      selectProject.replaceChildren(...projects.map(({ name: label, id }) => new Option(label, id)), new Option('Create a project…', ''));
      if (saved && project) selectProject.value = project.id;
      selectProject.disabled = Boolean(saved);
      updateZones();
      if (saved) selectZone.value = saved.zoneId ?? '';
      submit.disabled = Boolean(edit && !saved);
      name.focus();
    } catch (problem) { showError(problem, error); }
  });
  selectProject.addEventListener('change', () => {
    try { updateZones(); }
    catch (problem) { showError(problem, error); }
  });
  dialog.querySelector('[data-save-cancel]')!.addEventListener('click', () => dialog.close());
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const draft = getDraft();
    if (!draft || (edit && !saved)) return;
    try {
      const { destination, notice } = store.update((projects) => {
        const id = selectProject.value || createProject(projects, {
          name: projectName.value, currency: draft.currency, units: draft.units, notes: '',
        }).id;
        let notice = '';
        const destination = changeProject(projects, id, (entry) => {
          notice = purchaseUpdateMessage(storeEstimate(entry, {
            ...draft, name: name.value, zoneId: selectZone.value || null,
          }, saved?.id, saved));
        });
        return { destination, notice };
      });
      if (saved) saved = destination.estimates.find(({ id }) => id === saved?.id);
      dialog.close();
      message.textContent = [`Estimate saved to ${destination.name}.`, notice].filter(Boolean).join(' ');
      message.hidden = false;
      link.href = `/projects/#project=${destination.id}`;
      link.hidden = false;
    } catch (problem) { showError(problem, error); }
  });
  return { button, saved };
}
