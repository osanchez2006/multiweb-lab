# V101 — Build Prep Kit, one bundled expansion (2026-12-14)

Owner explicitly requested a large batch and no V100 Codex deployment prompt yet. Production V97 remains unchanged: 8 calculators, 25 canonical URLs. V100 verified candidate remains a historical fallback (10 calculators, 27 URLs, 58 unit + 82 Chromium tests; run 49303554964). V101 builds on that exact candidate, not on a new website. V101 branch develop/build-toolkit-factory-v101, head d374dbb6d757eea0176797363bacb86de61baf8c, final run https://github.com/osanchez2006/multiweb-lab/actions/runs/49330145865 completed successfully. Verified: 43 calculators, 60 distinct canonical URLs in synthetic release, including prior V100 updates. No deployment until exact head full green and private gates verified, no duplicate social campaign or IndexNow submission.

## Catalogue
33 additional tools beyond V100:
- Measurement and volume: square-footage, cubic-yard; lumber measurement: board-foot.
- Construction: sand, drywall, mortar, concrete-block, concrete-footing, blown-in-insulation, spray-foam, joint-compound, drop-ceiling.
- Flooring and tiling: grout, carpet, tile-adhesive, self-leveling, screed.
- Garden/exterior: retaining-wall-blocks, fence, raised-bed-soil, sod, grass-seed, polymeric-sand, paver-base, chain-link-fence.
- Roofing: shingles, metal-roof, roof-underlayment.
- Carpentry and decorating: decking, baseboard, plywood-sheathing, exterior-paint, deck-stain.
Each has dedicated formula, input validation, metric/US inputs, worked examples, source link, FAQs, search metadata, related links, supplier-price estimate, CSV and local project save. Shared calculator framework; no new diagrams for these models, original 10 retain diagrams. Coverage/yield inputs must come from actual manufacturer specifications; no engineering/code/structural design, spray foam only professional quote quantities. No network price feed. No automatic generated near-duplicate location pages.

## Evidence of demand
Historical G32-G66 bank (45,551 unique terms), 30 material families screened, 1,224 distinct candidates: 688 quantity-review, 304 cost-scope, 142 brand, 75 technical/out-of-scope, 15 multiple families. 21 exact seeds found, 21 families with quantity review evidence. Buckets are historical and geography/period not independently confirmed. Do not treat them as present traffic; no summing. The 688 are a heuristic manual-review queue, not approved landing pages. Sand and deck board estimator historical 50,000 buckets; several materials 5,000; cost/brand terms excluded from equivalent quantity demand. The three measurement/lumber tools were added from independent research, not included in 1,224.
Public KWS Trends US 12-month average estimates, checked 14 Dec, source dates Oct-Nov 2026:
| Query | US monthly estimate | SEO difficulty estimate | Updated | Mapping |
|---|---:|---:|---|---|
| square footage calculator | 120000 | 28 | 2026-11-13 | square-footage |
| mulch calculator | 40000 | 35 | 2026-10-31 | mulch (V100) |
| cubic yard calculator | 27000 | 9 | 2026-11-10 | cubic-yard |
| board foot calculator | 24000 | 25 | 2026-11-04 | board-foot |
| soil calculator | 20000 | 21 | 2026-11-13 | broader than raised-bed-soil |
| roofing calculator | 16000 | 38 | 2026-11-15 | broader roofing family |
| drywall calculator | 13000 | 41 | 2026-11-10 | drywall |
| sand calculator | 9000 | 8 | 2026-11-20 | sand |
| deck calculator | 8900 | 38 | 2026-11-14 | broader than decking |
| sod calculator | 7300 | 29 | 2026-11-16 | sod |
| insulation calculator | 3600 | 8 | 2026-11-30 | insulation V100 and broader family |
| grout calculator | 3600 | 27 | 2026-11-10 | grout |
| raised bed soil calculator | 3500 | 32 | 2026-10-31 | raised-bed-soil |
| mortar calculator | 2900 | 21 | 2026-11-16 | ambiguous; masonry only |

Sources: https://www.kwstrends.com/keywords/us/ followed by each lowercase hyphenated phrase. Third-party estimates, not direct GSC or visits to competitor websites; difficulty is not Google metric. No ranking or revenue guarantee. Seasonal peaks for garden/landscaping, year-round measurement and indoor renovation. Exact forecast unavailable for remaining models. Prioritize square footage, cubic yard, board foot, sand, mulch, drywall, sod, insulation and grout for internal promotion and later actual search data review. Preserve narrower specific intents; broad category volumes not attributable to each route. Research attachment BuildPrepKit_V101_Investigacion.zip contains candidates, family summary and US evidence with URLs.

## Release and measurement
New per-model tests, desktop/mobile browser tests, exact synthetic sitemap and canonical verification, no ads. Earlier iterations caught syntax and legacy selector collisions; corrected. New browser checks initially failed because purchase-cost elements shared the quantity class: narrowed to strong.purchase-quantity without weakening test. Final exact-head CI completed successfully: 101/101 unit tests, 148/148 Chromium tests (desktop/mobile, including 66 new checks covering inputs, unit conversion, costs, CSV, local save and automated accessibility); typecheck/build, npm audit (0 vulnerabilities reported), Wrangler dry run, private synthetic gate and exact 60-URL canonical/sitemap simulation passed. Branch is 60 commits ahead and 0 behind published V97 (24 changed files). Real public deployment and indexing are not verified. Keep published V97 SHA c1c2d2eb5421a23c2ce47e943c02505fd725b5c7 until authorized grouped release; V100 is not separately deployed. Real profile, existing IndexNow key and rollback must be preserved; only submit actually modified/new canonical URLs after verification. No advertising/CMP activation until unresolved gates cleared. Codex owner-reported first campaign 2 live, 5 scheduled Dec 15–19; confirm actual publication after dates. Cloudflare 24h owner screenshot 825 page views, 684 visits; not unique real people or organic traffic. GSC historical 0 clicks/0 impressions Dec 10–12; no current route-level proof. No other sites, DNS, credentials or purchases changed.
