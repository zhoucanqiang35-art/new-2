# OOTDBuy Spreadsheet Lab

Astro storefront for ootdbuyspreadsheetlab.com. Run `npm ci` and `npm run build` to produce the static site in `dist`.

Cloudflare Pages builds the `main` branch from the `ootdbuyspreadsheetlab-com` directory. Set the build command to `npm run build` and the output directory to `dist`. Pages Functions serves `/api/main-product` for current Findspreadsheet prices and QC photos. Static pages use the saved product data when the upstream service is unavailable.
