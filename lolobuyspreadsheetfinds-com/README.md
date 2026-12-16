# LoloBuy Spreadsheet Finds

New isolated Astro 7.5.2 SSG project for lolobuyspreadsheetfinds.com.

- Preview is intentionally noindex.
- Demo product ID is the user-provided 7869182083.
- Current catalog entry is a historical Findspreadsheet sample, not live data. Price and QC must be refreshed from the verified main-site API before launch.
- Verify the exact LoloBuy productDetail route behavior for multiple item IDs before enabling production purchases.
- Language and currency selectors appear in the shared header on all full-layout pages; the first prototype stores preferences. Full 22-language translation and 22-currency conversion must be wired to shared data service in the next stage.
- Other agent links/logos must be replaced with verified current platform destinations and logo assets before production.

Build: npm install && npm run build
