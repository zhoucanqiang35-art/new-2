// Refresh only from AllProducts. Optional offline folder contains 1..N and rate.js.
import fs from 'node:fs'
import {listPath,readPage,readRate} from './price.mjs'
const fixture=process.argv[2],file='public/data/catalog.json'
const items=JSON.parse(fs.readFileSync(file)),index=new Map(items.map(p=>[p.id,p]))
const pages={},prices={},scripts=new Set()
async function get(file,path){
 if(fixture)return fs.readFileSync(fixture+'/'+file,'utf8')
 const r=await fetch('https://findspreadsheet.com'+path,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)})
 if(!r.ok)throw Error('AllProducts '+r.status)
 return r.text()
}
let page=1
for(;page<=300;page++){
 const html=await get(page,listPath(page))
 const data=readPage(html)
 scripts.add(data.script)
 for(const {id,path,cny,number} of data.rows.values()){
  if(index.get(id)?.path!==path)continue
  if(prices[id]&&prices[id]!==cny)throw Error('Conflicting listing '+id)
  prices[id]=cny;pages[id]=[page,number]
 }
 if(!html.includes(listPath(page+1)))break
}
if(scripts.size!==1||Object.keys(prices).length!==items.length)throw Error('Incomplete snapshot '+Object.keys(prices).length)
const rate=readRate(await get('rate.js',[...scripts][0]))
const historyFile='public/data/prices.json'
const records=JSON.parse(fs.readFileSync(historyFile))
let changed=0
for(const p of items){
 if(p.price!==prices[p.id])changed++
 p.price=prices[p.id]
 const at=fixture?Math.floor(fs.statSync(fixture+'/'+pages[p.id][0]).mtimeMs):Date.now()
 const a=records[p.id]??=[]
 if(!a.some(x=>x.at===at))a.push({at,cny:p.price,usd:Number((p.price/rate).toFixed(2))})
 a.sort((a,b)=>a.at-b.at)
 records[p.id]=a.filter((x,i)=>!i||x.cny!==a[i-1].cny||Math.floor(x.at/86400000)!==Math.floor(a[i-1].at/86400000)).slice(-60)
}
console.log({page,changed,rate,items:items.length})
for(const [name,data] of [[historyFile,records],[file,items],['server/pages.json',pages],['src/data/store-rate.json',rate]]){
 fs.writeFileSync(name+'.next',JSON.stringify(data));fs.renameSync(name+'.next',name)
}
