import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const apps = ['build-toolkit', 'cargo-toolkit', 'cut-toolkit', 'data-toolkit', 'label-print-kit', 'work-toolkit'];
const hash = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;

export function verificationPlan(changedPaths) {
  const infrastructure = (path) => path.startsWith('scripts/layout-')
    || path === '.github/workflows/layout-six.yml';
  const all = changedPaths === null || changedPaths.some(infrastructure);
  const selected = apps.filter((app) => all || changedPaths.some((path) => {
    const prefix = 'apps/' + app + '/';
    if (!path.startsWith(prefix)) return false;
    const relative = path.slice(prefix.length);
    return relative !== 'README.md' && !relative.startsWith('docs/');
  }));
  const platform = all || changedPaths.some((path) => (
    path.startsWith('platform/') && path !== 'platform/README.md'
  ) || path === '.github/workflows/platform-verify.yml');
  return { matrix: { include: selected.map((app) => ({ app })) }, platform };
}

function changedFiles(base, head) {
  if (!hash.test(base) || !hash.test(head) || /^0+$/.test(base)) return null;
  try {
    return execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', base, head, '--'], {
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    }).split('\0').filter(Boolean);
  } catch {
    return null;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [base = '', head = ''] = process.argv.slice(2);
  const plan = verificationPlan(changedFiles(base, head));
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, [
      'matrix=' + JSON.stringify(plan.matrix),
      'has_apps=' + Boolean(plan.matrix.include.length),
      'platform=' + plan.platform,
      '',
    ].join('\n'));
  } else {
    console.log(JSON.stringify(plan));
  }
}
