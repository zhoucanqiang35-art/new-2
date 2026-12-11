import legacyGuides from './lab-guides.mjs';
import guides from './site-guides.mjs';
import faqs from './lab-faqs.mjs';
import { editorialPaths, editorialStaticPaths } from './routes.mjs';

export function labFaq(site) {
  return { ...faqs[site], articles: guides[site] };
}

export function labEditorial(site) {
  return {
    brand: faqs[site].brand,
    faqPath: '/faq/',
    articles: guides[site],
  };
}

export function labPaths(site) {
  return editorialPaths(labEditorial(site));
}

export function labStaticPaths(site) {
  const legacy = legacyGuides.filter(guide => guide.host === site).map(guide => ({ ...guide, legacy: true }));
  return editorialStaticPaths({ articles: [...guides[site], ...legacy] });
}
