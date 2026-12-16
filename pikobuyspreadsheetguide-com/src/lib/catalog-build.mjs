import source from '../data/catalog.json';
import {itemKey} from './site.mjs';

const thumbnails = new Map(Object.keys(import.meta.glob('../../public/assets/catalog/*.webp')).map(path=>[
  path.match(/-(\d+)\.webp$/)?.[1], path.replace('../../public',''),
]));

export const sourceItems = source.items;
export const catalogOrigin = source.source;
export const catalogPages = source.pages;
export const hasItemCode = item => /^\d{6,16}$/.test(item.id);
const numberedItems=sourceItems.filter(hasItemCode);
const routeCounts=new Map();
for(const item of numberedItems) routeCounts.set(itemKey(item),(routeCounts.get(itemKey(item)) ?? 0)+1);
export const catalogItems = numberedItems.map(item=>{
  const key = itemKey(item);
  const needsSource = routeCounts.get(key)>1;
  return {
    ...item,
    thumb: needsSource ? undefined : thumbnails.get(key),
    routeHint: needsSource || undefined,
  };
});
