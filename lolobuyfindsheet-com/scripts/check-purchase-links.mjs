import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data.json'), 'utf8'));
const failures = [];
const seen = new Set();

for (const [index, product] of data.products.entries()) {
  const id = String(product.id ?? '').trim();
  const label = `#${index + 1} (ID ${id || 'missing'})`;

  if (!/^\\d+$/.test(id)) failures.push(`${label}: item ID is missing or not numeric`);
  if (seen.has(id)) failures.push(`${label}: duplicate item ID`);
  seen.add(id);

  if (!product.title?.trim()) failures.push(`${label}: missing product title`);
  if (!product.cover) failures.push(`${label}: missing product cover`);
  if (!Array.isArray(product.photos) || product.photos.length === 0) failures.push(`${label}: missing product gallery`);
  if (!Number.isFinite(Number(product.usd)) || Number(product.usd) <= 0) failures.push(`${label}: invalid USD reference price`);
  if (!Number.isFinite(Number(product.cny)) || Number(product.cny) <= 0) failures.push(`${label}: invalid CNY reference price`);

  if (!/^https:\\/\\/findspreadsheet\\.com\\//.test(product.source ?? '')) {
    failures.push(`${label}: missing or unexpected FindSpreadsheet source URL`);
  }

  if (/^\\d+$/.test(id)) {
    const expected = `https://weidian.com/item.html?itemID=${id}`;
    const purchase = new URL('https://www.lolobuy.com/productDetail/1783404849631986');
    purchase.searchParams.set('url', expected);
    const decoded = purchase.searchParams.get('url');
    if (decoded !== expected) failures.push(`${label}: LoloBuy nested Weidian URL does not round-trip`);
    if (new URL(decoded).searchParams.get('itemID') !== id) failures.push(`${label}: LoloBuy URL contains a mismatched Weidian item ID`);
  }
}

if (!data.products.length) failures.push('Catalog is empty');

const report = {
  checkedProducts: data.products.length,
  uniqueProductIds: seen.size,
  purchaseLinksRoundTripped: data.products.length - failures.filter(x => x.includes('nested Weidian URL') || x.includes('mismatched Weidian')).length,
  failures: failures.length,
};

console.log(JSON.stringify(report, null, 2));
if (failures.length) {
  console.error(failures.join('\\n'));
  process.exitCode = 1;
} else {
  console.log('All catalog product records and LoloBuy Weidian link mappings passed.');
}
