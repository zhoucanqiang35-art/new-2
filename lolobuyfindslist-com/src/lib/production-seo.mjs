import { lolobuy as profile } from '../../../editorial/findsite-collections.mjs';
import { editorialPaths } from '../../../editorial/routes.mjs';
export const publicOrigin = 'https://lolobuyfindslist.com';

export const productionBuild = process.env.CF_PAGES_BRANCH === 'main';
export const indexablePaths = [
  ...editorialPaths(profile),
  '/',
  '/spreadsheet/',
  '/categories/',
  '/qc/',
  '/image-search/',
  '/guides/how-to-buy/',
  '/faq/',
];
