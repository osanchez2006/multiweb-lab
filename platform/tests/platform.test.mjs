import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { scaffold } from '../scaffold.mjs';
import { publication, readProduct } from '../template/scripts/config.mjs';

const config = new URL('../example.toolkit.json', import.meta.url);
const sample = JSON.parse(await readFile(config, 'utf8'));
const production = { ...sample, content: 'reviewed', origin: 'https://test-toolkit.example', operator: 'Example Organisation', contactEmail: 'info@example.test' };
const environment = { MULTIWEB_STAGE: 'production', WORKERS_CI_BRANCH: 'main', MULTIWEB_PUBLISH_ORIGIN: production.origin };

test('default preview omits commercial details, even with seller verification configured', () => {
  const config = readProduct({ ...production, adsense: { publisher: 'ca-pub-1234567890123456', sellerVerification: true } });
  assert.deepEqual(publication(config, {}), { origin: undefined, seller: null });
});

test('requires a reviewed origin and explicit main release', () => {
  assert.throws(() => publication(readProduct(sample), environment), /reviewed content/);
  assert.throws(() => publication(readProduct(production), { ...environment, WORKERS_CI_BRANCH: 'develop/sample-toolkit' }));
  assert.throws(() => publication(readProduct(production), { ...environment, MULTIWEB_PUBLISH_ORIGIN: 'https://wrong.example' }));
  assert.deepEqual(publication(readProduct(production), environment), { origin: production.origin, seller: null });
});

test('validates distinct routes and rejects unsafe preview origin, markup as accent and broken categories', () => {
  assert.throws(() => readProduct({ ...sample, origin: 'https://sample.project.workers.dev' }));
  assert.throws(() => readProduct({ ...sample, accent: 'url(https://unknown.example)' }));
  assert.throws(() => readProduct({ ...sample, tools: [...sample.tools, ...sample.tools] }), /unique/);
  assert.throws(() => readProduct({ ...sample, tools: [{ ...sample.tools[0], category: 'missing' }] }), /Unknown category/);
});

test('supports explicit ads seller verification only in production', () => {
  const config = readProduct({ ...production, adsense: { publisher: 'ca-pub-1234567890123456', sellerVerification: true } });
  assert.match(publication(config, environment).seller, /^google\.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n$/);
});

test('scaffolds a version-locked independent app without replacing existing files', async (context) => {
  const scratch = await realpath(tmpdir());
  const parent = await mkdtemp(join(scratch, 'multiweb-test-'));
  context.after(async () => {
    const target = await realpath(parent);
    assert.equal(dirname(target), scratch);
    assert.match(basename(target), /^multiweb-test-/);
    await rm(target, { recursive: true });
  });
  const output = join(parent, 'tool');
  await scaffold(config, output);
  const manifest = JSON.parse(await readFile(join(output, 'package.json'), 'utf8'));
  const lock = JSON.parse(await readFile(join(output, 'package-lock.json'), 'utf8'));
  const worker = JSON.parse(await readFile(join(output, 'wrangler.jsonc'), 'utf8'));
  assert.equal(manifest.name, 'sample-toolkit');
  assert.equal(lock.packages[''].name, manifest.name);
  assert.deepEqual(lock.packages[''].dependencies, manifest.dependencies);
  assert.deepEqual(lock.packages[''].devDependencies, manifest.devDependencies);
  assert.equal(worker.name, 'multiweb-sample-toolkit');
  assert.equal(worker.workers_dev, false);
  assert.ok((await readdir(join(output, '.github', 'workflows'))).includes('toolkit-pr.yml'));
  await assert.rejects(scaffold(config, output), { code: 'EEXIST' });
  assert.equal(await readFile(join(output, 'package.json'), 'utf8'), `${JSON.stringify(manifest, null, 2)}\n`);
});

test('reports pending financial data separately from test or release evidence', () => {
  const report = execFileSync(process.execPath, ['platform/report.mjs'], { encoding: 'utf8' });
  assert.match(report, /Build Prep Kit[\s\S]*Pruebas[\s\S]*pendiente de evidencia/);
  const finance = execFileSync(process.execPath, ['platform/economics.mjs', 'platform/month.example.json'], { encoding: 'utf8' });
  assert.match(finance, /Datos observados/);
  assert.match(finance, /RPM sin datos · beneficio sin datos/);
});
