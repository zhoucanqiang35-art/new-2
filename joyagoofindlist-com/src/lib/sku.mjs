export function readSkuOptions(payload) {
  const attrs = payload?.specifications?.attrs;
  if (!Array.isArray(attrs)) return null;
  return {
    photos: Array.isArray(payload.images) ? payload.images : [],
    groups: attrs.flatMap(group => {
      const name = String(group?.attr_title ?? '').trim();
      if (!name || !Array.isArray(group.attr_values)) return [];
      const values = group.attr_values.flatMap(value => {
        const label = String(value?.attr_value ?? value?.name ?? '').trim();
        return label ? [{ label, image: typeof value.img === 'string' ? value.img : null }] : [];
      });
      return values.length ? [{name, values}] : [];
    }),
  };
}
