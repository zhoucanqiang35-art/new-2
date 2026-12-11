import { hipobuy as profile } from '../../../editorial/findsite-collections.mjs';
import { editorialPaths } from '../../../editorial/routes.mjs';
import indexedIds from "./indexable-products.json";
const origin = 'https://hipobuyfindsheet.com';
const publicPaths = [
  ...editorialPaths(profile),
  '/',
  '/spreadsheet/',
  '/how-to-buy/',
  '/faq/',
  '/qc/',
  '/image-search/',
  '/seo/',
  ...indexedIds.map((id) => '/products/' + id + '/'),
];

export const sitemapUrls = publicPaths.map((path) => new URL(path, origin).href);

export function canonicalUrl(pathname) {
  const path = pathname.endsWith('/') ? pathname : pathname + '/';
  return publicPaths.includes(path) ? new URL(path, origin).href : null;
}
