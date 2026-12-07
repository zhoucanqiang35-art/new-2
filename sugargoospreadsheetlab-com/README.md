# Sugargoo Spreadsheet Lab

Astro static site for the independent Findspreadsheet catalog at sugargoospreadsheetlab.com.

Run `npm ci` and `npm run build` to build `dist`, or `npm run dev` for local development.

The site uses the existing Findspreadsheet catalog, localization, search, image-index and QC data, plus the existing live price, QC and seller-option integrations. Preview builds are marked noindex by default. For Cloudflare Pages, use the site folder as the root directory, `npm run build` as the build command, and `dist` as the output directory. Set `SITE_INDEXABLE=1` in the production environment only. For a production build outside Pages, run `SITE_INDEXABLE=1 npm run build`. The registration and purchase URLs are configured independently.

Refresh the saved price catalog with `npm run sync:prices`, then rebuild to publish the refreshed prices. The script matches the public Findspreadsheet listing ID and Weidian ID, and the site uses Findspreadsheet's USD conversion. The seller SKU endpoint supplies variants and images.
