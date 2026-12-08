import worker from '../../server/index.js';

export function onRequest(context) {
  return worker.fetch(context.request, context.env, {
    waitUntil: (promise) => context.waitUntil(promise),
  });
}
