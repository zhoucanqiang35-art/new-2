# KakoBuy Fit
Astro 7.5.3 · Cloudflare Pages · kakobuyfit.com

Use Node 24. Set the Git root to kakobuyfit-com on main, build with npm run build and publish dist/client. For local builds run npm ci first. The build validates the split asset archive before extraction. Keep the parts in numeric order. Rebuild the archive and checksum list when updating data or photos.

The price Worker serves /api/prices for catalog IDs only. Historical QC photos are static. The build checks canonicals and generates robots.txt and sitemap.xml.
