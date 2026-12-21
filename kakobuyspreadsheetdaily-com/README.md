# KakoBuy Spreadsheet Daily
Cloudflare Pages project kakobuyspreadsheetdaily-com, production branch main, root directory kakobuyspreadsheetdaily-com, Node 24, npm run build, output dist.
Run npm ci and npm run build. The public catalog, locale packs and photos are stored as a split archive checked by scripts/restore.sh. The build verifies pages and links, image indexing and translated labels. Never publish .astro, .wrangler, local credentials or private preview metadata.
To refresh, restore first, run python scripts/sync.py with Pillow, translate new titles, regenerate data/public.part-* (740000 bytes each, gzip tar of public/) and data/archive.sha256 (unsplit archive), then rebuild and verify before committing. The separate private preview task does not change production.
