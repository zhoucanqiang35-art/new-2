import {readFileSync} from 'node:fs';
import {catalogItems,hasItemCode,sourceItems} from './catalog-build.mjs';

const sourceManifest = JSON.parse(readFileSync('src/data/image-index/visual-photos.json','utf8'));
const sourceRows = readFileSync('src/data/image-index/visual-index.bin');
const qcSource = JSON.parse(readFileSync('src/data/image-index/qc-visual.json','utf8'));
const rowSize = 50;
if (sourceManifest.products !== sourceItems.length || sourceRows.length !== sourceManifest.photos.length * rowSize) {
  throw new Error('Source catalog and visual index do not match');
}

const rowMap = new Map();
for (const [oldRow,item] of sourceItems.entries()) {
  if (hasItemCode(item)) rowMap.set(oldRow,rowMap.size);
}
const kept = [];
const covered = new Set();
const photos = [];
for (const [index,photo] of sourceManifest.photos.entries()) {
  const offset = index * rowSize;
  const newRow = rowMap.get(sourceRows.readUInt16LE(offset));
  if (newRow === undefined) continue;
  const row = Buffer.from(sourceRows.subarray(offset,offset + rowSize));
  row.writeUInt16LE(newRow);
  kept.push(row);
  covered.add(newRow);
  photos.push(photo);
}

const codes = new Set(catalogItems.map(item=>item.id));
export const imageIndexKey = sourceManifest.imageIndexKey + '-coded-v1';
export const visualRows = Buffer.concat(kept);
export const visualManifest = {...sourceManifest,imageIndexKey,products:catalogItems.length,covered:covered.size,photos};
export const qcVisual = qcSource.filter(photo=>codes.has(photo.id));
