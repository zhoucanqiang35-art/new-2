export function productName(p,dict){
 const title=dict.titles?.[p.id]?.trim()
 if(!title)return p.name
 // Keep model identifiers intact and make model-only entries searchable by local category.
 return title.toLowerCase().replaceAll(' ','')===p.name.toLowerCase().replaceAll(' ','') && dict.cats[p.category] ? title+' · '+dict.cats[p.category] : title
}

// Translate known option vocabulary without changing seller codes or measurements.
export function optionLabel(raw,t){
 if(t('Language')==='Language')return raw
 return raw.replace(/\b(?:no\.?|number|the)\s*(\d+)(?:st|nd|rd|th)?\b/gi,'#$1')
 .replace(/\b(?:in |and )?(navy blue|navy|sky blue|dark gr[ae]y|short[- ]sleeved?|long[- ]sleeved?|shorts|black|white|gr[ae]y|red|blue|green|pink|yellow|orange|purple|brown|beige|one size|free size|size)\b/gi,(s,w)=>{
  const key=w.toLowerCase().replace('grey','gray').replace('navy blue','navy').replace('free size','one size').replace('-',' ').replace(/sleeved$/,'sleeve')
  return (s.toLowerCase().startsWith('and ')?'/ ':'')+t(key==='size'?'Size':key)
 })
}
