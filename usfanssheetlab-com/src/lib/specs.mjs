import { safeImage } from './source-images.mjs';
export function normalizeSpecs(payload, id) {
  if (String(payload?.weidian_id) !== String(id)) return null;
  const attrs = payload.specifications?.attrs;
  const groups = (Array.isArray(attrs) ? attrs : []).slice(0,8).map(attr => ({
    name: String(attr.attr_title ?? '').trim().slice(0,100),
    values: (Array.isArray(attr.attr_values) ? attr.attr_values : []).slice(0,160).map(value=>({
      label: String(value.attr_value ?? value.name ?? '').trim().slice(0,180),
      image: safeImage(value.img ?? value.image),
    })).filter(value=>value.label),
  })).filter(group=>group.name && group.values.length);
  const photos = (Array.isArray(payload.images)?payload.images:[]).map(safeImage).filter(Boolean);
  return {groups,photos:[...new Set(photos)].slice(0,24)};
}
