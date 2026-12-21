# LoveGoBuy Spreadsheet QC

Cloudflare Pages builds branch main with root lovegobuyspreadsheetqc-com, Node 24, npm run build and output dist.

Run npm ci and npm run build on Linux. The first build verifies and restores the public assets from the versioned archive parts. For local preview run sh scripts/restore.sh before npx astro dev. Production crawling is enabled by the build script. Analytics is limited to the canonical host.

To update the data, restore the assets before editing them. Repack public with tar and split into 3 MiB parts named resources/data-00 onward, regenerate resources/checksums.txt, and test a clean build. Do not commit the extracted public directory.
