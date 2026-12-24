# BBDBuy Finder

Cloudflare Pages project bbdbuyfinder-com, serving https://bbdbuyfinder.com. Use this folder as the root on main. Build with Node 24 and npm run build. Publish dist. Run npm test after building.

The media archive contains the public catalog, image search index, fonts, guide, product and archived QC images. The restore step checks its SHA-256 before extraction. No QC discovery or backfill is enabled. The Pages Worker reads FindSpreadsheet detail prices for visible products, validates the Weidian ID and uses the edge cache for fallback. Prices for inactive products are refreshed when viewed.

Keep the Bing verification tag and GA4 property for this domain in src/pages/index.astro.
