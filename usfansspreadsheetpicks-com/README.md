# USFans Spreadsheet Picks

Cloudflare Pages production directory for https://usfansspreadsheetpicks.com/.
Use Node 24.24.0, npm ci, npm run build. Output directory is dist. Pages Functions under functions/api serve verified main-site prices, item variants and QC results.

The build restores images, the product catalog, translations and search indexes from ordered bundle/data.* parts after verifying bundle/checksum. Edit source files in src and the unbundled public CSS and JS directly. Repack the bundle when changing its data. The production build generates robots.txt, sitemap.xml, canonical URLs and the API routing configuration.
