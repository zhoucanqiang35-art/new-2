import { labPaths } from '../../../editorial/lab-routes.mjs';
import {categoryLanding, categoryOrder, indexedProductIds, indexedProductPath} from './landing-paths.mjs';

export const siteOrigin = 'https://eastmallbuyfindhub.com';

export const indexablePaths = [
  '/',
  '/spreadsheet/',
  '/guides/how-to-buy/',
  '/categories/',
  '/faq/', ...labPaths('eastmallbuyfindhub.com'),
  '/image-search/',
  '/qc/',
  ...categoryOrder.map(categoryLanding),
  ...indexedProductIds.map(indexedProductPath),
];
