import type { APIRoute, GetStaticPaths } from 'astro';
import { productBucket, productBucketCount } from '../../lib/catalog.mjs';
import catalog from '../../../public/catalog.json';
import media from '../../../public/product-media.json';

export const getStaticPaths = (() => {
  const buckets = Array.from({length:productBucketCount}, () => new Map());
  for (const product of catalog.products) {
    buckets[productBucket(product.id)].set(product.id, product);
    buckets[productBucket(product.weidianId)].set(product.id, product);
  }
  return buckets.map((entries,index) => ({
    params: { bucket:String(index) },
    props: {
      products:[...entries.values()],
      media:{
        galleries:Object.fromEntries([...entries.keys()].filter(id=>media.galleries[id]).map(id=>[id,media.galleries[id]])),
        specs:Object.fromEntries([...entries.keys()].filter(id=>media.specs[id]).map(id=>[id,media.specs[id]])),
      },
    },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => Response.json(props);
