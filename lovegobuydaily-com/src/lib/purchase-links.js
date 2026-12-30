import shops from '../../verified-shops.json' with {type:'json'}
const owned=new Set(['1696846451','1789121139','1823310451'])
const referralKeys = new Set(['invitecode', 'invite_code', 'memberid', 'partnercode', 'ref', 'inviter']);

function removeReferralParams(params) {
  for (const key of [...params.keys()]) {
    if (referralKeys.has(key.toLowerCase())) params.delete(key);
  }
}

export function agentTargets(template, id) {
  if(!/^\d{8,15}$/.test(id)||!owned.has(shops[id]))throw Error('Not a verified store item')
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

  const text=decodeURIComponent(product.href)
  const ids=text.match(/\d{8,}/g)
  if(product.protocol!=='https:'||!ids?.length||ids.some(value=>value!==id))throw Error('Wrong Weidian target: '+id)
  return { product: product.href };
}
