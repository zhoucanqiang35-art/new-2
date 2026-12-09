import records from '../../public/data/catalog.json' with { type: 'json' };
import { featuredIds } from './catalog.js';

export const catalog = records;
const byId = new Map(records.map((product) => [product.id, product]));
export const featured = featuredIds.map((id) => byId.get(id)).filter(Boolean);
