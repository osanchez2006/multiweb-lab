# Label Print Kit — V0.1 candidate

Fifth experimental pilot. Custom A4/Letter sheet geometry, TSV batches and quantities, first-sheet skip, offsets, GTIN check digits, text labels and experimental EAN-13/UPC-A vector previews, SVG export and browser print. Local processing, no ads, no indexation, no account. No claim of GS1 allocation, retail compliance, physical print accuracy or barcode quality certification. No Code128/QR/CSV quoting or named stock presets yet.

Use npm ci, npm run verify, install Python 3.12 test dependencies (Pillow==11.3.0 zxing-cpp==2.3.0), npx playwright install chromium and npm run test:e2e. Independent decoder tests are rasterized vector previews, not scans of physical prints. Run npx wrangler deploy --dry-run. No live deployment.
