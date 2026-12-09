let snapshots;

async function savedQc(id) {
  snapshots ??= fetch('/data/qc.json', { signal: AbortSignal.timeout(5000) })
    .then((response) => {
      if (!response.ok) throw new Error('Saved QC checks unavailable');
      return response.json();
    }).catch(() => { snapshots = undefined; });
  const record = (await snapshots)?.[id];
  if (record?.items?.length) {
    return { status: 'ready', images: record.items.map(({ image }) => image), snapshot: true };
  }
  if (record?.status === 'none') return { status: 'none', images: [], snapshot: true };
}

export async function getQc(id, { signal, onSnapshot } = {}) {
  let completed = false;
  const saved = savedQc(id).then((record) => {
    if (record && !completed && !signal?.aborted) onSnapshot?.(record);
    return record;
  });
  let live;
  try {
    const timeout = AbortSignal.timeout(10000);
    const response = await fetch('/api/qc?' + new URLSearchParams({ id }), {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    if (response.ok) live = await response.json();
  } catch {}
  completed = true;
  if (signal?.aborted) throw signal.reason;
  if (live?.status === 'ready' || live?.status === 'none') return live;
  const snapshot = await saved;
  if (live?.status === 'pending') return snapshot?.status === 'ready' ? snapshot : live;
  if (snapshot) return snapshot;
  throw new Error('Warehouse QC is unavailable');
}

export function renderQcPhotos(container, photos) {
  const links = photos.map((src, index) => {
    const link = document.createElement('a');
    link.href = src;
    link.target = '_blank';
    link.rel = 'noopener';
    const image = new Image(230, 230);
    image.src = src;
    image.alt = 'Warehouse QC photo ' + (index + 1);
    image.loading = 'lazy';
    image.decoding = 'async';
    link.append(image);
    return link;
  });
  container.replaceChildren(...links);
}
