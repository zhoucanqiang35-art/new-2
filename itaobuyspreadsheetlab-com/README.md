# iTaoBuy Spreadsheet Lab

The production site is built with Astro and deploys on Cloudflare Pages.

- Production branch: `main`
- Root directory: `itaobuyspreadsheetlab-com`
- Build command: `npm run build`
- Build output directory: `dist`
- Node.js: `24.22.3`

The npm prebuild reconstructs the catalog and image assets from `assets/part-*` and applies the stored USD reference prices. Additional public media, translations, and lookup data are restored from the public preview using the checked-in SHA-256 manifest in `assets/public-files.json`. Files that already match the manifest are reused. The production build includes the Pages Worker for the QC and seller options APIs.
