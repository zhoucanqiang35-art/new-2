import { resolve, sep } from 'node:path';
import sharp from 'sharp';
import { products } from '../catalog.js';
import variants from '../variants.json';
import mainCatalog from '../../public/main-catalog.json';
import remoteDigests from '../catalog-image-digests.json';

const imageSize = 12;
const publicPath = resolve('public') + sep;
const sources = new Map();
for (const product of products) {
  const photos = new Map();
  for (const src of [product.image, ...product.gallery]) if (src) photos.set(src, 'product');
  for (const group of variants[product.item] ?? []) {
    for (const option of group.options) {
      const src = option.thumb ?? option.img;
      if (src && !photos.has(src)) photos.set(src, 'variant');
    }
  }
  for (const src of product.qc) if (src) photos.set(src, 'qc');
  for (const [src, kind] of photos) {
    if (!sources.has(src)) sources.set(src, []);
    sources.get(src).push([product.id, kind]);
  }
}

async function sourcePixels(src) {
  // The published catalog stores its photos in public/. Explicit remote QC
  // URLs are indexed as well when a catalog record supplies them.
  let image;
  if (src.startsWith('/')) {
    const path = resolve(publicPath, src.slice(1));
    if (!path.startsWith(publicPath)) throw new Error('Image is outside public/');
    image = sharp(path);
  } else {
    const response = await fetch(src, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    image = sharp(Buffer.from(await response.arrayBuffer()));
  }
  return image.autoOrient().flatten({ background: '#fff' })
    .resize(imageSize, imageSize, { fit: 'fill' }).toColourspace('srgb').removeAlpha().raw()
    .toBuffer();
}

export async function GET() {
  for (const [id, , , , src] of mainCatalog) {
    if (!src || !remoteDigests[src]) continue;
    if (!sources.has(src)) sources.set(src, []);
    if (!sources.get(src).some(([owner]) => owner === id)) sources.get(src).push([id, 'product']);
  }
  const entries = [...sources];
  const index = [];
  for (let i = 0; i < entries.length; i += 16) {
    const batch = await Promise.all(entries.slice(i, i + 16).map(async ([src, matches]) => {
      try {
        const digest = remoteDigests[src] ?? (await sourcePixels(src)).toString('base64');
        return [src, digest, matches];
      } catch (error) {
        throw new Error('Could not index catalog image ' + src, { cause: error });
      }
    }));
    index.push(...batch);
  }
  return Response.json(index);
}
