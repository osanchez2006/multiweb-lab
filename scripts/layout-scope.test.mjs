import assert from 'node:assert/strict';
import test from 'node:test';
import { verificationPlan } from './layout-scope.mjs';

const names = (plan) => plan.matrix.include.map(({ app }) => app);

test('initial, manual and pipeline changes verify every product and the template', () => {
  for (const files of [null, ['.github/workflows/layout-six.yml'], ['scripts/layout-scope.mjs']]) {
    const plan = verificationPlan(files);
    assert.deepEqual(names(plan), ['build-toolkit', 'cargo-toolkit', 'cut-toolkit', 'data-toolkit', 'label-print-kit', 'work-toolkit']);
    assert.equal(plan.platform, true);
  }
});

test('app source changes affect only their app even when product names have a similar prefix', () => {
  const plan = verificationPlan(['apps/work-toolkit/src/pages/index.astro', 'apps/cargo-toolkit-other/work.ts']);
  assert.deepEqual(names(plan), ['work-toolkit']);
  assert.equal(plan.platform, false);
});

test('platform template and both changed apps are selected independently', () => {
  const plan = verificationPlan(['platform/template/package-lock.json', 'apps/cargo-toolkit/wrangler.jsonc', 'apps/build-toolkit/tests/units.test.ts']);
  assert.deepEqual(names(plan), ['build-toolkit', 'cargo-toolkit']);
  assert.equal(plan.platform, true);
});

test('edits to documentation require no full application suite', () => {
  const plan = verificationPlan(['docs/platform/LAYOUT-REHEARSAL.md', 'apps/build-toolkit/docs/V4-AUDIT.md', 'apps/work-toolkit/README.md', 'platform/README.md']);
  assert.deepEqual(names(plan), []);
  assert.equal(plan.platform, false);
});

test('Markdown compiled as a page remains application source', () => {
  const plan = verificationPlan(['apps/work-toolkit/src/pages/help.md']);
  assert.deepEqual(names(plan), ['work-toolkit']);
  assert.equal(plan.platform, false);
});

test('new pilot source changes isolate the corresponding roots',()=>{const plan=verificationPlan(['apps/data-toolkit/src/lib/xlsx-guard.ts','apps/label-print-kit/src/lib/labels.ts','apps/cut-toolkit/tests/cut.test.ts']);assert.deepEqual(names(plan),['cut-toolkit','data-toolkit','label-print-kit']);assert.equal(plan.platform,false);});
