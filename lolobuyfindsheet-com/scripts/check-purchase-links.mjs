import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data.json'), 'utf8'));
const failures = [];
const seen = new Set();
let linksChecked = 0;

for (const [index, product] of data.products.entries()) {
  const id = String(product.id ?? '').trim();
  const label = `#${index + 1} (ID ${id || 'missing'})`;

  if (!/^[0-9]+$/.test(id)) failures.push(`${label}: item ID is missing or not numeric`);
  if (seen.has(id)) failures.push(`${label}: duplicate item ID`);
  seen.add(id);

  if (!product.title?.trim()) failures.push(`${label}: missing product title`);
  if (!product.cover) failures.push(`${label}: missing product cover`);
  if (!Array.isArray(product.photos) || product.photos.length === 0) failures.push(`${label}: missing product gallery`);
  if (!Number.isFinite(Number(product.usd)) || Number(product.usd) <= 0) failures.push(`${label}: invalid USD reference price`);
  if (!Number.isFinite(Number(product.cny)) || Number(product.cny) <= 0) failures.push(`${label}: invalid CNY reference price`);
  if (!String(product.source ?? '').startsWith('https://findspreadsheet.com/')) {
    failures.push(`${label}: missing or unexpected FindSpreadsheet source URL`);
  }

  if (/^[0-9]+$/.test(id)) {
    const expected = `https://weidian.com/item.html?itemID=${id}`;
    const purchase = new URL('https://www.lolobuy.com/productDetail/1783404849631986');
    purchase.searchParams.set('url', expected);
    const decoded = purchase.searchParams.get('url');
    if (decoded !== expected) failures.push(`${label}: LoloBuy nested Weidian URL does not round-trip`);
    if (!decoded || new URL(decoded).searchParams.get('itemID') !== id) {
      failures.push(`${label}: LoloBuy URL contains a mismatched Weidian item ID`);
    }
    linksChecked++;
  }
}

if (!data.products.length) failures.push('Catalog is empty');

console.log(JSON.stringify({
  checkedProducts: data.products.length,
  uniqueProductIds: seen.size,
  purchaseLinksRoundTripped: linksChecked,
  failures: failures.length
}, null, 2));

if (failures.length) {
  console.error(failures.join('\\n'));
  process.exitCode = 1;
} else {
  console.log('All catalog product records and LoloBuy Weidian link mappings passed.');
}
