// Source labels are listing descriptions, not verified fabric composition.
export function materialLabels(title=''){
 const terms=String(title).toLowerCase().replace(/[-_]/g,' ')
   .replace(/\b(?:cotton candy|cotton on|silk screen|canvas print|leather look|suede look|wool like|non leather|cotton feel|faux suede|imitation suede)\b/g,' ')
   .replace(/\b(?:faux|artificial|synthetic|vegan|imitation|pu|pvc|patent pu) leather\b/g,'fauxleather')
 return [...new Set((terms.match(/\b(?:cotton|polyester|leather|fauxleather|suede|canvas|wool|nylon|linen|silk|denim|fleece|mesh|rubber|cashmere|velvet|corduroy|acrylic|polyurethane|stainless steel|titanium|alloy|spandex)\b/g)||[]).map(t=>t==='fauxleather'?'Faux leather':t[0].toUpperCase()+t.slice(1)))]
}
export function specs(data,id){
 if(!data||String(data.weidian_id)!==String(id)||!Array.isArray(data.specifications?.attrs))return null
 const sizes=new Set(),materials=new Set()
 for(const a of data.specifications.attrs){
  const key=String(a?.attr_title||'').trim().toLowerCase()
  if(!Array.isArray(a?.attr_values))continue
  const isSize=/^(?:(?:[a-z]+ ){0,3}(?:sizes?|szie)|belt length|length|dimensions?|尺码|鞋码|尺寸|码数|长度|规格尺寸|大小|taille|talla)(?:$|[\s:：(/-])/i.test(key) || (key==='top' && a.attr_values.every(v=>/^(?:[xsml]+|[2-9]xl)$/i.test(v.attr_value)))
  const target=isSize?sizes:/^(?:fabric|material|materials|composition|面料|材质|材质成分|材料)[:：]?$/.test(key)?materials:null
  if(!target)continue
  for(const row of a.attr_values){
   const text=String(row?.attr_value??'').trim().split(/\s+Note:/i)[0].replace(/I agree to no returns or exchanges\.?/i,'· No returns or exchanges')
   if(text && text.length<130 && !/^(?:n\/?a|null|undefined|none|loading\.\.\.|-)$/i.test(text))target.add(text)
  }
 }
 return {sizes:[...sizes],materials:materials.size?[...materials]:materialLabels(data.title)}
}
