import { read, refresh } from './ui.js';
import './product-photos.js?v=locale-v1';
const picker = document.getElementById('agent-picker');
const list = document.getElementById('platform-list');
const status = document.getElementById('platform-status');
const id = document.querySelector('[data-product]').dataset.product;
let pending = false;
picker.addEventListener('toggle', async () => {
 if (!picker.open || pending || list.childElementCount) return;
 pending = true;
 status.textContent = 'Loading platforms…';
 try {
  const platforms = await read('/platforms.json');
  for (const platform of platforms) {
   const link = document.createElement('a');
   link.href = platform.url.replaceAll('{productId}',id);
   link.target = '_blank';
   link.rel = 'nofollow sponsored noopener';
   const image = document.createElement('img');
   image.src = platform.localImage;
   image.alt = '';
   image.addEventListener('error', () => {
    const fallback = document.createElement('span');
    fallback.className = 'agent-fallback';
    fallback.textContent = platform.name[0];
    fallback.setAttribute('aria-hidden','true');
    image.replaceWith(fallback);
   }, {once:true});
   const name = document.createElement('span');
   name.textContent = platform.name;
   link.append(image,name);
   list.append(link);
  }
  status.textContent = '';
  refresh(list);
 } catch(error) {
  status.textContent = 'Content could not be loaded. Please try again.';
 } finally {
  pending = false;
 }
});
