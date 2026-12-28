// Keep listing IDs out of model-number searches. A compound like Jordan 4
// must not match Jordan 5 just because a size, code or ID contains 4.
const key=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]/gu,'')
export function matcher(query,titles={},category=x=>x.cat){
 const q=query.trim()
 if(/^\d{7,15}$/.test(q))return x=>x.id===q
 const parts=q.split(/\s+/).map(key).filter(Boolean)
 const model=q.match(/\b(?:air\s*)?(?:jordan|aj)\s*[- ]?(\d+)\b/i)
 const matchModel=model&&new RegExp('(?:jordan|aj)\\s*[- ]?0*'+Number(model[1])+'(?![0-9])','i')
 const rest=model?q.replace(model[0],'').split(/\s+/).map(key).filter(Boolean):parts
 const terms=rest.map(w=>/^\d+$/.test(w)?new RegExp('(?:^|[^0-9])'+w+'(?![0-9])'):w)
 return x=>{
  const names=[x.name,titles[x.id]].filter(Boolean)
  if(matchModel&&!names.some(n=>matchModel.test(n)))return false
  const words=[...names,x.cat,category(x)].map(key)
  return terms.every(term=>words.some(w=>typeof term==='string'?w.includes(term):term.test(w)))
 }
}
