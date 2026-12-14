import { categoryLandings, categoryPath } from './category-landings.mjs';
import { lovegobuy as profile } from '../../../editorial/findsite-collections.mjs';
import { editorialPaths } from '../../../editorial/routes.mjs';
export const productionOrigin = "https://lovegobuyfindsheet.com";
export const indexablePaths = [...editorialPaths(profile), ...categoryLandings.map(({key}) => categoryPath(key)), "/", "/browse/", "/guide/how-to-buy/", "/faq/", "/image-search/", "/qc/", "/seo/"];
export function isIndexableSite(site) { return site?.origin === productionOrigin; }
export function isIndexablePath(path) {
  return indexablePaths.includes(path) || /^\/product\/\d{5,20}\/$/.test(path);
}
