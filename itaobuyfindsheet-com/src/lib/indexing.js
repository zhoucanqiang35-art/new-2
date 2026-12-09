import { categories } from './catalog.js';
import indexedIds from './indexable-products.json';

export const priorityPaths = [
  '/',
  '/spreadsheet/',
  '/guides/how-to-buy/',
  '/faq/',
  '/image-search/',
  '/qc/',
  ...indexedIds.map((id) => '/products/' + id + '/'),
  ...categories.map(({ id }) => '/categories/' + id + '/'),
];
