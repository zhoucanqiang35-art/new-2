import {categoryLanding, categoryOrder, indexedProductIds, indexedProductPath} from './landing-paths.mjs';

export const siteOrigin = 'https://eastmallbuyfindhub.com';

export const indexablePaths = [
  '/',
  '/spreadsheet/',
  '/guides/how-to-buy/',
  '/categories/',
  '/faq/',
  '/image-search/',
  '/qc/',
  ...categoryOrder.map(categoryLanding),
  ...indexedProductIds.map(indexedProductPath),
];
