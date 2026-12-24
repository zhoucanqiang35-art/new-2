// Only expose product attributes and product images, never the seller response.
export function optionsFor(id,record){
 if(String(record.weidian_id)!==id)throw Error('Item mismatch')
 const photo=url=>typeof url==='string'&&/^https:\/\/(?:[\w-]+\.)*geilicdn\.com\//i.test(url)?url:''
 const images=(record.images||[]).map(photo).filter(Boolean).slice(0,60)
 const groups=(record.specifications?.attrs||[]).map(g=>({
  kind:/size|尺寸|尺码|码数/i.test(g.attr_title)?'Size':'Style',
  values:(g.attr_values||[]).map(v=>[String(v.attr_value??'').trim().slice(0,160),photo(v.img)]).filter(([s,p])=>s||p).slice(0,180)
 })).filter(g=>g.values.length)
 const grams=Number(record.weight_g??record.weight_grams)
 return {id,images,groups,...(Number.isFinite(grams)&&grams>0&&grams<100000?{grams}:{})}
}
