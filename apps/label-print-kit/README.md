# Label Print Kit — V0.3 candidate

Fifth experimental pilot. Custom A4/Letter sheet geometry, TSV/CSV batches and quantities, first-sheet skip, offsets, GTIN check digits, text labels and experimental EAN-13/UPC-A/Code 128 vector previews, SVG export and browser print. Local processing, no ads, no indexation, no account. No claim of GS1 allocation, retail compliance, physical print accuracy or barcode quality certification. No GS1-128/QR or named stock presets yet.

Use npm ci, npm run verify, install Python 3.12 test dependencies (Pillow==11.3.0 zxing-cpp==2.3.0 pypdf==6.1.1), npx playwright install chromium and npm run test:e2e. Independent decoder tests are rasterized vector previews, not scans of physical prints. Run npx wrangler deploy --dry-run. No live deployment.

V0.2 adds bounded quoted CSV, no outlines by default, print PDF geometry and count tests, and an isolated Worker config in the CI package. Print test is Chromium PDF output, not physical hardware. No commercial or GS1 certification.

V0.3: pinned jsbarcode 3.12.3 (MIT) for ordinary Code 128 internal identifiers. Full symbol width including quiet zones must fit without reducing the 0.33 mm module width; 1–24 printable ASCII characters and no GS1-128 claim. Dependency assessment uses npm audit and independent ZXing tests. Browser print tests do not certify physical output.
