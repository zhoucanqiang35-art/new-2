import {readFile, readdir, writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {languages} from '../src/lib/languages.mjs';

const input = new URL('../public/data/', import.meta.url);
const output = new URL('../dist/data/', import.meta.url);
const verified = new Set(JSON.parse(await readFile(new URL('../src/lib/weidian-shop-items.json', import.meta.url), 'utf8')));
const read = (name) => readFile(new URL(name, input));
const write = (name, data) => writeFile(new URL(name, output), data);
const catalog = JSON.parse(await read('catalog.json'));
const store = [];
const indices = new Map();
for (const [oldIndex, item] of catalog.entries()) {
  if (!verified.has(item.weidianId)) continue;
  indices.set(oldIndex, store.length);
  store.push(item);
}
if (store.length !== verified.size) throw new Error('Store listings and catalog are inconsistent');
for (const [code] of languages) {
  if (code === 'en') continue;
  const titles = JSON.parse(await read('product-titles/' + code + '.json'));
  const missing = store.find(({weidianId}) => typeof titles[weidianId] !== 'string' || !titles[weidianId].trim());
  if (missing) throw new Error('Missing ' + code + ' product title: ' + missing.weidianId);
}

// Each row references its product by the two-byte index in catalog.json.
const rowBytes = 194;
const inputIndex = await read('visual-index.bin');
const inputPhotos = JSON.parse(await read('visual-photos.json'));
if (inputIndex.length !== inputPhotos.length * rowBytes) throw new Error('Visual index and photo list are inconsistent');
const supplemental = JSON.parse(await readFile(new URL('../src/lib/visual-extra.json', import.meta.url), 'utf8'));
const storeIndices = new Map(store.map((item, index) => [item.weidianId, index]));
const newIndex = Buffer.alloc(inputIndex.length + supplemental.length * rowBytes);
const photos = [];
const indexedPhotos = new Map();
function trackPhoto(product, url) {
  if (!indexedPhotos.has(product)) indexedPhotos.set(product, new Set());
  indexedPhotos.get(product).add(url);
  photos.push(url);
}
for (const [row, url] of inputPhotos.entries()) {
  const offset = row * rowBytes;
  const product = indices.get(inputIndex.readUInt16LE(offset));
  if (product === undefined) continue;
  const destination = photos.length * rowBytes;
  newIndex.writeUInt16LE(product, destination);
  inputIndex.copy(newIndex, destination + 2, offset + 2, offset + rowBytes);
  trackPhoto(product, url);
}
for (const [id, url, signature] of supplemental) {
  const product = storeIndices.get(id);
  if (product === undefined || indexedPhotos.get(product)?.has(url)) continue;
  if (typeof url !== 'string' || !/^(https:\/\/|\/assets\/)/.test(url) ||
      typeof signature !== 'string' || signature.length !== (rowBytes - 2) * 2 || !/^[\da-f]+$/.test(signature)) {
    throw new Error('Invalid supplemental image signature: ' + id);
  }
  const destination = photos.length * rowBytes;
  newIndex.writeUInt16LE(product, destination);
  newIndex.write(signature, destination + 2, rowBytes - 2, 'hex');
  trackPhoto(product, url);
}
for (const [i, item] of store.entries()) {
  if (!indexedPhotos.get(i)?.has(item.image)) throw new Error('Missing catalog image in visual index: ' + item.weidianId);
}
const dataFiles = (await readdir(input)).filter((name) => /^(gallery-\d+|qc|qc-featured|product-media-saved)\.json$/.test(name));
const filteredData = await Promise.all(dataFiles.map(async (name) => {
  const items = JSON.parse(await read(name));
  return [name, Object.fromEntries(Object.entries(items).filter(([id]) => verified.has(id)))];
}));
for (const [name, items] of filteredData) {
  if (!name.startsWith('gallery-') && name !== 'product-media-saved.json') continue;
  for (const [id, item] of Object.entries(items)) {
    const urls = name.startsWith('gallery-') ? item : [...(item.photos ?? []), ...(item.styles ?? []).map((style) => style.photo)];
    for (const url of urls) {
      if (url && !indexedPhotos.get(storeIndices.get(id))?.has(url)) {
        throw new Error('Missing listing photo in visual index: ' + id);
      }
    }
  }
}
const index = newIndex.subarray(0, photos.length * rowBytes);
const compressed = gzipSync(index, {level: 9});
const catalogJson = JSON.stringify(store);
const photoJson = JSON.stringify(photos);
await Promise.all([
  write('catalog.json', catalogJson),
  write('visual-photos.json', photoJson),
  write('visual-index.bin', index),
  write('visual-index.bin.gz', compressed),
  ...filteredData.map(([name, items]) => write(name, JSON.stringify(items))),
]);
console.log('Published ' + store.length + ' verified store items and ' + photos.length + ' visual-search photos.');
