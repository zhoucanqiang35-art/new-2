import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createService} from './price.mjs'
const root=process.argv[2], data=JSON.parse(fs.readFileSync('public/data/catalog.json')), paths=Object.fromEntries(data.map(x=>[x.id,[x.path,x.path.match(/-(\d+)-*\.html$/)[1]]]))
let time=10000,override='',amount=468
const sample=fs.readFileSync(root+'/sample','utf8'),js=fs.readFileSync(root+'/detail-js','utf8')
const service=createService(paths,async url=>{
 if(url.includes('script.js'))return new Response(js)
 return new Response(override||sample.replace('class="product-price">468','class="product-price">'+amount).replace('data-cart-price="468"','data-cart-price="'+amount+'"'))
},()=>time)
const id='7871788122',call=async (w=id)=>await service(new Request('https://local/api/prices?ids='+w)),get=async()=> (await (await call()).json()).prices[id]
assert.equal((await get()).usd,64.46)
amount=726;time+=5000;assert.equal((await get()).usd,100)
override=sample.replaceAll(id,'7871788121');time+=5000;assert.equal(await get(),undefined)
assert.equal((await call('bad')).status,400)
let n=0
for(const name of fs.readdirSync(root).filter(f=>/^detail\d+$/.test(f))){
 override=fs.readFileSync(root+'/'+name,'utf8');const w=name.slice(6);const j=await (await call(w)).json()
 assert.equal(j.prices[w].cny,Number(override.match(/class="product-price">([\d.]+)/)[1]));n++
}
console.log(n+1,'actual source tests, price change, mismatch and invalid id passed')
