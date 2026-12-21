# sugargoospreadsheetfinds.com

Astro SSG and Cloudflare Pages Functions. Use Node 24, npm ci, npm run build, npm test. Output is dist. Pages production branch is main. Set the Pages root to sugargoospreadsheetfinds-com. Deploy functions alongside the generated pages. The two API endpoints are /api/price and /api/qc with a Weidian id query parameter.

The public catalog and media are stored in ordered assets/public.* parts and verified by unpack.mjs before each build. Edit the bundle and update its SHA-256 together. The catalog order must match the visual index. The private preview is maintained separately.
