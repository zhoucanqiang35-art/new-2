# KakoBuy Spreadsheet Picks
Cloudflare Pages project root kakobuyspreadsheetpicks-com, main branch, npm run build, output dist.
Use Node 24 and npm ci. Build restores a checksum-verified catalog snapshot and localized assets from assets/part-* using tar. To refresh, repackage public/data (exclude lookup.js), locale, guide, pics, qc-media and sku with tar gzip, replace all parts, and update the SHA256 in unpack.mjs. Prices are estimates from the snapshot, not a live feed.
