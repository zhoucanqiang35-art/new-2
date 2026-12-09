import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf-8'));
const products = read('public/catalog.json');
const locales = read('src/data/languages.json').map(entry => entry.code);
const ids = products.map(product => String(product.id));
assert.equal(new Set(ids).size, ids.length, 'Duplicate catalog product IDs');

for (const locale of locales) {
 const { names } = read('public/i18n/catalog/' + locale + '.json');
 const missing = ids.filter(id => typeof names?.[id] !== 'string' || !names[id].trim());
 assert.equal(missing.length, 0, locale + ' missing product names: ' + missing.slice(0, 10).join(', '));
}

console.log('Verified ' + ids.length + ' product names in all ' + locales.length + ' languages.');
