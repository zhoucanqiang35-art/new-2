# PikoBuy Spreadsheet Finds

Cloudflare Pages uses main, root pikobuyspreadsheetfinds-com, Node 24, npm run build and dist.
Run npm ci first. The build checks and unpacks the numbered data/public.part-* archive into public/, generates static Astro pages and validates the sitemap, prices and image indexes. Edit the source under src/ and scripts/. Repack public/ and update data/archive.sha256 when changing the catalog. The private preview is separate.
