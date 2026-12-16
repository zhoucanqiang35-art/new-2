import {catalogItems,catalogOrigin,catalogPages} from '../lib/catalog-build.mjs';
import {imageIndexKey} from '../lib/image-index-build.mjs';

export function GET() {
  return Response.json({source:catalogOrigin,pages:catalogPages,items:catalogItems,imageIndexKey});
}
