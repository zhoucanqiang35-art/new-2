import { lookupId, productPath } from './catalog.js';
import { loadCatalog } from './cards.js';

let archiveRequest;

function loadArchive() {
  archiveRequest ??= fetch('/data/qc-snapshot.json').then((response) => {
    if (!response.ok) throw new Error('QC archive unavailable');
    return response.json();
  }).catch(() => {
    archiveRequest = undefined;
    return {};
  });
  return archiveRequest;
}

async function offerProductPhotos(link, id, current) {
  if (!link.hasAttribute('href')) {
    const catalog = await loadCatalog().catch(() => []);
    if (!current() || !catalog.some((item) => item.id === id)) return;
    link.href = productPath(id) + '#seller-photos-title';
  }
  if (current()) link.hidden = false;
}

export async function renderQc(root, id, current = () => true) {
  const status = root.querySelector('[data-qc-status]');
  const gallery = root.querySelector('[data-qc-images]');
  const photoLink = root.querySelector('[data-qc-product-photos]');
  if (root.matches('[data-qc-tool]')) photoLink.removeAttribute('href');
  photoLink.hidden = true;
  gallery.replaceChildren();
  status.textContent = 'Checking Findspreadsheet for QC photos…';
  let liveReady = false;
  const archive = loadArchive().then((records) => {
    const archived = records[id];
    if (current() && !liveReady && archived) drawQc(status, gallery, { ...archived, archived: true });
    return archived;
  });
  try {
    const response = await fetch('/api/qc?id=' + encodeURIComponent(id), { signal: AbortSignal.timeout(8500) });
    if (!response.ok) throw new Error('Live QC unavailable');
    const data = await response.json();
    if (!current()) return;
    liveReady = true;
    drawQc(status, gallery, data);
    if (data.status !== 'ready') await offerProductPhotos(photoLink, id, current);
  } catch {
    const archived = await archive;
    if (!current()) return;
    if (archived) return;
    status.textContent = 'The live QC service is unavailable. Please try again shortly.';
    await offerProductPhotos(photoLink, id, current);
  }
}

function drawQc(status, gallery, data) {
  gallery.replaceChildren();
  if (data.status === 'none') {
    status.textContent = 'Findspreadsheet has no shared warehouse photos for this item.';
    return;
  }
  if (data.status === 'pending') {
    status.textContent = 'The warehouse photo check is pending. Try again shortly.';
    return;
  }
  status.textContent = data.images.length + (data.archived ? ' archived warehouse images from Findspreadsheet.' : ' warehouse photos and videos from Findspreadsheet.');
  for (const [index, item] of data.images.entries()) {
    const link = document.createElement('a');
    link.href = item.display;
    link.target = '_blank';
    link.rel = 'noopener';
    if (item.video) {
      link.textContent = 'Open warehouse video ' + (index + 1);
    } else {
      const image = new Image();
      image.src = item.display;
      image.alt = 'Warehouse QC photo ' + (index + 1);
      image.loading = 'lazy';
      link.append(image);
    }
    gallery.append(link);
  }
}

const tool = document.querySelector('[data-qc-tool]');
if (tool) {
  const form = tool.querySelector('form');
  const input = form.elements.id;
  const status = tool.querySelector('[data-qc-status]');
  let serial = 0;
  const run = (value) => {
    const request = ++serial;
    const id = lookupId(value);
    if (!id) {
      tool.querySelector('[data-qc-images]').replaceChildren();
      tool.querySelector('[data-qc-product-photos]').hidden = true;
      status.textContent = 'Enter a valid Weidian item ID or product link.';
      return;
    }
    renderQc(tool, id, () => serial === request);
  };
  const initial = new URLSearchParams(location.search).get('id');
  if (initial) {
    input.value = initial;
    run(initial);
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = lookupId(input.value);
    if (id) history.replaceState({}, '', '/qc/?id=' + id);
    run(input.value);
  });
}
