# V94 — IndexNow and next SEO priorities — 2026-12-13

## Baseline
V93 master, pages 205–211: Bing imported and sitemap Success, 24 discovered, 0 errors/warnings (owner screenshot); V91 live, V92 audit 44/44. Google sitemap accepted with 21 before V91; 24 reread not confirmed. AdSense Preparing / ads.txt Authorized. No verified indexing, organic traffic, revenue, or ads active. Registry reconciled at fda10808980551baa35dfa34d7d8791cd990951c (old Build snapshot retained, other products untouched).
Direct sitemap fetch via ChatGPT web still unavailable, not proof of site downtime. No new public audit claimed.

## IndexNow — ready to bundle, not enabled
Official sources: https://www.indexnow.org/documentation ; https://www.indexnow.org/faq ; https://www.bing.com/indexnow/getstarted .
Free, optional change notification; not an indexing/ranking guarantee, does not replace Google Search Console or sitemap. No need for a dedicated redeployment today: all current canonical URLs are already discovered by Bing. Do not send unchanged historic URLs, even if they are not yet indexed.
At next approved content release:
1. Generate a unique local key (e.g. 32 random hexadecimal characters), keep out of Git/logs, publish UTF-8 root <key>.txt containing only the key in the commercial static bundle (not a replacement for the bundle; no preview publication). No account token needed for IndexNow.
2. Save rollback version and build from approved release with local private profile. Preserve ads.txt, 24 existing canonical URLs, security headers, Access on technical alias, disabled previews/ads, and private routes noindex. Test public key file HTTP 200, no redirect, exact key body.
3. After successful deployment and independent audit, use POST https://api.indexnow.org/indexnow with JSON host buildprepkit.com, key, keyLocation https://buildprepkit.com/<key>.txt, urlList containing only canonical URLs added or materially changed in that release (or genuinely removed URLs with 404/410). No query strings, www, preview URLs, private routes, legal data or bulk repeated sitemap submission. Do not schedule periodic pings.
4. Record only count, timestamp, release SHA, public URLs and status (never key). HTTP 200 = received, 202 = key verification pending; 400/403/422 diagnose format/ownership; 429 back off and do not retry in a loop. Check Bing's IndexNow dashboard with owner access. If deploy is rolled back, notify actual changed URLs once after validation. Google handled separately.
5. Apply same method per future domain, unique key each; add to manual A–H. No new spending or Codex session solely for IndexNow.

## V91 map triage
Read all 1,447 CSV rows. 164 priority, 1,283 review: 894 thematic and 389 flagged; 36 review terms have stored bucket 5,000 (24 thematic, 12 flagged); 116 at 500, 1,069 at 50, 61 at zero, 1 missing. Screened all 36 highest-bucket terms. The 1,247 lower/unknown review rows still require intent-level review; no sum of volume, geography or actual traffic claim.
- Next content candidate: flooring material cost. Exact stored terms flooring cost calculator, flooring cost estimator, laminate flooring cost calculator, wood flooring cost calculator, hardwood flooring cost calculator (5,000 each). Existing /calculators/flooring/ already computes pack price + optional underlay; strengthen material-only explanation and consider original worked cost guide, no competing thin landing pages, no installation/labour quote. Verify actual demand with query data first.
- Paver base calculator and paver sand calculator (5,000 each): distinct need. Existing gravel volume/density supports specified base depth; bedding sand not currently a dedicated tool. Consider original guide using separate rectangular layer estimates; no universal depth/density, no unsupported sand tool claims. Need validated material scope and user-supplied supplier yield.
- Concrete driveway cost/price calculator variants (5,000): scope only rectangular slab/bags/ready-mix material, excludes labour, structural design, excavation, delivery unless explicitly included. No new driveway cost page without full intent support.
- Exterior paint, epoxy flooring, installed hardwood/vinyl/tile, branded paint/paver searches: defer (scope mismatch/brand; do not make unsupported promises).
- Interior painting cost: only four walls, material price; do not target whole-house contractor estimates.
- Other existing SEO V91 remains untouched; no new content shipped or tests needed on production. Highest stored buckets are historical, not exact or independent demand; competition is paid, not organic difficulty.

## Next controls
Review Search Console Sitemaps (same URL; next read and 24 discovered), Pages and Performance; Bing Search Performance and URL Inspection; AdSense Sites. Avoid repeat submissions. Private metrics require owner access or exports; OpenSEO and Windsor.ai located, not connected, no paid plans approved. If no data, retain baseline and avoid premature title changes. Next candidate should bundle genuinely useful content, IndexNow, tests and one controlled deployment, only if justified. Keep other nine sites waiting for domain and budget. No spend, no Codex use, no production modification in V94.
