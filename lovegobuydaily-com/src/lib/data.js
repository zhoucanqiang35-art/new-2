import items from '../../public/data/catalog.json' with { type: 'json' };
import { latest, sampleId } from './shared.js';

export * from './shared.js';
import verified from '../../verified-shops.json' with { type: 'json' };
const stores=new Set(['1696846451','1789121139','1823310451'])
if(items.some(item=>!stores.has(verified[item.id]))) throw Error('Unverified Weidian listing in catalog')
export const catalog = items;
export const latestItems = [...catalog].sort(latest);
export const sample = catalog.find((item) => item.id === sampleId);
