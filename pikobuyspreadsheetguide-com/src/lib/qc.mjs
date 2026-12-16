import {updateCopy,updateCopyAttribute} from './preferences.mjs';
import {element} from './catalog-client.mjs';
let request;

export async function renderQc(id,container,status) {
  const current = String(Number(container.dataset.request ?? 0)+1);
  container.dataset.request = current;
  container.replaceChildren();
  if (!id) {
    updateCopy(status,'A Weidian item ID is required to look up QC.');
    return;
  }
  updateCopy(status,'Checking the FindSpreadsheet QC snapshot…');
  request ??= fetch('/data/qc-snapshot.json').then(response=>{
    if (!response.ok) throw new Error('QC unavailable');
    return response.json();
  }).catch(error=>{request=undefined;throw error;});
  try {
    const snapshot = await request;
    if(container.dataset.request !== current) return;
    const photos = snapshot[id]?.photos ?? [];
    updateCopy(status,photos.length
      ? photos.length+' warehouse QC photos from FindSpreadsheet.'
      : 'No warehouse QC photos for this item in the preview snapshot. Check the original listing for updates.');
    for (const [i,record] of photos.entries()) {
      const link = element('a');
      link.href = record.url;
      link.target = '_blank';
      link.rel = 'noopener';
      const image = element('img');
      image.src = record.url;
      updateCopyAttribute(image,'alt','Warehouse QC photo '+(i+1));
      image.loading = 'lazy';
      link.append(image);
      container.append(link);
    }
  } catch {
    if(container.dataset.request === current) updateCopy(status,'QC photos could not load. Reload the page to try again.');
  }
}
