import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, relative, resolve } from 'node:path';
import { publication, readProduct } from './config.mjs';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const product = readProduct(JSON.parse(await readFile(new URL('../toolkit.config.json', import.meta.url), 'utf8')));
const release = publication(product, process.env);
const origin = release.origin ?? 'https://preview.example';
const files = new Set((await readdir(root, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => relative(root, join(entry.parentPath, entry.name)).replaceAll('\\', '/')));
const pages = [...files].filter((file) => file.endsWith('.html')).sort();
const publicUrls = new Set();

function value(tag, attribute) {
  return tag.match(new RegExp(`(?:^|\\s)${attribute}="([^"]*)"`, 'i'))?.[1];
}

for (const page of pages) {
  const html = await readFile(join(root, page), 'utf8');
  const path = `/${page.replace(/index\.html$/, '')}`;
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title, `Missing title on ${path}`);
  assert.equal((html.match(/<h1(?:\s|>)/gi) ?? []).length, 1, `Expected one h1 on ${path}`);
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  const meta = (attribute, label) => metas.find((tag) => value(tag, attribute) === label);
  assert.ok(value(meta('name', 'description') ?? '', 'content'), `Missing description on ${path}`);
  assert.ok(value(meta('property', 'og:title') ?? '', 'content'), `Missing Open Graph title on ${path}`);
  assert.ok(value(meta('property', 'og:description') ?? '', 'content'), `Missing Open Graph description on ${path}`);
  const robots = value(meta('name', 'robots') ?? '', 'content') ?? '';
  const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*>/i)?.[0] ?? '';
  if (!release.origin || page === '404.html') {
    assert.match(robots, /\bnoindex\b/, `Missing noindex on ${path}`);
    assert.equal(canonical, '', `Unexpected canonical on ${path}`);
  } else {
    assert.equal(value(canonical, 'href'), `${origin}${path}`, `Unexpected canonical on ${path}`);
    assert.equal(value(meta('property', 'og:url') ?? '', 'content'), `${origin}${path}`);
    assert.ok(!robots.includes('noindex'), `Production page is noindexed: ${path}`);
    publicUrls.add(`${origin}${path}`);
    if (/^\/tools\/.+\/$/.test(path)) {
      const source = html.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([^<]+)<\/script>/)?.[1];
      assert.ok(source, `Missing breadcrumb schema on ${path}`);
      const schema = JSON.parse(source);
      assert.equal(schema['@type'], 'BreadcrumbList');
      assert.equal(schema.itemListElement.at(-1).item, `${origin}${path}`);
    }
  }

  const resources = html.match(/<(?:a|link|script|img|iframe|form)\b[^>]*>/gi) ?? [];
  for (const tag of resources) {
    const asset = value(tag, 'href') ?? value(tag, 'src') ?? value(tag, 'action');
    if (!asset || /^(#|mailto:|tel:)/.test(asset)) continue;
    const dest = new URL(asset.replaceAll('&amp;', '&'), `${origin}${path}`);
    if (dest.origin !== origin) {
      assert.match(tag, /^<a\b/i, `Unexpected external resource on ${path}: ${dest.origin}`);
      assert.match(dest.protocol, /^https:$/, `Unexpected link protocol on ${path}: ${dest.protocol}`);
      continue;
    }
    const file = decodeURIComponent(dest.pathname.slice(1));
    assert.ok(files.has(file) || (file === '' && files.has('index.html')) || files.has(`${file.replace(/\/$/, '')}/index.html`), `Broken internal link on ${path}: ${asset}`);
  }
}

const headers = await readFile(resolve(root, '_headers'), 'utf8');
assert.ok(files.has('guide/index.html'), 'Missing user guide');
if (!release.origin) {
 const info = JSON.parse(await readFile(resolve(root,'release-info.json'),'utf8'));
 assert.equal(info.product,product.slug);assert.equal(info.stage,'preview');
 assert.equal(info.version,JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version);
 if (process.env.GITHUB_SHA) assert.equal(info.commit,process.env.GITHUB_SHA);
} else assert.ok(!files.has('release-info.json'), 'Unexpected preview manifest');
const robots = await readFile(resolve(root, 'robots.txt'), 'utf8');
assert.ok(pages.length >= 5, 'Expected a homepage, directory, tool, privacy page and 404');
assert.match(robots, /Allow: \//, 'Crawler must be able to read noindex in previews');
if (release.origin) {
  assert.doesNotMatch(headers, /X-Robots-Tag: noindex/);
  assert.equal(robots, `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  const sitemap = await readFile(resolve(root, 'sitemap.xml'), 'utf8');
  assert.deepEqual(new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])), publicUrls);
} else {
  assert.match(headers, /X-Robots-Tag: noindex, nofollow/);
  assert.doesNotMatch(robots, /Sitemap:/);
  assert.ok(!files.has('sitemap.xml'), 'Unexpected preview sitemap');
}
if (release.seller) assert.equal(await readFile(resolve(root, 'ads.txt'), 'utf8'), release.seller);
else assert.ok(!files.has('ads.txt'), 'Unexpected ads.txt');
console.log(`Audited ${pages.length} HTML pages for ${release.origin ? 'production' : 'preview'}.`);
