const itemId = /^\d{8,15}$/;

export function weidianItemId(value) {
  const input = value.trim();
  if (itemId.test(input)) return input;
  try {
    let url = new URL(input);
    if (url.hostname === 'www.itaobuy.com' || url.hostname === 'itaobuy.com') {
      url = new URL(url.searchParams.get('url') ?? '');
    }
    if (!['https:', 'http:'].includes(url.protocol) || !['weidian.com', 'www.weidian.com', 'm.weidian.com'].includes(url.hostname)) return null;
    const id = url.searchParams.get('itemID') ?? '';
    return itemId.test(id) ? id : null;
  } catch {
    return null;
  }
}
