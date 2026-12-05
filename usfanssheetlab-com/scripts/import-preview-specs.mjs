import { readFile, writeFile } from 'node:fs/promises';
import { normalizeSpecs } from '../src/lib/specs.mjs';
const preview = JSON.parse(await readFile('src/data/preview.json'));
const ids = [...new Set([...preview.products.map(p=>p.productId), '7264001581','7869711957'])].filter(Boolean);
const results = {};
for (let start=0; start<ids.length; start+=4) {
  await Promise.all(ids.slice(start,start+4).map(async id => {
    try {
      const response = await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id,{signal:AbortSignal.timeout(9000)});
      if (!response.ok) return;
      const parsed = normalizeSpecs(await response.json(),id);
      if (parsed) results[id]=parsed;
    } catch { /* Live options remain available when the preview snapshot cannot be filled. */ }
  }));
}
if (!Object.keys(results).length) throw new Error('No SKU previews were returned');
await writeFile('public/data/specs.json',JSON.stringify(results)+'\n');
console.log('Saved source SKU previews for',Object.keys(results).length,'items');
