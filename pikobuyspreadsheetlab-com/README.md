# Pikobuy Spreadsheet Lab

This Astro project builds the Pikobuy sub-site as static pages. Product data and
image search use the FindSpreadsheet snapshot committed with the site.

## Build

Use Node.js 24. Run `npm ci` and `npm run build` from this directory.
The prebuild step restores the packaged images and generated catalog data to
their original paths. The static output is in `dist/`.

## Cloudflare Pages

| Setting | Value |
| --- | --- |
| Project name | `pikobuyspreadsheetlab-com` |
| Production branch | `main` |
| Root directory | `pikobuyspreadsheetlab-com` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Build watch path | `pikobuyspreadsheetlab-com/**` |
| Custom domain | `pikobuyspreadsheetlab.com` |
