export const publicOrigin = 'https://lolobuyfindslist.com';

export const productionBuild = process.env.CF_PAGES_BRANCH === 'main';
export const indexablePaths = [
  '/',
  '/spreadsheet/',
  '/categories/',
  '/qc/',
  '/image-search/',
  '/guides/how-to-buy/',
  '/faq/',
];
