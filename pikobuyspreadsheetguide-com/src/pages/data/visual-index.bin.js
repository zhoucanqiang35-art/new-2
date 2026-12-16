import {visualRows} from '../../lib/image-index-build.mjs';

export function GET() {
  return new Response(visualRows,{headers:{'Content-Type':'application/octet-stream'}});
}
