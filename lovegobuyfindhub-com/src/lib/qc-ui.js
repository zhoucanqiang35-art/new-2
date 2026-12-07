const panel = document.querySelector('[data-qc]');
const form = panel.querySelector('form');
const status = panel.querySelector('[data-qc-status]');
const results = panel.querySelector('[data-qc-results]');
const retry = panel.querySelector('[data-qc-retry]');
const source = panel.querySelector('[data-qc-source]');
let activeRequest;
let currentItem;
let snapshot;

function readSnapshot() {
  snapshot ??= fetch('/data/qc-preview.json').then((response) => {
    if (!response.ok) throw new Error('QC lookup failed');
    return response.json();
  }).catch((error) => {
    snapshot = undefined;
    throw error;
  });
  return snapshot;
}

function photoLink(photo, index) {
  const link = document.createElement('a');
  link.href = photo.display;
  link.target = '_blank';
  link.rel = 'noopener';
  if (photo.video) {
    link.textContent = 'Open warehouse video ' + (index + 1);
  } else {
    const image = document.createElement('img');
    image.src = photo.thumbnail;
    image.alt = 'Warehouse inspection photo ' + (index + 1);
    image.loading = 'eager';
    image.decoding = 'async';
    link.append(image);
  }
  return link;
}

async function lookup(id) {
  activeRequest?.abort();
  const controller = new AbortController();
  activeRequest = controller;
  currentItem = id;
  retry.hidden = true;
  if (source) {
    source.href = 'https://weidian.com/item.html?itemID=' + encodeURIComponent(id);
    source.hidden = false;
  }
  results.replaceChildren();
  status.textContent = 'Checking Findspreadsheet for warehouse QC…';
  try {
    const records = await readSnapshot();
    const data = Object.hasOwn(records, id) ? records[id] : { status: 'none', archived: true, images: [] };
    controller.signal.throwIfAborted();
    if (data.status === 'ready' && data.images.length) {
      results.replaceChildren(...data.images.map(photoLink));
      status.textContent = data.images.length + ' warehouse QC records from Findspreadsheet.'
        + (data.archived ? ' Showing archived photos.' : '');
    } else if (data.status === 'none') {
      status.textContent = data.archived
        ? 'Findspreadsheet has no warehouse QC photos for this item in the preview snapshot.'
        : 'Findspreadsheet has no warehouse QC photos for this item at the moment.';
    } else {
      status.textContent = 'Warehouse QC for this item is still being checked. Try again later.';
    }
  } catch {
    if (controller.signal.aborted) return;
    status.textContent = 'Could not load QC photos. Please try again or check the original Findspreadsheet listing.';
    retry.hidden = false;
  }
}

retry.addEventListener('click', () => void lookup(currentItem));
form?.addEventListener('submit', (event) => {
  event.preventDefault();
  void lookup(form.elements.namedItem('item').value.trim());
});
if (panel.dataset.item && !panel.hasAttribute('data-qc-archived')) void lookup(panel.dataset.item);
