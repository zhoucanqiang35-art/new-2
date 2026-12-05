import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { safeImage } from '../src/lib/source.mjs';

const snapshot = JSON.parse(await readFile(process.argv[2]));
const catalog = JSON.parse(await readFile('public/data/catalog.json'));
const validIds = new Set(catalog.products.map(product=>product.productId).filter(Boolean));
const buckets = Array.from({length:16},()=>({}));
let total=0;
for (const [key,entry] of Object.entries(snapshot)) {
  const id = /^3:(\d{8,16})$/.exec(key)?.[1];
  if(!id || !validIds.has(id)) continue;
  const urls = [...new Set((Array.isArray(entry.images)?entry.images:[]).map(safeImage).filter(Boolean))].slice(0,24);
  if(!urls.length) continue;
  buckets[Number(id.slice(-2))%buckets.length][id] = urls;
  total++;
}
await mkdir('public/data/purchase-gallery',{recursive:true});
await Promise.all(buckets.map((bucket,index)=>writeFile('public/data/purchase-gallery/'+index+'.json',JSON.stringify(bucket)+'\n')));
console.log(total+' USFans listings with matching archived gallery images');
