import { read, card, refresh } from './ui.js';

function imageDescriptor(bitmap) {
 const canvas = document.createElement('canvas');
 canvas.width = canvas.height = 64;
 const ctx = canvas.getContext('2d', { willReadFrequently: true });
 ctx.fillStyle = '#fff';
 ctx.fillRect(0, 0, 64, 64);
 const scale = 64 / Math.max(bitmap.width, bitmap.height);
 const width = bitmap.width * scale;
 const height = bitmap.height * scale;
 ctx.drawImage(bitmap, (64 - width) / 2, (64 - height) / 2, width, height);
 const small = document.createElement('canvas');
 small.width = small.height = 8;
 const pixels = small.getContext('2d', { willReadFrequently: true });
 pixels.drawImage(canvas, 0, 0, 8, 8);
 const tone = pixels.getImageData(0, 0, 8, 8).data;
 const out = new Uint8Array(112);
 for (let i = 0; i < 64; i++) {
  const k = i * 4;
  out[i] = Math.round(.299 * tone[k] + .587 * tone[k + 1] + .114 * tone[k + 2]);
 }
 small.width = small.height = 4;
 pixels.drawImage(canvas, 0, 0, 4, 4);
 const color = pixels.getImageData(0, 0, 4, 4).data;
 for (let i = 0; i < 48; i++) out[64 + i] = color[Math.floor(i / 3) * 4 + i % 3];
 return out;
}

function imageDistance(reference, encoded) {
 const packed = atob(encoded);
 let bits = 0, position = 0, gray = 0, color = 0, accumulator = 0;
 for (let i = 0; i < packed.length; i++) {
  accumulator = (accumulator << 8) | packed.charCodeAt(i);
  bits += 8;
  while (bits >= 6) {
   bits -= 6;
   const delta = Math.abs(reference[position] - (((accumulator >> bits) & 63) * 4 + 2));
   if (position < 64) gray += delta;
   else color += delta;
   position++;
  }
 }
 return position === reference.length ? gray / 64 * .55 + color / 48 * .45 : Infinity;
}

const input = document.getElementById('image-upload');
const status = document.getElementById('image-status');
const output = document.getElementById('image-results');
const preview = document.getElementById('upload-preview');
const emptyLabel = document.getElementById('upload-empty');
const fileName = document.getElementById('upload-filename');
let objectUrl;

input.addEventListener('change', async () => {
 const file = input.files[0];
 fileName.textContent = file?.name ?? '';
 fileName.hidden = !file;
 emptyLabel.hidden = Boolean(file);
 if (!file) return;
 output.replaceChildren();
 if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 15 * 1024 * 1024) {
  status.textContent = 'Choose a JPG, PNG or WebP image under 15 MB.';
  return;
 }
 input.disabled = true;
 status.textContent = 'Loading the full preview image index…';
 try {
  const bitmap = await createImageBitmap(file);
  let reference;
  try { reference = imageDescriptor(bitmap); } finally { bitmap.close(); }
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  preview.src = objectUrl;
  preview.hidden = false;
  const [index, catalog] = await Promise.all([read('/search-index.json'),read('/catalog.json')]);
  const available = new Map(catalog.map(product => [product.id,product]));
  const best = new Map();
  let count = 0;
  for (let offset=0; offset<index.shards.length; offset+=4) {
   const wave = index.shards.slice(offset,offset+4);
   const shards = await Promise.all(wave.map(shard => read(shard.url)));
   for (const [i, images] of shards.entries()) {
    if (images.length!==wave[i].count) throw new Error('Some indexed photos could not be loaded. Please try again.');
    for (const [ids, encoded] of images) {
     const distance = imageDistance(reference,encoded);
     for (const id of ids) if (available.has(id) && distance < (best.get(id) ?? Infinity)) best.set(id,distance);
    }
    count+=images.length;
   }
   status.textContent = count.toLocaleString() + ' / ' + index.count.toLocaleString() + ' photos compared';
   await new Promise(resolve => setTimeout(resolve,0));
  }
  if (count!==index.count) throw new Error('Some indexed photos could not be loaded. Please try again.');
  const ranked = [...best].sort((a,b) => a[1]-b[1]).slice(0,30);
  output.innerHTML = ranked.map(([id]) => card(available.get(id))).join('');
  status.textContent = 'Search complete. ' + count.toLocaleString() + ' indexed images compared.';
  refresh(output);
  if (ranked.length) output.scrollIntoView({behavior:'smooth',block:'start'});
 } catch (error) {
  status.textContent = error.message === 'Some indexed photos could not be loaded. Please try again.'
   ? error.message : 'Image search could not finish. Choose another photo or try again.';
 } finally {
  input.disabled = false;
 }
});
