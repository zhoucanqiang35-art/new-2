import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';

const [auditFile] = process.argv.slice(2);
if (!auditFile) throw new Error('Pass the verified FindSpreadsheet catalog price audit JSON.');
const { summary, rows } = JSON.parse(await readFile(auditFile, 'utf8'));
const catalogPath = 'public/data/catalog.json';
const previewPath = 'src/data/preview.json';
const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
const preview = JSON.parse(await readFile(previewPath, 'utf8'));
const sourcePrices = new Map(rows.map(row => [row.path, row]));
assert.equal(sourcePrices.size, rows.length, 'Duplicate source paths');
assert.ok(summary.checkedAt && Number.isFinite(Date.parse(summary.checkedAt)));
assert.equal(summary.checked, sourcePrices.size, 'Incomplete price audit');

function lookup(path) {
  const row = sourcePrices.get(path);
  if (!row || !/^\d+(?:\.\d+)?$/.test(row.price) ||
      Number(row.price)!==Number(row.display) || !Number.isInteger(row.page) || row.page<1) {
    throw new Error('Missing or inconsistent source price for '+path);
  }
  return row;
}

let changed=0;
for (const product of catalog.products) {
  const source=lookup(product.path);
  if (numeric(product.price)!==numeric(source.price)) changed++;
  product.price=source.price;
  product.pricePage=source.page;
}
for (const product of [...preview.initial,...preview.products]) {
  product.price=lookup(product.path).price;
}
preview.example.price=lookup('/accessories/five-color-boxed-ankle-sock-set-9014.html').price;
catalog.priceCheckedAt=summary.checkedAt;
await writeFile(catalogPath,JSON.stringify(catalog)+'\n');
await writeFile(previewPath,JSON.stringify(preview,null,2)+'\n');
console.log(`Applied ${changed} price changes to ${catalog.products.length} checked catalog records.`);

function numeric(value) {
  return String(value??'').trim()==='' ? NaN : Number(value);
}
