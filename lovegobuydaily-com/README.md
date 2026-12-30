# LoveGoBuy Daily
Astro SSG for https://lovegobuydaily.com with a Cloudflare Pages Worker for the AllProducts list price. Production source based on the 2026-12-29 version 32 catalog. Imported on 2026-12-30.
 
Pages root lovegobuydaily-com, main branch, Node 24, npm run build, output dist/client. Run npm ci before local builds. Leave the pinned media parts in assets intact. build.sh verifies and restores the exact saved assets before compiling. The generated src/data/zoom.json is rebuilt from zoom-source.json. References use the same full image for both sizes to keep the site below 20,000 files.

7,985 verified products, 689 historical QC photos. No QC API. Other images are references only. Update listing snapshots from AllProducts only and repack the public data before committing. The only dynamic route is /api/prices/. Check the sitemap and price response after deployment.
