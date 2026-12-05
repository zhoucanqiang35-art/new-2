import fs from 'node:fs';
import { safeImage, sourcePath } from '../src/lib/source.mjs';
import { weidianId } from '../src/lib/purchase-options.mjs';
const [input] = process.argv.slice(2);
const snapshot = JSON.parse(fs.readFileSync(input, 'utf8'));
const products = new Map();
for (const page of Object.values(snapshot.pages)) {
  for (const entry of page.products) {
    const path = sourcePath(entry.source);
    const image = safeImage(entry.image);
    const productId = weidianId(entry.productId);
    if (path && image && productId) {
      products.set(entry.id, { id: entry.id, path, image, productId, title: entry.title, price: entry.sourcePrice });
    }
  }
}
fs.writeFileSync('public/data/catalog.json', JSON.stringify({updated:snapshot.updated,products:[...products.values()].sort((a,b)=>Number(b.id)-Number(a.id))}));
console.log('Snapshot products:', products.size);
