import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const registry = JSON.parse(await readFile(new URL('./registry.json', import.meta.url), 'utf8'));
assert.match(registry.asOf, /^\d{4}-\d{2}-\d{2}$/);
assert.ok(registry.products.length);
const slugs = new Set();
const branches = new Set();
const fields = [
  ['technical', 'Pruebas'], ['deployment', 'Preview verificada'], ['users', 'Validación con usuarios'],
  ['monetization', 'Monetización observada'], ['profit', 'Rentabilidad comprobada'],
];

for (const { slug, branch, name, targetVersion, delivery, evidence, next } of registry.products) {
  assert.match(slug, /^[a-z][a-z-]+$/);
  assert.equal(branch, `develop/${slug}`);
  assert.ok(!slugs.has(slug) && !branches.has(branch), `Registro duplicado de ${slug}.`);
  slugs.add(slug);
  branches.add(branch);
  assert.equal(delivery.version === null, delivery.commit === null, `Une versión y commit: ${slug}.`);
  if (delivery.commit) assert.match(delivery.commit, /^[a-f\d]{40}$/);
  if (delivery.previewCommit != null) {
    assert.ok(delivery.preview, `Un SHA de preview requiere URL: ${slug}.`);
    assert.match(delivery.previewCommit, /^[a-f\d]{40}$/);
  }
  for (const url of [delivery.pullRequest, delivery.preview, delivery.domain]) {
    if (url !== null) assert.equal(new URL(url).protocol, 'https:');
  }
  for (const [field] of fields) {
    const entry = evidence[field];
    if (entry === null) continue;
    if (field === 'technical') assert.ok(delivery.commit, `Las pruebas necesitan un commit: ${slug}.`);
    if (field === 'deployment') assert.ok(delivery.preview && delivery.commit, `La prueba pública necesita URL y commit: ${slug}.`);
    if (['monetization', 'profit'].includes(field)) assert.ok(delivery.domain, `La evidencia comercial necesita un dominio: ${slug}.`);
    assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(entry.summary && entry.source, `Incorpora resultado y fuente de ${field} para ${slug}.`);
  }

  console.log(`\n${name} · ${delivery.version ?? `objetivo ${targetVersion}`} · ${branch}`);
  console.log(`  Commit ${delivery.commit ?? 'pendiente de registrar'}`);
  console.log(`  PR ${delivery.pullRequest ?? 'pendiente de registrar'}`);
  console.log(`  Preview ${delivery.preview ?? 'pendiente de registrar'}`);
  if (delivery.preview) console.log(`  SHA de preview ${delivery.previewCommit ?? 'pendiente de confirmar'}`);
  console.log(`  Dominio ${delivery.domain ?? 'pendiente de aprobar'}`);
  for (const [field, label] of fields) console.log(`  ${label} · ${evidence[field]?.summary ?? 'pendiente de evidencia'}`);
  for (const action of next) console.log(`  → ${action}`);
}
