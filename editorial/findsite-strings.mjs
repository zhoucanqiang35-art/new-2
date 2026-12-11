import { editorialMetadata } from './routes.mjs';

export function articleStrings(profile) {
  const {brand, sources, articles} = profile;
  const {title, description} = editorialMetadata(profile);
  return [title, title + ' | ' + brand + ' Findsheet', description,
    brand + ' SEO Articles', 'Practical buying, warehouse and shipping guides for ' + brand + '.',
    'Practical guides for comparing items, checking warehouse photos and preparing an order or parcel on ' + brand + '.',
    'SEO Articles', 'All SEO articles', 'Official references', 'Official ' + brand + ' references',
    'Try it on ' + brand + ' Findsheet', brand + ' FAQ', 'Browse the ' + brand + ' FAQ', 'Read next',
    ...articles.flatMap(article => [
      article.title, article.description, ...article.sections.flat(),
      ...(article.links || []).map(([label]) => label),
      ...article.sources.map(source => (Array.isArray(source) ? source : sources[source])[0]),
    ]),
  ];
}

export function faqStrings(profile) {
  return ['More questions about orders and parcels', 'Read the ' + profile.brand + ' SEO articles',
    ...profile.faq.flatMap(([question, answer, source]) => [question, answer, profile.sources[source][0]]),
  ];
}
