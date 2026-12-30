import fs from 'node:fs'
import {qcId} from './src/lib/qc-id.js'
import assert from 'node:assert/strict'
const dir='dist/client/'
const read=p=>fs.readFileSync(p,'utf8')
const json=p=>JSON.parse(read(p))
const owners=json('verified-shops.json'), agents=json('src/data/purchase-agents.json')
const ids=new Set(json(dir+'data/catalog.json').map(p=>p.id))
const parts=fs.readdirSync(dir).filter(p=>/^part\d+\.js$/.test(p)&&read(dir+p).includes('data-platform='))
assert.equal(parts.length,1)
const menu=JSON.parse(read(dir+parts[0]).split('insertAdjacentHTML("beforebegin",')[1].split('.replaceAll("__WEIDIAN__"')[0]).replaceAll('&amp;','&')
const links=[...menu.matchAll(/<a href="([^"]+)" data-platform="([^"]+)"/g)]
assert.equal(links.length,19)
assert(menu.includes('data-catalog-copy>__WEIDIAN__</bdi>'))
assert(menu.includes('data-catalog-copy>https://weidian.com/item.html?itemID=__WEIDIAN__</span>'))
assert.equal(new Set(links.map(m=>m[2])).size,19)
assert(menu.includes('https://weidian.com/item.html?itemID=__WEIDIAN__'))
for(const id of ids){
 assert(['1823310451','1696846451','1789121139'].includes(owners[id]),id)
 const page=read(dir+'products/'+id+'/index.html').replaceAll('&amp;','&')
 assert(page.includes('src="/'+parts[0]+'" data-p="'+id+'"'),id)
 assert.equal(page.split('https://www.lovegobuy.com/product?id='+id+'&shop_type=weidian').length,3,id)
 for(const [,template,key] of links){
  assert.notEqual(key,'lovegobuy')
  const url=template.replaceAll('__WEIDIAN__',id)
  assert.equal(new URL(url).origin,new URL(agents.find(a=>a.key===key).href).origin)
  assert.equal(qcId(url),id,'Wrong source or item ID: '+url)
  const decoded=decodeURIComponent(url)
  assert(/^https:/.test(url)&&(/weidian|micro/i.test(decoded)||key==='usfans'&&decoded.endsWith('/product/3/'+id)||key==='zentbuy'&&decoded.endsWith('/product/2/'+id)),url)
  const nums=decoded.match(/\d{8,}/g)
  assert(nums?.length&&nums.every(n=>n===id),url)
 }
}
let count=0
for(const [id,q] of Object.entries(json(dir+'data/qc-preview.json'))){
 assert(ids.has(id),id)
 for(const img of q.images){assert(fs.existsSync(dir+img.display));count++}
}
console.log(ids.size,'items',ids.size*20,'destinations',count,'QC images')
// Exclude archived QC for hidden listings from the preview bundle only.
for(const name of fs.readdirSync(dir+'album')){
 const item=name.match(/^(\d+)-[a-f0-9]+\.webp$/)?.[1]
 if(item&&!ids.has(item)) fs.unlinkSync(dir+'album/'+name)
}
const refs=json(dir+'data/inspection-refs.json')
const records=json(dir+'data/qc-preview.json')
const catalog=json(dir+'data/catalog.json')
for(const p of catalog){
 const src=p.image.startsWith('/')?p.image:p.fallback
 assert(src && fs.existsSync(dir+src),p.id+' missing local option')
 assert.equal(p.qcCount,records[p.id]?.images.length||0)
 assert.equal(Boolean(p.hasReference),Boolean(refs[p.id]?.length))
 for(const url of refs[p.id]||[])assert(fs.existsSync(dir+url),url)
 for(const pic of records[p.id]?.images||[])assert(fs.existsSync(dir+pic.thumbnail),pic.thumbnail)
}
console.log('Verified all local card alternatives, thumbnails and references')
