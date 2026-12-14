# V103 — V102 production handoff and initial search evidence (14 Dec 2026)

Source: owner supplied Codex deployment and Search Console/Bing reports in chat. No access to Codex's local Windows report or private dashboards from this session. Independent public web retrieval attempted for home, sitemap, flooring guide and sand calculator; tool could not retrieve them. This is not evidence that the site is down.

## Production
- First deployment of exact SHA 61a3b5815862fa3bb0bf08aabaa0d9eda8f349f2, Cloudflare version 65658fe9, returned HTTP 500 for /guides/flooring-boxes/. Rollback to V97 deployment 0134667c restored HTTP 200. Failure did not reproduce locally. Root cause not established; do not claim a code fix.
- Owner authorized retry of same SHA. Codex reports version c84e1b13 active 100%, 84 resources checked, 67 unique canonical URLs, all 50 calculators, 26 sketches, eight categories, search, desktop/mobile, CSV and local save checked. Flooring guide HTTP 200. V97 rollback 0134667c retained. Legal profile, Access, redirects, IndexNow key and ad-disabled state retained. No additional cost reported.
- IndexNow: one submission of 61 URLs (42 new, 19 changed) HTTP 200; six unchanged excluded. Do not repeat. Receipt is not indexing.
- GitHub compare in this session: release/build-prep-kit still at c1c2d2eb5421a23c2ce47e943c02505fd725b5c7 (V97), V102 exact SHA 80 ahead/0 behind. Production SHA is owner-reported, branch mismatch recorded; no branch ref or deployment changes made. Reconcile release branch with deployed SHA only after checking deployment triggers, without redeploying or force-pushing.

## SEO baseline (Codex report, 14 Dec)
| Metric | Google | Bing |
|---|---|---|
| Sitemap | Correct, 25 discovered, read Dec 14 | Correct, 24 discovered, read Dec 13 |
| Indexing | Pavers indexed; sand unknown; aggregate report Dec 11 | Pavers and sand discovered awaiting crawl; no aggregate data |
| Performance | Last 24h: 2 impressions, 0 clicks, CTR 0%, average position 39.5; pavers, United States | Processing; no metrics |

Public sitemap reported HTTP 200 with 67 unique URLs. Dashboard counts lag public sitemap. Two impressions are for the existing pavers calculator, not evidence that V102 has generated new traffic. Search clicks remain 0 in the reported window; human site visitors and revenue remain unconfirmed. Position 39.5 is a small-sample average, not a stable ranking. Do not sum overlapping time windows or infer actual visitor counts from requests.

## Next
Preserve stable production; no immediate redeployment or repeated IndexNow. Review dates Dec 17–21 when reports advance, record page-level CSV independently by search engine/market and compare old/new route cohorts. Track 5 scheduled original social posts Dec 15–19. Prepare V100/V102 draft campaigns for staged publication now that destinations are reported live; verify destinations before scheduling, avoid duplicating initial posts. Continue free promotion and private metrics preparation. AdSense/CMP and legal processor checks remain outstanding. For future release validation, use protected production-equivalent preview before switching traffic where feasible; verify all canonical routes after switch, retain rollback, record status/time and relevant non-sensitive diagnostic metadata on any 5xx. No root cause known for first attempt. No additional hosting or paid traffic.
