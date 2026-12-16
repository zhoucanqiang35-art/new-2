import {updateCopyAttribute} from './preferences.mjs';

const savedKey = 'pikoguide-saved';

function read(key) {
  try {
    const value=JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.filter(id=>typeof id==='string') : [];
  } catch { return []; }
}
function write(key,ids) {
  try {localStorage.setItem(key,JSON.stringify(ids));return true;}
  catch {return false;}
}

export const savedItems = () => read(savedKey);

export function syncSaveButton(button,saved=savedItems()) {
  const {saveItem,legacySaveItem}=button.dataset;
  const on=saved.includes(saveItem) || saved.includes(legacySaveItem);
  button.setAttribute('aria-pressed',String(on));
  updateCopyAttribute(button,'aria-label',on?'Remove saved product':'Save product');
  button.textContent=on?'♥':'♡';
}

export function initializeShortlist() {
  const saved=savedItems();
  for(const button of document.querySelectorAll('[data-save-item]')) syncSaveButton(button,saved);
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-save-item]');
    if(!button) return;
    const {saveItem,legacySaveItem}=button.dataset;
    const current=savedItems();
    const retained=current.filter(key=>key!==saveItem && key!==legacySaveItem);
    const next=retained.length===current.length ? [saveItem,...retained] : retained;
    if(!write(savedKey,next)) return;
    for(const item of document.querySelectorAll('[data-save-item]')) syncSaveButton(item,next);
    document.dispatchEvent(new Event('shortlist-change'));
  });
}
