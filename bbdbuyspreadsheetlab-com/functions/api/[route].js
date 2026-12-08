import worker from '../../server/index.js';

export function onRequest({ request, env, waitUntil }) {
  return worker.fetch(request, env, { waitUntil });
}
