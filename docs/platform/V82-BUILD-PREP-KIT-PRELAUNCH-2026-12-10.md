# V82 — Build Prep Kit prelaunch improvements (2026-12-10)

## Status and scope

The published beta remains V81: product SHA b7c86c1f899c921bc6a165eac306a5cc42edf7c6, Worker build-prep-kit, version b887e459, as reported and verified in V81. Do not equate this new development revision with a deployment. The owner authorized further preparation, not removal of noindex or advertising. No Cloudflare configuration changes, purchases, paid services or additional domains. No changes to main. Candidate SHA d2346788e8b709993e6bbf96e788f5647482b8fe, branch develop/build-toolkit; 12 files changed (some CRLF files normalized to LF).

## Changes

- Generate static asset _headers in all builds: X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, X-Frame-Options DENY, Permissions-Policy disabling camera, microphone and geolocation. Preview retains X-Robots-Tag noindex, nofollow. A restrictive candidate CSP is report-only in beta; no reporting endpoint or external collection. Review console/policy behavior on actual HTTPS before enforcement. No HSTS added yet; verify HTTPS and rollback considerations first. Production CSP needs separate review, particularly ads. These are configuration changes, not a penetration test.
- All eight calculator pages include a small-screen-only jump link targeting a focusable estimate heading. No changes to calculation logic, storage schema or data exports. Grouping project actions remains a usability hypothesis to test with real users.
- Original English flooring buying guide at /guides/flooring-boxes/ with net area, waste, box-size comparison, illustrative 5 x 4 m room, 10% allowance, 10 boxes at EUR 25, six pending after four purchased (EUR 150). Links from home, flooring calculator and method guide; reciprocal links to tools. Sitemap includes guide only for approved commercial builds; preview sitemap stays empty, no commercial canonical.
- Privacy text clarifies local storage by browser profile/domain, shared-device risks and backup handling. No owner/contact data invented. Current publication guard requires real owner and contact, reviewed content and explicit approved commercial origin/branch. Contact remains conditional, so /contact/ is not yet a real channel.

## Verification

Product CI 48642636546, job 149496075312, completed success: type check 0 errors; 51/51 unit tests, 70/70 Chromium (121 executions, not 121 unique scenarios); 16 pages built per Astro logs; npm audit 0 vulnerabilities reported; Wrangler dry-run successful. New unit tests check baseline headers and preview/production separation; browser tests cover guide navigation and mobile link/focus. CI tests local candidate, not Cloudflare response headers or live site. Sources: https://github.com/osanchez2006/multiweb-lab/actions/runs/48642636546 and https://github.com/osanchez2006/multiweb-lab/commit/d2346788e8b709993e6bbf96e788f5647482b8fe. The historical deployment registry stays unchanged.

## Before commercial opening

1. Test the V82 exact build in an isolated authenticated preview; confirm HTTP headers, CSP console warnings (no remote report receiver), mobile flow, guide links and 404; update the domain only after verification, preserve V81 for rollback.
2. Owner approves a real public contact, verifies reception and determines legally required operator details. Possible zero-cost route: Cloudflare Email Routing to a verified destination; proposed address contact@buildprepkit.com is not provisioned or approved. Never expose a private address or invent an operator. Review LSSI art. 10 and GDPR art. 13 as applicable, privacy, terms, handling of contact messages and future ad consent before launch. The production guard remains closed.
3. Recruit relevant users for the existing V76 tasks. No real user sessions or traffic measurements produced in V82. Test physical devices, accessibility and whether project action grouping is needed. Fix blockers before promoting.
4. Review content and plan commercial build gates (main requirement vs separate product branch), actual approved domain, canonical/sitemap, Search Console verification and advertising consent. Do not bypass guards, enable indexing/ads or merge into main without explicit authorization.

References: https://developers.cloudflare.com/workers/static-assets/headers/ ; https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only ; https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap ; https://developers.cloudflare.com/email-service/configuration/email-routing-addresses/ ; https://www.boe.es/eli/es/l/2002/07/11/34 ; https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/ . No claim of legal compliance or market demand.
