import { readFileSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const { products } = JSON.parse(read('src/data.json'));
const output = 'public/product-locales.js';
const assignment = 'export const productLocales = ';
const translations = JSON.parse(read(output).replace(assignment, '').trim().replace(/;$/, ''));
const categoryModule = Buffer.from(read('public/search-locales.js')).toString('base64');
const { searchLabels } = await import('data:text/javascript;base64,' + categoryModule);

const descriptors = [
  /backpacks?/i, /running shoes?/i, /basketball (?:shoes?|sneakers?)/i,
  /training shoes?/i, /(?:sports? shoes?|sneakers?|shoes?)/i, /(?:slides?|slippers?|sandals?)/i,
  /socks?/i, /(?:tracksuits?|track suits?)/i, /t-shirts? and shorts sets?/i,
  /(?:t-shirts?|tees?)/i, /shorts/i, /(?:hoodies?|hooded sweatshirts?)/i, /sweatshirts?/i,
  /windbreakers?(?: jackets?)?/i, /jackets?/i, /vests?/i, /joggers?(?: pants?)?/i,
  /pants/i, /jerseys?/i, /bags?/i,
].map(regex => new RegExp('\\b' + regex.source + '\\b', 'i'));

for (const row of read('scripts/title-descriptors.txt').trim().split('\n')) {
  if (row.startsWith('#')) continue;
  const [locale, ...labels] = row.split('|');
  if (!translations[locale] || labels.length !== descriptors.length) throw new Error('Invalid descriptors for ' + locale);
  const titles = translations[locale].titles;
  const categories = searchLabels(locale);
  for (const product of products) {
    if (titles[product.id]) continue;
    const index = descriptors.findIndex(pattern => pattern.test(product.title));
    const model = index < 0 ? product.title : product.title.replace(descriptors[index], ' ').replace(/\s+/g, ' ').trim();
    const type = index < 0 ? categories[product.category] : labels[index];
    titles[product.id] = model ? model + ' · ' + type : type;
  }
}
writeFileSync(output, assignment + JSON.stringify(translations, null, 2) + ';\n');
