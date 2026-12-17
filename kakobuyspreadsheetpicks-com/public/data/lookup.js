// Compatible with FindSpreadsheet's 8 × 8 RGB visual index. No image uploads.
let pending;
async function loadIndex() {
  const [products, photos, bytes] = await Promise.all(['catalog.json', 'visual-photos.json', 'visual-index.bin'].map(async path => {
    const response = await fetch('/data/' + path);
    if (!response.ok) throw Error('Could not load ' + path);
    return path.endsWith('.bin') ? new Uint8Array(await response.arrayBuffer()) : response.json();
  }));
  if (bytes.length !== 194 * photos.length || !products.length) throw Error('Visual index mismatch');
  return {products, photos, bytes};
}
async function thumbnail(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 8;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,8,8);
    ctx.drawImage(bitmap,0,0,8,8);
    return ctx.getImageData(0,0,8,8).data.filter((_,i) => i%4 !== 3);
  } finally {bitmap.close()}
}
export async function imageSearch(file) {
  if (!file?.size || file.size > 12*1024*1024 || (file.type && !file.type.startsWith('image/'))) throw Error('Please choose an image under 12 MB.');
  const pixels = await thumbnail(file);
  pending ??= loadIndex().catch(err => {pending = null; throw err});
  const {products, photos, bytes} = await pending;
  const best = new Map();
  for (let row=0, at=0; row<photos.length; row++, at+=194) {
    const id = bytes[at] + bytes[at+1]*256;
    if (!products[id]) continue;
    const cutoff = best.get(id)?.distance ?? Infinity;
    let distance = 0;
    for (let i=0; i<192 && distance<cutoff; i++) distance += Math.abs(pixels[i]-bytes[at+2+i]);
    if (distance < cutoff) best.set(id, {distance, row, id});
  }
  return Array.from(best.values()).sort((a,b)=>a.distance-b.distance).slice(0,120)
    .map(({id,row})=>({...products[id], matchImage:photos[row]}));
}
