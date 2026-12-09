import { readFile, writeFile } from 'node:fs/promises';

const catalogFile = new URL('../public/data/catalog.json', import.meta.url);
const pricesFile = new URL('../src/data/main-prices.json', import.meta.url);
const [catalog, prices] = await Promise.all(
  [catalogFile, pricesFile].map(async (file) => JSON.parse(await readFile(file, 'utf8'))),
);

for (const product of catalog) {
  const amount = prices[product.id];
  if (Number.isFinite(amount) && amount > 0) product.price = amount;
}

await writeFile(catalogFile, JSON.stringify(catalog) + '\n');
