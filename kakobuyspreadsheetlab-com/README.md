# Kakobuy Spreadsheet Lab

Astro site for kakobuyspreadsheetlab.com. Install with `npm ci` and build with `npm run build`.

The Cloudflare Pages project uses the `main` branch and the `kakobuyspreadsheetlab-com` root directory. Set the build command to `npm run build` and the output directory to `dist`. Set `KAKOBUY_LAB_PRODUCTION=1` in the production environment so canonical URLs and crawler access are enabled. Preview builds use noindex and block crawling.

The preview reuses the FindSpreadsheet catalog, image index, localization packs, and QC snapshot. When reachable, the shared FindSpreadsheet endpoints provide current reference pricing and product photos. Currency conversion uses the reference data displayed in the currency menu. The Astro project and Cloudflare config can be deployed independently of the original Kakobuy site.
