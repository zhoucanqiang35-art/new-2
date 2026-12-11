import { labPaths } from '../../../editorial/lab-routes.mjs';
import { categories } from './catalog.js';

export const priorityPaths = [
  '/',
  '/spreadsheet/',
  '/guides/how-to-buy/',
  '/faq/', ...labPaths('itaobuyspreadsheetlab.com'),
  '/image-search/',
  '/qc/',
  ...categories.map(({ id }) => '/categories/' + id + '/'),
];
