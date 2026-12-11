import { itao as profile } from '../../../editorial/findsite-collections.mjs';
import { editorialPaths } from '../../../editorial/routes.mjs';
import { categories } from './catalog.js';
import indexedIds from './indexable-products.json';

export const priorityPaths = [
  ...editorialPaths(profile),
  '/',
  '/spreadsheet/',
  '/guides/how-to-buy/',
  '/faq/',
  '/image-search/',
  '/qc/',
  ...indexedIds.map((id) => '/products/' + id + '/'),
  ...categories.map(({ id }) => '/categories/' + id + '/'),
];
