# Energy Toolkit V0.2
Experimental eighth pilot. Local appliance inventory, active and standby energy, three common bands, measured annual consumption, two tariffs, daily/monthly fees, first-year one-off cost and bounded peak-to-offpeak energy shift. Rates are user-entered and tax-inclusive, same time bands, 365-day year. No supplier offers, statutory billing, tiers, demand charges or export credits. No persistence, ads, indexing or deployment. Run npm ci, npm run verify, npx playwright install chromium, npm run test:e2e and npx wrangler deploy --dry-run. Remote tests ENERGY_TOOLKIT_PREVIEW_URL.

V0.2: accessible appliance editor with explicit apply/discard, bounded rows and validation; per-device variable costs before shift. No persistence or account.

V0.2.1: editor serialization checks the same decimal syntax as the import parser before committing a draft; excessive precision is rejected rather than silently rounded.
