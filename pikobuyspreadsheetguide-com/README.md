# PikoBuy Spreadsheet Guide
Astro static site for https://pikobuyspreadsheetguide.com.

Use Node 24.24.0, then run `npm ci` and `npm run build`. The prebuild script restores bundled catalog, translations, QC and image assets. The production build is in `dist/`.

The preview shares FindSpreadsheet's public catalog as stored in the existing PikoBuy FindSheet project, along with the compatible text ranking, image index and QC snapshot. Product prices in USD use the existing site's CNY / 7.26 display rule. Other currencies use the bundled dated reference table. A production data integration must verify the main site's current price and image lookup services and the current coverage of the QC feed.

Language and currency settings persist separately in browser storage. English is the default. The other 21 languages use the bundled interface, editorial and catalog dictionaries in `public/data/`. Keep new page copy, article text, accessible labels and dynamic status templates covered in those dictionaries. Numeric substitutions in status templates use numbered `ZZ1ZZ` tokens. Keep official brand names, source identifiers and destinations intact when translating. The shopping guide uses original screenshots from the preview and platform. Its captions and image descriptions are localized.

Saved products use the full FindSpreadsheet item path. Old suffix-only saves still resolve if the suffix identifies one listing. The saved page flags ambiguous old entries so a shopper can save the exact listing again. Product links with ambiguous suffixes require the source path already included in generated links.

## Cloudflare Pages

Use the `main` branch with project root `pikobuyspreadsheetguide-com`, command `npm run build` and output `dist`. Scope the build watch path to `pikobuyspreadsheetguide-com/**`. Cloudflare Pages production builds on `main` are indexable. For a local production build or a direct upload, use `SITE_INDEXABLE=true`. Use `SITE_INDEXABLE=false` to explicitly disable indexing.

Set the production variables `PUBLIC_GA_MEASUREMENT_ID` and `PUBLIC_BING_VERIFICATION` to the values issued for this site. The first enables GA4, and the second adds the Bing verification meta tag on the homepage. Preview builds omit both. The production sitemap lists canonical static pages. Search and product query URLs are outside that sitemap.
