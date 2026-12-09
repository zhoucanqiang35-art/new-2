import { loadCatalog, showCards } from './cards.js';

const root = document.querySelector('[data-image-search]');
const field = root.querySelector('input');
const drop = root.querySelector('[data-drop]');
const status = root.querySelector('[data-image-status]');
const results = root.querySelector('[data-image-results]');
const query = root.querySelector('[data-image-query]');
const preview = root.querySelector('[data-query-preview]');
const worker = new Worker(new URL('./visual-worker.js', import.meta.url), { type: 'module' });
const accepted = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
let serial = 0;
let previewUrl;

function acceptsImage(file) {
  return accepted.has(file.type) || (!file.type && /\.(?:jpe?g|png|webp|gif)$/i.test(file.name));
}

function clear() {
  serial += 1;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = undefined;
  preview.removeAttribute('src');
  field.value = '';
  query.hidden = true;
  results.replaceChildren();
  status.textContent = '37,359 indexed photos. Your upload stays in your browser.';
}

async function search(file) {
  if (!file) return;
  clear();
  const id = serial;
  if (!acceptsImage(file) || file.size > 20 * 1024 * 1024) {
    status.textContent = 'Choose a JPG, PNG, WebP or GIF under 20 MB.';
    return;
  }
  previewUrl = URL.createObjectURL(file);
  preview.src = previewUrl;
  query.hidden = false;
  status.textContent = 'Comparing against the Findspreadsheet photo index…';
  try {
    const bitmap = typeof createImageBitmap === 'function' ? await createImageBitmap(file).catch(() => null) : null;
    if (id !== serial) {
      bitmap?.close();
      return;
    }
    if (!bitmap) await preview.decode();
    if (id !== serial) return;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 8;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.fillStyle = '#fff';
    context.fillRect(0, 0, 8, 8);
    context.drawImage(bitmap ?? preview, 0, 0, 8, 8);
    bitmap?.close();
    const rgba = context.getImageData(0, 0, 8, 8).data;
    const pixels = new Uint8Array(192);
    for (let src = 0, dest = 0; src < rgba.length; src += 4, dest += 3) pixels.set(rgba.subarray(src, src + 3), dest);
    worker.postMessage({ id, pixels }, [pixels.buffer]);
  } catch {
    if (id === serial) status.textContent = 'This image could not be read. Try a different file.';
  }
}

worker.addEventListener('message', async ({ data }) => {
  if (data.id !== serial) return;
  try {
    if (data.error) throw new Error(data.error);
    const catalog = await loadCatalog();
    if (data.id !== serial) return;
    const matches = data.matches.map((index) => catalog[index]).filter(Boolean);
    showCards(results, matches);
    status.textContent = matches.length + ' visually similar products from the indexed snapshot.';
  } catch {
    if (data.id === serial) status.textContent = 'The Findspreadsheet image index could not load. Try again.';
  }
});
worker.addEventListener('error', () => { status.textContent = 'Image matching could not start. Reload the page to try again.'; });
field.addEventListener('change', () => search(field.files[0]));
root.querySelector('[data-image-clear]').addEventListener('click', clear);
for (const event of ['dragover', 'dragleave', 'drop']) drop.addEventListener(event, (e) => {
  e.preventDefault();
  drop.classList.toggle('dragging', event === 'dragover');
  if (event === 'drop') search(e.dataTransfer.files[0]);
});
document.addEventListener('paste', (event) => {
  const file = [...event.clipboardData.files].find(acceptsImage);
  if (file) search(file);
});
