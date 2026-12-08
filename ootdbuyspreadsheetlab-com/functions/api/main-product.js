import { mainProduct } from '../../server/index.js';

export async function onRequest({ request }) {
  if (request.method !== 'GET') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET' } });
  }
  return mainProduct(request);
}
