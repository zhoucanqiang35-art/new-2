// Optional pre-build refresh. Never change a record based on title or position.
import fs from 'node:fs'
const file='public/data/catalog.json'
const items=JSON.parse(fs.readFileSync(file))
const byKey=new Map(items.map(x=>[x.id+':'+x.weidianId,x]))
const seen=new Set()
let pending=1,changed=0,failed=false
const base='https://findspreadsheet.com/AllProducts/'
const get=async i=>{
 if(process.argv.includes('--fixtures'))return fs.readFileSync(process.env.CATALOG_DIR+'/cat'+i,'utf8')
 const r=await fetch(i===1?base:base+'list_42_'+i+'/',{signal:AbortSignal.timeout(18000)})
 if(!r.ok)throw Error('Page '+i+': HTTP '+r.status)
 return await r.text()
}
function scan(html){
 for(const [tag] of html.matchAll(/<button\b[^>]*data-cart-weidian="\d+"[^>]*>/g)){
  const d=Object.fromEntries(Array.from(tag.matchAll(/data-cart-([a-z]+)="([^"]+)"/g),m=>[m[1],m[2]]))
  const key=d.id+':'+d.weidian,x=byKey.get(key)
  if(!x||!Number.isFinite(+d.price)||+d.price<=0)continue
  if(seen.has(key)&&+d.price!==+x.price)throw Error('Conflicting price '+key)
  seen.add(key)
  if(+d.price!==+x.price){x.price=d.price;changed++}
 }
}
const first=await get(pending++)
scan(first)
let last=149
async function worker(){
 while(!failed&&pending<=last){
  const page=pending++
  try{
   const html=await get(page)
   scan(html)
   if(page===last&&html.includes('/AllProducts/list_42_'+(page+1)+'/')&&last<200)last++
  }catch(err){failed=true;throw err}
 }
}
await Promise.all([worker(),worker(),worker()])
if(seen.size!==items.length)throw Error('Partial coverage. Kept prior catalog. Matched '+seen.size+'/'+items.length)
if(changed){fs.writeFileSync(file+'.next',JSON.stringify(items));fs.renameSync(file+'.next',file)}
console.log({matched:seen.size,changed})
