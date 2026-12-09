import { read, detailHref, refresh } from './ui.js';

const form = document.getElementById('qc-form');
const results = document.getElementById('qc-results');
const status = document.getElementById('qc-status');
const productLink = document.getElementById('qc-product');
let request = 0;

form.addEventListener('submit', async event => {
 event.preventDefault();
 const current = ++request;
 const input = form.elements.q.value.trim();
 const value = input.match(/(?:itemID|[?&]id)=(\d+)/i)?.[1] || input;
 productLink.hidden = true;
 results.replaceChildren();
 if (!/^\d{6,18}$/.test(value)) {
  status.textContent = 'Enter a valid Weidian item ID or listing link.';
  return;
 }
 status.textContent = 'Looking for QC photos…';
 try {
  const [snapshots, products] = await Promise.all([read('/qc-snapshot.json'),read('/catalog.json')]);
  if (current !== request) return;
  const photos = snapshots[value] || [];
  const product = products.find(item => item.weidianId === value);
  status.textContent = photos.length ? 'Warehouse photos from FindSpreadsheet.' : 'No warehouse photos in this preview for that item.';
  for (const [i, photo] of photos.entries()) {
   const link = document.createElement('a');
   link.href = photo.url;
   link.target = '_blank';
   link.rel = 'noopener';
   const image = document.createElement('img');
   image.src = photo.url;
   image.alt = 'QC photo ' + (i+1);
   image.loading = 'lazy';
   link.append(image);
   results.append(link);
  }
  if (product) {
   productLink.href = detailHref(product.id);
   productLink.hidden = false;
  }
  refresh(results);
 } catch(error) {
  if (current === request) status.textContent = 'Content could not be loaded. Please try again.';
 }
});
