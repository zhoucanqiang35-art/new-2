import fs from 'node:fs'
import assert from 'node:assert/strict'
import {flow,topics} from './src/help.js'
import {cats} from './src/content.js'
import {variantLabels} from './public/variants.js'
const read=f=>JSON.parse(fs.readFileSync(f))
const rows=read('public/catalog.json'),terms=read('public/style-terms.json')
const phrases=[...flow.flatMap(x=>x.slice(0,4)),...topics.flat(3),...cats.map(x=>x[1]),'Shop by category','Language','Currency','Save item','Copy product link','Buy on HipoBuy','Search by image','Load more','Search all products','Sort albums','Paste image','Next','Previous','No results','Featured','Quick view','Under','products','items']
const languages=fs.readdirSync('public/locale')
assert.equal(languages.length,21)
for(const f of languages){
 const {ui,titles}=read('public/lang/'+f),d={...ui,...read('public/locale/'+f)}
 const missing=phrases.filter(k=>!d[k]?.trim())
 assert.deepEqual(missing,[],f+' '+missing)
 const v=variantLabels(f.split('.')[0],d,terms)
 assert.ok(v.text('Black')&&v.group('Style'))
 for(const x of rows)assert.ok(titles[x.id]?.trim(),x.id+' '+f)
}
const links=read('src/links.json')
for(const x of rows){
 assert.equal(links[x.id],x.link)
 assert.equal(x.price,Number((x.cny/7.26).toFixed(2)),x.id)
 const html=fs.readFileSync('dist/product/'+x.id+'/index.html','utf8')
 for(const token of ['https://hipobuy.com/product/weidian/'+x.id+'"','data-price="'+x.id+'"','data-usd="'+x.price+'"','data-cny="'+x.cny+'"','data-title="'+x.id+'"','https://hipobuy.com/register?inviteCode=C6D50RQOY','lang="en"'])assert.ok(html.includes(token),x.id+' '+token)
}
console.log({languages:languages.length+1,steps:flow.length,faq:topics.reduce((n,g)=>n+g[1].length,0),products:rows.length,currencies:Object.keys(read('public/meta.json').rates).length})
const ids=new Set(rows.map(x=>x.id))
assert.equal(ids.size,rows.length)
const required=['Check available options on HipoBuy.','Open Weidian listing','Previous photo','Next photo','Saved finds','Register on HipoBuy','Other purchasing platforms']
for(const file of languages){
 const localized=read('dist/lang/'+file),extra=read('dist/locale/'+file)
 const ui={...localized.ui,...extra}
 for(const key of required)assert.ok(ui[key]?.trim(),file+' '+key)
 for(const x of rows){
  const name=localized.titles[x.id]
  assert.ok(name?.trim()&&name!==x.name&&!name.includes('�'),file+' '+x.id)
 }
}
const meta=read('dist/meta.json')
for(const group of [meta.gallery,meta.priority]){
 assert.equal(new Set(group).size,group.length)
 for(const id of group)assert.ok(ids.has(id))
}
const seen=new Set()
for(const file of fs.readdirSync('dist/variants')){
 const options=read('dist/variants/'+file)
 for(const [id,groups] of Object.entries(options)){
  if(!ids.has(id))continue
  assert.equal(id.slice(-2)+'.json',file)
  for(const [label,values] of groups){
   assert.ok(label && values.length,id)
   for(const [v] of values)assert.equal(typeof v,'string')
  }
  if(groups.length)seen.add(id)
 }
}
console.log({titleChecks:rows.length*(languages.length+1),optionRecords:seen.size,checkOnPlatform:ids.size-seen.size})
