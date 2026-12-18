# Auto Toolkit V0.1
Experimental seventh pilot. Local two-vehicle nominal ownership cost comparison, fuel/EV/PHEV, charging mix/loss, incremental finance fees, resale, fixed and distance costs, mileage sensitivity and equal-cost mileage. Metric only, same currency, no data feed or financing recommendation. No persistence, advertising, indexing or deployment. Run npm ci, npm run verify, npx playwright install chromium, npm run test:e2e and npx wrangler deploy --dry-run. Remote tests AUTO_TOOLKIT_PREVIEW_URL.

V0.2: trip and recurring travel comparison in metric, US and UK units, extras, passenger split, annual repetitions. Changing units clears affected inputs. Ownership comparison remains metric. NIST conversion constants; no route, live prices or currency conversion.

V0.3: ownership comparator also accepts US and UK conventions. Maintenance per 100 miles is converted to per 100 km internally; display and crossing return to the selected distance unit. Version 2 JSON includes original inputs and normalized scenario. Unit switches clear relevant values to avoid reinterpretation. No currency conversion.
