import { labPaths } from '../../../editorial/lab-routes.mjs';
const origin = 'https://hipobuyspreadsheetlab.com';
export const isProduction = import.meta.env.CF_PAGES_BRANCH === 'main';
const publicPaths = [
  '/',
  '/spreadsheet/',
  '/how-to-buy/',
  '/faq/', ...labPaths('hipobuyspreadsheetlab.com'),
  '/qc/',
  '/image-search/',
  '/seo/',
];

export const sitemapUrls = publicPaths.map((path) => new URL(path, origin).href);

export function canonicalUrl(pathname) {
  const path = pathname.endsWith('/') ? pathname : pathname + '/';
  return publicPaths.includes(path) ? new URL(path, origin).href : null;
}
