const referralKeys = new Set(['invitecode', 'invite_code', 'memberid', 'partnercode', 'ref', 'inviter']);

function removeReferralParams(params) {
  for (const key of [...params.keys()]) {
    if (referralKeys.has(key.toLowerCase())) params.delete(key);
  }
}

export function agentTargets(template, id) {
  const product = new URL(template.replaceAll('{id}', id));
  removeReferralParams(product.searchParams);

  // Sugargoo and EastMallBuy keep their product parameters in client-side routes.
  const hash = product.hash.slice(1);
  const separator = hash.indexOf('?');
  if (separator !== -1) {
    const route = hash.slice(0, separator);
    const params = new URLSearchParams(hash.slice(separator + 1));
    removeReferralParams(params);
    product.hash = route + (params.size ? '?' + params : '');
  }

  return { product: product.href, homepage: new URL('/', product).href };
}
