import { existsSync, readFileSync } from 'node:fs';
import type { Product } from './catalog';
import type { SellerRecord } from './seller-options';

interface QcPhoto { url: string; agent: string }
interface QcRecord { images?: QcPhoto[] }

const files = new Map<string, unknown>();
function readRecord<T>(path: string): Record<string, T> {
  if (!files.has(path)) {
    files.set(path, existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {});
  }
  return files.get(path) as Record<string, T>;
}

export function productPageData(product?: Product) {
  const id = product?.weidianId;
  if (!id) return { pictures: [], qcPhotos: [], groups: [] };

  const prefix = id.slice(0, 4);
  const gallery = readRecord<string[]>(`public/data/gallery-${prefix}.json`)[id] ?? [];
  const seller = readRecord<SellerRecord>(`public/seller-options/items/${id}.json`)[id]
    ?? readRecord<SellerRecord>(`public/seller-options/${prefix}.json`)[id];
  const featured = readRecord<QcRecord>('public/data/qc-featured.json')[id];
  const qcPhotos = (featured ?? readRecord<QcRecord>('public/data/qc.json')[id])?.images ?? [];
  const pictures = [...new Set([product.image, ...(seller?.images ?? []), ...gallery, ...qcPhotos.map(photo => photo.url)].filter(Boolean))];
  const groups = [...(seller?.groups ?? [])]
    .sort((a, b) => Number(b.values.some(v => v.image)) - Number(a.values.some(v => v.image)));
  return { pictures, qcPhotos, groups };
}
