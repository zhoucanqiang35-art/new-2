# USFans Fits

Astro storefront for https://usfansfits.com. Based on V23 (91c8c7a).

Cloudflare Pages uses the repository directory usfansfits-com, Node 24.24.0, build command `npm run build` and output `dist/client`. The build checks the SHA-256 manifest, restores the static catalog and photos, validates the store IDs and creates the Pages Worker, sitemap and robots.txt. Do not edit the generated files in dist.

For local development use `npm ci` and `npm run dev`. Keep the numbered archive parts together. Edit the source scripts and CSS in public directly. To change a packed resource, rebuild the archive and its SHA-256 manifest first.
