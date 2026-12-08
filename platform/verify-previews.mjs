import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const registry = JSON.parse(await readFile(new URL('./registry.json', import.meta.url), 'utf8'));
const routes = {
  'build-toolkit': ['/', '/projects/', '/about/', '/how-it-works/', '/limitations/', '/privacy/', ...['paint','flooring','tile','concrete','pavers','brick','gravel','wallpaper'].map(slug => '/calculators/' + slug + '/')],
  'work-toolkit': ['/', '/tools/', '/planner/', '/timesheet-calculator/', '/rotating-shift-calendar/', '/privacy/', ...['time-duration-calculator','work-hours-calculator','decimal-hours-converter','overtime-calculator'].map(slug => '/tools/' + slug + '/')],
  'cargo-toolkit': ['/', '/tools/', '/shipment/', '/privacy/', '/tools/cbm/', '/tools/dimensional-weight/', '/tools/pallet/'],
  'data-toolkit': ['/', '/tools/', '/tools/csv-compare/', '/guide/', '/privacy/'],
  'label-print-kit': ['/', '/tools/', '/tools/label-sheets/', '/tools/gtin-check/', '/guide/', '/privacy/'],
  'cut-toolkit': ['/', '/tools/', '/tools/linear-cut-planner/', '/guide/', '/privacy/'],
  'auto-toolkit': ['/', '/tools/', '/tools/ownership-cost/', '/tools/trip-cost/', '/guide/', '/privacy/'],
  'energy-toolkit': ['/', '/tools/', '/tools/appliance-budget/', '/tools/tariff-comparison/', '/guide/', '/privacy/'],
  'pdf-toolkit': ['/', '/tools/', '/tools/packet-builder/', '/guide/', '/privacy/'],
  'image-toolkit': ['/', '/tools/', '/tools/variant-builder/', '/guide/', '/privacy/'],
};

async function load(origin, route) {
  const response = await fetch(new URL(route, origin), { redirect: 'manual', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Multiweb-preview-audit/1.0' } });
  const html = await response.text();
  return { response, html };
}
function robotsNoindex(html) {
  return (html.match(/<meta\b[^>]*>/gi) ?? []).some(tag => /\bname=["']robots["']/i.test(tag) && /\bcontent=["'][^"']*\bnoindex\b/i.test(tag));
}
let checked = 0;
for (const { slug, delivery } of registry.products) {
  if (!delivery.preview) {
    console.log(slug + ': SKIP — no registered public preview');
    continue;
  }
  const origin = new URL(delivery.preview);
  assert.equal(origin.protocol, 'https:');
  assert.match(origin.hostname, /\.workers\.dev$/);
  assert.ok(routes[slug], 'Register routes before a public preview: '+slug);
  if (['data-toolkit','label-print-kit','cut-toolkit','auto-toolkit','energy-toolkit','pdf-toolkit','image-toolkit'].includes(slug)) {
    assert.match(delivery.previewCommit ?? '', /^[a-f0-9]{40}$/);
    assert.equal(origin.pathname,'/');assert.equal(origin.search,'');assert.equal(origin.hash,'');assert.equal(origin.username,'');assert.equal(origin.password,'');
    assert.ok(origin.hostname.startsWith('multiweb-'+slug+'-preview-'+delivery.previewCommit.slice(0,7)+'.'));
    const {response,html}=await load(origin,'/release-info.json');assert.equal(response.status,200);const manifest=JSON.parse(html);
    assert.equal(manifest.commit,delivery.previewCommit);assert.equal(manifest.product,slug);assert.equal(manifest.stage,'preview');
  }
  for (const route of routes[slug]) {
    const { response, html } = await load(origin, route);
    assert.equal(response.status, 200, slug + ' ' + route);
    assert.ok(robotsNoindex(html), slug + ' ' + route + ' missing noindex');
    assert.match(response.headers.get('x-robots-tag') ?? '', /\bnoindex\b/i, slug + ' ' + route);
    assert.doesNotMatch(html, /<link\b[^>]*\brel=["']canonical["']/i, slug + ' ' + route + ' canonical');
    assert.doesNotMatch(html, /googlesyndication\.com|adsbygoogle|googletagmanager\.com/i, slug + ' ' + route + ' contains advertising or tag manager');
    checked++;
    console.log(slug + ' ' + route + ' HTTP 200, noindex, no commercial canonical or known ad tags');
  }
  const sitemap = await load(origin, '/sitemap.xml');
  assert.ok([200,404].includes(sitemap.response.status), slug + ' sitemap response');
  assert.doesNotMatch(sitemap.html, /<loc>/i);
  assert.equal((await load(origin, '/ads.txt')).response.status, 404, slug + ' ads.txt');
  assert.equal((await load(origin, '/multiweb-audit-nonexistent-404/')).response.status, 404, slug + ' missing page');
}
console.log('Checked ' + checked + ' public HTML routes; static HTTP inspection, not browser or field performance.');
assert.ok(checked > 0);
