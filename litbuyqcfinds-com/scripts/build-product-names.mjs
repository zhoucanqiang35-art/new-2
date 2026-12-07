import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const catalog = JSON.parse(read('../src/data.json'));
const ui = JSON.parse(read('../src/copy.translations.json'));
const [header, ...rows] = read('./product-terms.txt').trim().split('\n');
const [source, ...locales] = header.replace(/^#\s*/, '').split('|').map(value => value.trim());
if (source !== 'en') throw new Error('Product glossary must begin with the English source column.');

const terms = new Map();
for (const line of rows) {
  if (!line || line.startsWith('#')) continue;
  const [aliases, ...translations] = line.split('|').map(value => value.trim());
  if (translations.length !== locales.length || translations.some(value => !value)) {
    throw new Error(`Missing product translations for "${aliases}": ${translations.length} of ${locales.length}`);
  }
  for (const alias of aliases.split(',')) {
    if (terms.has(alias)) throw new Error(`Repeated glossary term "${alias}"`);
    terms.set(alias, translations);
  }
}

// Known multiword brands, model families and stock codes take precedence over generic terms.
const brands = [
  'The North Face', 'New Balance', 'Stone Island', 'Palm Angels', 'Louis Vuitton',
  'Chrome Hearts', 'Comme des Garçons', 'Fear of God', 'Yves Saint Laurent',
  'Vivienne Westwood', 'Alexander McQueen', 'Maison Margiela', 'Polo Ralph Lauren',
  'Ralph Lauren', 'Canada Goose', 'Christian Dior', 'Off-White', 'Supreme', 'Converse',
  'Air Jordan', 'Air Max', 'Air Force', 'Adidas Samba', 'Adidas Campus', 'Dunk Low',
  'Dunk High', 'NB 550', 'Beats Studio Buds', 'Apple Watch', 'Apple iPad Pro',
  'Rolex Submariner', 'Rolex Daytona', 'Cartier Santos', 'Re-Nylon', 'Real Madrid',
  'FC Barcelona', 'AC Milan', 'Paris Saint-Germain', 'Manchester United', 'Inter Miami',
];
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const alternatives = values => [...values]
  .sort((left, right) => right.length - left.length).map(escape).join('|');
const words = new RegExp(
  `(?<![\\p{L}\\p{N}-])(?:(?<identity>${alternatives(brands)}|[A-Z]+-?\\d[A-Z0-9-]*|\\d+(?:[.,]\\d+)?(?:-\\d+)?[A-Z]*)|(?<term>${alternatives(terms.keys())}))(?![\\p{L}\\p{N}-])`,
  'giu',
);
const output = new URL('../public/product-names/', import.meta.url);
mkdirSync(output, { recursive: true });

function categoryName(category, locale) {
  const base = ui[locale]?.[category];
  if (base) return base;
  const extra = JSON.parse(read(`../src/locales/${locale}.json`));
  if (!extra[category]) throw new Error(`Missing category "${category}" for "${locale}"`);
  return extra[category];
}

const languageFiles = locales.map(locale => {
  const categories = new Map([...new Set(catalog.map(item => item.category))]
    .map(category => [category, categoryName(category, locale)]));
  return { locale, categories, names: {} };
});
let termMatches = 0;
for (const item of catalog) {
  const original = item.title.trim().replace(/\s+(?:and|with|&)$/i, '');
  const matches = [...original.matchAll(words)].filter(match => match.groups.term);
  if (matches.length) termMatches++;
  for (const [index, { names, categories }] of languageFiles.entries()) {
    if (!matches.length) {
      // Preserve listings consisting of a model name or unsupported wording, with a localized product type.
      names[item.id] = `${original} · ${categories.get(item.category)}`;
      continue;
    }
    let localized = '';
    let start = 0;
    for (const match of matches) {
      const term = terms.get(match.groups.term.toLowerCase())[index];
      localized += original.slice(start, match.index) + (match.index ? term.toLocaleLowerCase(locales[index]) : term);
      start = match.index + match[0].length;
    }
    localized += original.slice(start);
    names[item.id] = localized.toLowerCase() === original.toLowerCase()
      ? `${original} · ${categories.get(item.category)}`
      : localized;
  }
}
for (const {locale, names} of languageFiles) {
  writeFileSync(new URL(`${locale}.json`, output), JSON.stringify(names) + '\n');
}
console.log(`Generated ${locales.length} language files for ${catalog.length} items. Glossary entries matched ${termMatches} items.`);
