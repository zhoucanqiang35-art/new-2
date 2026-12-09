import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { faqGroups, faqPage, homeFaq } from '../src/data/faq-content.js';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf-8'));
const locales = read('src/data/languages.json');
const keys = new Set(Object.values(faqPage));
const items = faqGroups.flatMap(group => {
  keys.add(group.title);
  return group.items;
});
const anchors = [...faqGroups, ...items].map(({ id }) => id);
assert.equal(new Set(anchors).size, anchors.length, 'Duplicate FAQ anchors');

for (const { q, a, short, href, label } of items) {
  assert.ok(q?.trim() && a?.trim(), 'Every FAQ needs a question and answer');
  assert.equal(Boolean(href), Boolean(label), 'FAQ links need a visible label');
  for (const key of [q, a, short, label]) if (key) keys.add(key);
}
assert.ok(homeFaq.every(item => item.id && item.a?.trim()), 'Every homepage FAQ needs a summary');

for (const { code } of locales) {
  const pack = read('public/i18n/' + code + '.json');
  const missing = [...keys].filter(key => typeof pack[key] !== 'string' || !pack[key].trim() || (code !== 'en' && pack[key] === key));
  assert.deepEqual(missing, [], code + ' missing FAQ translations');
}

console.log('Verified ' + items.length + ' FAQ answers and their page copy in all ' + locales.length + ' languages.');
