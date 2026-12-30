# LitBuy Max · litbuymax.com

Release 29. Cloudflare Pages, main, root litbuymax-com, build node build.mjs, output dist. No secret is checked in. The catalogue archive is split into 39 binary parts. Build verifies SHA-256 for the archive and the Astro-rendered HTML before unpacking. All browser JS and CSS are editable in public. For template changes use npm run rebuild with Node 24 and Astro 7.5.5 and regenerate pages.tar.gz and its checksum before committing. npm run unpack restores public data.

The Pages Worker serves only /api/prices. It reads Findspreadsheet All Products list prices by matching both listing and Weidian IDs. Bind a dedicated D1 database as DB for cross-region price snapshots. The worker initializes its table, with an edge cache fallback. Price polling runs with visible visitors. QC uses archived photos only.

The build adds the production sitemap, robots instructions, GA4 and Bing verification. GA4 only runs on litbuymax.com and www.litbuymax.com.
