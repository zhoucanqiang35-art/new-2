import { eastmallbuy as profile } from '../../../editorial/findsite-collections.mjs';
import { editorialPaths } from '../../../editorial/routes.mjs';
import {categoryLanding, categoryOrder, indexedProductIds, indexedProductPath} from './landing-paths.mjs';

import {categoryPaginationPaths} from './category-pagination.mjs';

export const siteOrigin = 'https://eastmallbuyfindsheet.com';

export const indexablePaths = [
  ...editorialPaths(profile),
  '/',
  '/spreadsheet/',
  '/guides/how-to-buy/',
  '/categories/',
  '/faq/',
  '/image-search/',
  '/qc/',
  ...categoryOrder.map(categoryLanding),
  ...categoryPaginationPaths,
  ...indexedProductIds.map(indexedProductPath),
];
