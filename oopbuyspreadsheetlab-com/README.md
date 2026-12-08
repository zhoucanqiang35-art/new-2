# Oopbuy Spreadsheet preview

Astro static preview for the independent Oopbuy recommendation site. Use Node 24, then run `npm ci` and `npm run build`. The generated site is in `dist/`.

The preview uses a Findspreadsheet catalog snapshot and matching image-index snapshot. Preserve their shared row order when refreshing either file. The QC snapshot contains archived and individually fetched public Findspreadsheet QC records. The preview uses official Oopbuy brand assets fetched from its public site. Language and currency are stored independently in the browser.

Production domain selected by the owner: oopbuyspreadsheetlab.com. The preview stays excluded from indexing and uses a separate hosting origin.

## Refresh prices

Run `python3 scripts/capture-main-prices.py /path/to/new-capture` from this checkout with Python 3 and curl. For a later refresh, choose a new capture directory. To resume an interrupted refresh, run the same command with the same directory. Use `--catalog-pages` if the source catalogue's page count changes.

The capture checks the main site's USD rate, matches catalogue and detail prices separately by listing path and Weidian ID, and updates the snapshot only when both sets cover every existing product. A complete run with identical prices leaves the file untouched. A 429 response stops the run and preserves completed records for resuming after the cooldown.

## Cloudflare Pages

Use the repository's `main` branch, the `oopbuyspreadsheetlab-com` root directory, `npm run build:pages` as the build command and `dist` as the output directory. The Pages build sets the production canonical URLs, enables indexing and serves the live product endpoint through an advanced-mode Worker. Use `npm ci` before building locally.
