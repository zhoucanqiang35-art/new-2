import {brands,normalize,catLabels} from './localize.js'
export const brandSlug=b=>b.toLowerCase().replaceAll(' ','-')
export const collections={sneakers:'Sneakers',footwear:'Other footwear',pants:'Pants',shorts:'Shorts',bags:'Bags'}
const bag=/\b(?:[a-z]*bags?|backpacks?|rucksacks?|totes?|satchels?|duffels?|duffles?|pouches|pouch|suitcases?|luggage|crossbody|knapsacks?)\b/i
const street=/\b(?:sandals?|slides?|slippers?|clogs?|crocs|mules?|boots?|loafers?|moccasins?|heels?|flats?|flip[ -]?flops?|birkenstock|dress shoes?|leather shoes?|oxfords?|derb(?:y|ies)|pumps?|uggs?)\b/i
export function matchGroup(p,key){
 const n=p[2],c=p[3]
 if(key==='bags')return bag.test(n)&&!/(?:baggy|airbag|sleeping bag)\b/i.test(n)&&!['shoes','pants-shorts'].includes(c)
 if(key==='sneakers'||key==='footwear')return c==='shoes'&&!n.startsWith('NEW LINK')&&street.test(n)===(key==='footwear')
 if(key==='shorts'||key==='pants'){
  if(c!=='pants-shorts'||/\b(?:boxers?|briefs?|underwear|panties|trunks?)\b/i.test(n))return false
  return /\bshorts\b/i.test(n)===(key==='shorts')
 }
 if(key==='accessories'&&matchGroup(p,'bags'))return false
 if(key==='jersey')return c===key&&/\b(?:jerseys?|kits?|shirts?|tops?|uniforms?)\b/i.test(n)
 return c===key
}
export const matchBrand=(p,b)=>new RegExp('(?:^|[^a-z0-9])'+normalize(b)+'(?:$|[^a-z0-9])').test(normalize(p[2]))
export function makeSearch(local,t){
 const cache=new WeakMap()
 return value=>{
  let s=normalize(local.splitBrands(value))
  const id=s.match(/\d{9,12}/)?.[0]
  if(id)return p=>p[1]===id
  const tokens=s.split(' ').filter(Boolean)
  return p=>{
   if(s===p[0])return true
   let h=cache.get(p)
   if(!h){
    const label=catLabels[p[3]]
    h=normalize([p[2],p[3],local.product(p),label,t(label),p[3]==='shoes'?'shoes 鞋':'',matchGroup(p,'sneakers')?'sneakers 运动鞋 '+t('Sneakers'):'',matchGroup(p,'bags')?'bag bags 包包 箱包 '+t('Bags'):'',matchGroup(p,'pants')?'pants 长裤 '+t('Pants'):''].join(' '))
    cache.set(p,h)
   }
   return tokens.every(w=>{
    if(/^\d+$/.test(w))return h.split(/\D+/).includes(w)
    if(['bag','bags','箱包','包包'].includes(w))return matchGroup(p,'bags')
    if(['sneakers','运动鞋'].includes(w))return matchGroup(p,'sneakers')
    if(['pants','长裤'].includes(w))return matchGroup(p,'pants')
    if(['shorts','短裤'].includes(w))return matchGroup(p,'shorts')
    if(w==='shoes')return p[3]==='shoes'
    return h.includes(w)
   })
  }
 }
}
