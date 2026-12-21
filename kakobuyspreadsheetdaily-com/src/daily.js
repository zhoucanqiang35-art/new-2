import check from './check.json' with {type:'json'}
export const labels={daily:'Daily picks',week:check.weekly.length?'Trending this week':'Trending',fresh:'New arrivals',budget:'Under $30',year:'KakoBuy Spreadsheet 2026'}
export function collections(items,local,qc,date=Date.now()){
 const day=Math.floor((date+28800000)/86400000)
 const all=items.map((_,i)=>i),pool=all.filter(i=>local.images[items[i].path])
 const rotate=(a,n)=>Array.from({length:Math.min(a.length,n)},(_,j)=>a[(day*n+j)%a.length])
 const seen=new Set(),daily=[]
 for(const [cat,n] of [['shoes',3],['hoodies-sweaters',2],['jackets',2],['pants-shorts',1],['t-shirts',1],['',3]]){
  const options=pool.filter(i=>cat?items[i].category===cat:!['shoes','hoodies-sweaters','jackets','pants-shorts','t-shirts'].includes(items[i].category))
  for(const i of rotate(options,n))if(!seen.has(items[i].id)){daily.push(i);seen.add(items[i].id)}
 }
 const fresh=all.slice().sort((a,b)=>items[b].date-items[a].date||b-a)
 for(const i of fresh)if(daily.length<12&&!seen.has(items[i].id)){daily.push(i);seen.add(items[i].id)}
 const week=check.weekly.length?check.weekly:all.slice().sort((a,b)=>items[b].views-items[a].views).slice(0,120)
 const budget=fresh.filter(i=>items[i].price<217.8)
 const year=fresh.filter(i=>new Date(items[i].date*1000+28800000).getUTCFullYear()===2026)
 const photos=Object.values(qc).reduce((n,a)=>n+a.length,0)
 const warehouse=rotate(all.filter(i=>qc[items[i].id]?.length),6)
 return {daily,week,budget,fresh:fresh.slice(0,120),year,photos,warehouse,count:items.length,checked:check.checked}
}
export function drop(i,x){
 const pair=check.drops[i]
 return Array.isArray(pair)&&pair[0]>pair[1]&&x.price===pair[1]
}
