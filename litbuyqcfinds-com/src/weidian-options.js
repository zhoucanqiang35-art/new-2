const sizeLabel = /\b(?:size|sizes|talla|taille)\b|尺寸|尺码|規格尺寸/iu;

function imageUrl(value) {
  if (!value || typeof value !== 'string') return '';
  try {
    const url = new URL(value, 'https://findspreadsheet.com');
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

export function parseWeidianOptions(data, id) {
  if (String(data?.weidian_id) !== id || !Array.isArray(data.specifications?.attrs)) return null;

  const styles = [];
  const sizes = new Set();
  for (const attribute of data.specifications.attrs) {
    if (!Array.isArray(attribute?.attr_values)) continue;
    for (const choice of attribute.attr_values) {
      const name = String(choice?.attr_value ?? '').trim();
      if (!name) continue;

      const image = imageUrl(choice.img);
      if (!image && sizeLabel.test(attribute.attr_title || '')) sizes.add(name);
      else styles.push({ name, image });
    }
  }
  return { styles, sizes: [...sizes] };
}

export async function getWeidianOptions(id) {
  const endpoint = new URL('https://findspreadsheet.com/api/Goods/getSkuData');
  endpoint.searchParams.set('weidian_id', id);
  const response = await fetch(endpoint, {
    credentials: 'omit',
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) return null;
  return parseWeidianOptions(await response.json(), id);
}
