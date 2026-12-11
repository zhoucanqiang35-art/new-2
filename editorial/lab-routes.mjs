import guides from './lab-guides.mjs';
import faqs from './lab-faqs.mjs';
import { editorialPaths, editorialStaticPaths } from './routes.mjs';

export function labFaq(site) {
  return { ...faqs[site], articles: guides };
}

export function labEditorial(site) {
  const featured = guides.filter(guide => guide.sites.includes(site));
  const rest = guides.filter(guide => !guide.sites.includes(site));
  return {
    brand: faqs[site].brand,
    faqPath: '/faq/',
    articles: [...featured, ...rest].map(({ host, ...guide }) => ({
      ...guide,
      href: (host === site ? '' : 'https://' + host) + '/seo-articles/' + guide.slug + '/',
    })),
  };
}

function localGuides(site) {
  return { articles: guides.filter(guide => guide.host === site) };
}

export function labPaths(site) {
  return editorialPaths(localGuides(site));
}

export function labStaticPaths(site) {
  return editorialStaticPaths(localGuides(site));
}
