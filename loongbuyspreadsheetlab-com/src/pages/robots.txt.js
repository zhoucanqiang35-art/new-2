import { isPublicBuild } from '../lib/deployment.js';

export function GET() {
  return new Response('User-agent: *\n' + (isPublicBuild ? 'Allow: /\n' : 'Disallow: /\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}
