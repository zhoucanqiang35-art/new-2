# Superbuy Spreadsheet Lab

Install with `npm ci` and run `npm run build` from this directory. Cloudflare Pages uses `dist` as its output directory and `dist/_worker.js` for the Findspreadsheet endpoints. The canonical domain is `https://superbuyspreadsheetlab.com`.

## Findspreadsheet integration

- Catalog JSON and the positional visual index were imported together from the existing Findspreadsheet capture. Never reorder catalog JSON unless rebuilding the binary index.
- The newest directory, textual search, detail price and photos, SKU options and warehouse QC call the main site through the Worker. The catalog reuses the imported listing identities. Snapshot sort recalculates using listing date, views or price when selecting the alternate order. The preview shows which responses use snapshot data.
- USD uses the same storefront conversion divisor, 7.26. Detail and directory prices use the corresponding main-site fields.
- The image index contains 37,359 photos spanning all 8,086 products in this snapshot. Image matching runs in the browser. The warehouse QC archive contains 45 products and is shown while live data loads or when it is unavailable.
- Superbuy’s registration and sample Weidian purchase parameters are defined in `src/lib/catalog.js`.
