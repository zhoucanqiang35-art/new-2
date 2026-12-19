export function bottoms(group,items){
 const Pants=[],Shorts=[]
 for(const n of group.ids){
  const x=items[n], text=(x.name+' '+x.path.split('/').pop()).toLowerCase().replace(/[-_]/g,' ')
  if(/\b(boxers?|briefs?|underwear|panties|trunks?|socks?|shirts?|sets?|suits?|jersey|hoodies?|tops?|short sleeve|jacket|polo shirt|bra|sweatshirt|skirt|dress|tee|outfit|tracksuit|bikini|bag|underpants)\b/.test(text))continue
  if(/\b(shorts|bermudas?)\b/.test(text))Shorts.push(n)
  else if(/\b(jeans?|pants?|trousers?|joggers?|sweatpants?|trackpants?|leggings?|slacks|chinos)\b/.test(text))Pants.push(n)
 }
 const hero=Pants.findIndex(n=>items[n].id==='7869199783')
 if(hero>0)Pants.unshift(...Pants.splice(hero,1))
 const ids=[],total=Pants.length+Shorts.length
 let i=0,j=0
 while(ids.length<total){
  const takeLong=i<Math.ceil((ids.length+1)*Pants.length/total)
  ids.push(takeLong?Pants[i++]:Shorts[j++])
 }
 const allowed=new Set(ids)
 const brands=Object.entries(group.facets).map(([k,v])=>[k,v.filter(n=>allowed.has(n))]).filter(([,v])=>v.length)
 return {...group,ids,facets:{Pants,Shorts,...Object.fromEntries(brands)}}
}
