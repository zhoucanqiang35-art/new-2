import briefs from './research/briefs.mjs';
import faqs from './lab-faqs.mjs';
import topics from './research/topics.mjs';
import { officialSources } from './research/sources.mjs';

const headings = {
  listing: 'Check the source listing on {brand}',
  order: 'Where to start on {brand}',
  qc: 'What to check in {brand} warehouse photos',
  receipt: 'Read the {brand} intake record',
  returns: 'Check the official {brand} process',
  cost: 'What the official {brand} guidance covers',
  route: 'Use the official {brand} route information',
  packing: 'Where packing fits in the {brand} workflow',
  storage: 'Find the storage details on {brand}',
  tracking: 'Where to look on {brand}',
  claim: 'Find the right {brand} support record',
};

const exampleHeadings = {
  listing: 'Worked example for a product link',
  order: 'Example order enquiry',
  qc: 'Example of a specific QC request',
  receipt: 'Example of an arrival discrepancy',
  returns: 'Worked example before dispatch',
  cost: 'Example of a cost check',
  route: 'Worked example for a freight quote',
  packing: 'Example of a warehouse packing request',
  storage: 'Example of two different warehouse deadlines',
  tracking: 'Example of a tracking follow-up',
  claim: 'Example of evidence to send with a case',
};

const guides = Object.fromEntries(Object.keys(faqs).map(site => [site, []]));
let activeSite;
for (const raw of briefs.split('\n')) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  if (!line.includes('|')) {
    if (!Object.hasOwn(guides, line)) throw Error('Unknown editorial site ' + line);
    activeSite = line;
    continue;
  }
  const [slug, purpose, headline, references, evidence, example, extra] = line.split('|');
  if (extra !== undefined || !example || !topics[purpose]) throw Error('Invalid article ' + line);
  const { brand } = faqs[activeSite];
  const official = officialSources(activeSite);
  const sources = [...new Map(references.split(',').map(key => {
    if (!official[key]) throw Error('Unknown official source ' + activeSite + ': ' + key);
    return [official[key][1], official[key]];
  })).values()];
  const title = headline.toLowerCase().includes(brand.toLowerCase()) ? headline : brand + ' ' + headline;
  const description = example.match(/^.*?[.!?](?=\s+[A-Z]|$)/)?.[0] ?? example;
  const [method, next] = topics[purpose];
  const article = {
    slug, title, description, sources,
    sections: [
      [headings[purpose].replace('{brand}', brand), evidence],
      method,
      [exampleHeadings[purpose], example],
      next,
    ],
  };
  guides[activeSite].push(article);
}

for (const [site, articles] of Object.entries(guides)) {
  if (articles.length !== 10 || new Set(articles.map(article => article.slug)).size !== 10) {
    throw Error('Expected ten distinct articles for ' + site);
  }
  for (const [index, article] of articles.entries()) {
    article.related = [articles[(index + 1) % articles.length].slug, articles[(index + 4) % articles.length].slug];
  }
}

export default guides;
