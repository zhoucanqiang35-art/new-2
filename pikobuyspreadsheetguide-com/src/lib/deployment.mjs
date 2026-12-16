export const indexable = import.meta.env.SITE_INDEXABLE === 'true' ||
  (import.meta.env.SITE_INDEXABLE !== 'false' &&
   import.meta.env.CF_PAGES === '1' && import.meta.env.CF_PAGES_BRANCH === 'main');

const measurement = import.meta.env.PUBLIC_GA_MEASUREMENT_ID?.trim() ?? '';
export const measurementId = /^G-[A-Z0-9]+$/.test(measurement) ? measurement : '';

const verification = import.meta.env.PUBLIC_BING_VERIFICATION?.trim() ?? '';
export const bingVerification = /^[a-z0-9]+$/i.test(verification) ? verification : '';

export const sitemapPaths = [
  '/', '/spreadsheet/', '/brands/', '/collections/', '/qc/', '/image-search/',
  '/link-converter/', '/how-to-buy/', '/faq/', '/seo-articles/',
];
