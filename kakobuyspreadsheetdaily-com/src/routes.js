export const roots={home:'/',daily:'/daily-finds/',fresh:'/new-arrivals/',budget:'/budget-finds/',week:'/trending/',year:'/kakobuy-spreadsheet-2026/',all:'/products/',guide:'/how-to-buy/',image:'/image-search/',qc:'/qc-photos/',faq:'/faq/',saved:'/saved/',recent:'/history/'}
export const categories={'':'All products',shoes:'Shoes','hoodies-sweaters':'Hoodies','t-shirts':'T-shirts',jackets:'Jackets','pants-shorts':'Pants & shorts',headwear:'Headwear',accessories:'Accessories',electronics:'Electronics',jersey:'Jerseys',ShortSets:'Short sets','other-stuff':'Other finds'}
export function routes(items){
 const paths=new Map(Object.entries(roots)),byId=new Map()
 for(const k of Object.keys(categories))if(k)paths.set('cat='+k,'/category/'+k.toLowerCase()+'/')
 items.forEach((x,i)=>{
 const first=!byId.has(x.id)
 if(first)byId.set(x.id,i)
 paths.set('item='+i,'/product/'+x.id+(first?'':'-'+x.path.match(/(\d+)\.html$/)[1])+'/')
 })
 const keys=new Map([...paths].map(([k,v])=>[v,k]))
 function path(key){
 let [k,v='',s]=key.split('=')
 if(k==='product'){
 const i=s?items.findIndex(x=>x.id===v&&encodeURIComponent(x.path)===s):byId.get(v)
 return paths.get('item='+i)||roots.all
 }
 let p=k==='q'?'/products/?q='+v:paths.get(k+(v?'='+v:''))||roots.home
 return p+(s&&/^\d$/.test(s)?(p.includes('?')?'&':'?')+'sort='+s:'')
 }
 function route(url){
 if(url.hash)return url.hash.slice(1)
 const p=url.pathname.replace(/\/?$/,'/'),s=url.searchParams.get('sort')
 let k=url.searchParams.has('q')?'q='+encodeURIComponent(url.searchParams.get('q')):keys.get(p)||'home'
 return k+(s?(k.includes('=')?'=':'==')+s:'')
 }
 return {path,route,paths}
}
