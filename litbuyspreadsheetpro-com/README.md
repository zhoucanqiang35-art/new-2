# LitBuy Spreadsheet Pro
Production domain https://litbuyspreadsheetpro.com/

Cloudflare Pages uses main, root litbuyspreadsheetpro-com, build command npm run build and output dist. Run npm ci before the first local build on Node 24. The build checks all 48 catalog parts against catalog.sha256 and restores public assets before Astro runs. Source scripts and CSS are separate from the archive. The postbuild verifies canonical links, product count and tags, then produces robots.txt and sitemap.xml. Product prices use the catalog snapshot. No live QC requests are made.
