import {qcVisual} from '../../lib/image-index-build.mjs';

export function GET() {
  return Response.json(qcVisual);
}
