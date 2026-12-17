# LoloBuy Spreadsheet Finds

Cloudflare Pages root is lolobuyspreadsheetfinds-com. Build with `sh build.sh` and publish `dist`. Requires Node 22, tar and sha256sum on Linux. No npm dependencies.

Edit the frontend in src. The numbered payload files form one gzip archive containing images, fonts, catalog translations and image search data. To refresh, regenerate the archive with the same layout and update checksums. The build verifies the archive before extracting it and produces product and category pages and sitemap.xml. Prices reflect the catalog snapshot. LoloBuy may require manual purchase details.
