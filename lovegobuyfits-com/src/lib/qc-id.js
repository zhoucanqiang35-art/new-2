// Only look up a Weidian item. Never send a pasted link to another service.
export function qcId(value) {
  const text = value.trim();
  const valid = id => /^\d{8,15}$/.test(id ?? '') ? id : '';
  if (valid(text)) return text;
  try {
    const url = new URL(text.includes('://') ? text : 'https://' + text);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    const host = url.hostname.replace(/^(www|m)\./, '');
    if (host === 'weidian.com') return valid(url.searchParams.get('itemID') ?? url.searchParams.get('itemId'));
    if (host === 'lovegobuy.com' && /^\/product\/?$/.test(url.pathname)
        && url.searchParams.get('shop_type')?.toLowerCase() === 'weidian') return valid(url.searchParams.get('id'));
  } catch { /* Inline validation handles incomplete links. */ }
  return '';
}
