# Cut Toolkit — V0.1 candidate

Sixth experimental pilot for 1D material planning. Finite existing and buy stock, incremental price, exact integer length units, conservative per-part kerf, explicit trims, reusable remnants, four deterministic heuristics, lower bound and bounded exhaustive minimum proof for identical stock when available. Worker processing, partial-result reporting, independent plan invariant checks, JSON and protected CSV. No guarantee of mixed-stock optimality, full feasibility, physical cut order, machining safety, or structural suitability. One material/profile per run, 500 stock lengths and 500 parts, mm or decimal inches, no automatic conversion (unit change clears inputs), 2D nesting or persistent inventory. No deployment, no ads, no indexation.

Run npm ci, npm run verify, npx playwright install chromium, npm run test:e2e and npx wrangler deploy --dry-run. Remote tests support CUT_TOOLKIT_PREVIEW_URL. Package includes SHA256 and isolated Worker config.
