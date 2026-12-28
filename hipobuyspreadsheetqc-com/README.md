# HipoBuy Spreadsheet QC

Astro static website with a Cloudflare Pages price function. The default branch is main. Configure this directory as the Pages root and use Node 24, npm run build, and dist. The build verifies the 74 pieces of the local asset archive before unpacking them. No QC requests are needed. After a clean checkout run npm ci, npm run build, node verify-locales.mjs and node verify-history.mjs. Local and preview builds block indexing by default. The main branch on Pages enables the production canonical URLs, sitemap, GA4 and Bing verification.

Preview source revision 80376d756d0b531e9018d1c845fc8a8d62301d55. Only the public site assets are in the archive. Use the three verified store catalogs to review future imports before replacing the data.
