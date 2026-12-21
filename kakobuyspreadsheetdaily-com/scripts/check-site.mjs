import {routes} from '../src/routes.js'
import {topics,lessons} from '../src/help.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=p=>JSON.parse(fs.readFileSync(p)),items=read('dist/catalog-data.json').items
const {path,paths,route}=routes(items),keys=[...lessons.flatMap(a=>a.slice(3,5)),...topics.flatMap(([en,cn,...r])=>[en,...r.flatMap(a=>a.slice(0,2))])]
let count=0
for(const [lang] of read('src/lang.json').slice(1)){
 const d=read('dist/data/daily/'+lang+'.json'),titles=read('dist/data/catalog-i18n/'+lang+'.json').titles
 if(lang!=='zh-Hans')for(const k of keys){assert(d[k]&&d[k]!==k,lang+' '+k);count++}
 assert(items.every(x=>titles[x.path]))
}
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8')
for(const [key,slug] of paths){
 assert.equal(route(new URL(slug,'https://example.com')),key)
 assert.equal(path(key),slug)
 const html=fs.readFileSync('dist'+slug+'index.html','utf8')
 const meta=JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1])
 const live=process.env.DAILY_PRODUCTION==='1'
 assert.equal(html.includes('G-W8ZF2HLKBT'),live)
 assert.equal(html.includes('noindex,nofollow'),!live||['saved','recent'].includes(key))
 assert.equal(html.match(/<h1[ >]/g)?.length,1,key)
 if(!['saved','recent'].includes(key))assert(sitemap.includes('<loc>'+meta.url+'</loc>'))
 if(!key.startsWith('item='))continue
 const x=items[key.split('=')[1]]
 assert.equal(meta.sku,x.id)
 assert.equal(meta.offers.price,(x.price/7.26).toFixed(2))
 assert(html.includes('itemID%3D'+x.id))
}
console.log('Translated help keys',count,'pages',paths.size,'product records',items.length,'QC photos',Object.values(read('dist/data/warehouse.json')).flat().length)
const agents=read('src/agents.json')
for(const [name,template,logo] of agents){
 assert(fs.existsSync('dist'+logo),name)
 assert(template.includes('IDHERE'))
 for(const {id} of items){
 const url=new URL(template.replaceAll('IDHERE',id))
 assert(url.protocol==='https:'&&decodeURIComponent(url.href).includes(id)&&!url.href.includes('IDHERE'))
 }
}
for(const [lang] of read('src/lang.json').slice(1)){
 const d=read('dist/data/daily/'+lang+'.json')
 for(const k of ['Copy Weidian link','Choose, drop or paste an image','Try an example','Clear results','No verified QC photos yet','Copy product link','Copied','Find a listing by its number','Product photos'])assert(d[k]&&d[k]!==k,lang+k)
}
console.log('External URL checks',agents.length*items.length)
const html12=fs.readFileSync('dist/index.html','utf8')
assert.equal(html12.match(/class="cat12"/g)?.length,12)
assert.equal(html12.match(/class="milestone"/g)?.length,4)
assert.equal(html12.match(/class="guidePiece"/g)?.length,3)
assert.equal(html12.match(/<details>/g)?.length,6)
for(const [lang] of read('src/lang.json').slice(2)){
 const d=read('dist/data/daily/'+lang+'.json')
 for (const [en] of read('src/intro.json'))assert(d[en]&&!d[en].includes('7135'),lang+en)
}
console.log('Home: 3 illustrated steps, 4 milestones, 12 category links, 6 FAQ, 22 locales')
const localeChecks=read('src/lang.json').slice(1)
for(const [lang] of localeChecks){
 const pack=read('dist/data/catalog-i18n/'+lang+'.json')
 assert(items.every(x=>pack.titles[x.path]?.trim()),lang+' titles')
 assert(Object.keys(pack.variants).length>=4700,lang+' options')
 for(const label of ['Black','Blue','Grey','Orange','Green'])assert(pack.variants[label]?.trim(),lang+label)
 for(const [original,translated] of Object.entries(pack.variants)){
  assert(typeof translated==='string'&&translated.trim(),lang+' '+original)
  assert(!/[<>]/.test(translated)&&!/[<>]/.test(original)||translated===original,lang+' '+original)
 }
}
console.log('Catalog translations verified',localeChecks.length*items.length)
const {collections}=await import('../src/daily.js')
const local=read('src/local.json'),qc=read('public/data/warehouse.json')
const first=collections(items,local,qc),next=collections(items,local,qc,Date.now()+86400000)
assert.equal(new Set(first.daily.map(i=>items[i].id)).size,12)
assert.equal(first.warehouse.length,6)
assert.notDeepEqual(first.daily,next.daily)
assert(first.budget.every(i=>items[i].price/7.26<30))
const countLinks=page=>fs.readFileSync('dist/'+page+'index.html','utf8').match(/href="\/product\//g)?.length
assert.equal(countLinks('products/'),items.length)
assert(countLinks('')>=18)
for(const page of ['daily-finds','new-arrivals','budget-finds','trending','kakobuy-spreadsheet-2026'])assert(countLinks(page+'/')>0)
console.log('Verified product links, daily rotation, QC, budget and five collections')
// Every language ships one matching set of captions, product titles and options.
const options=new Set()
for(let i=0;i<10;i++)for(const row of Object.values(read('public/specs/'+i+'.json'))){
 for(const label of [...(row.z||[]),...(row.s||[]).map(a=>a[0])])options.add(String(label))
}
const code=fs.readFileSync('src/app.js','utf8')+fs.readFileSync('src/home.js','utf8')
const labels=new Set([...code.matchAll(/\b(?:tr|bar|L)\('([^']+)'/g)].map(m=>m[1]))
for(const k of ['Language','Currency','Loading','KakoBuy Spreadsheet Daily','KakoBuy Spreadsheet 2026','Search this ID','Open image search','Choose a photo','Open the jacket','Browse QC photos','Try the options','All 11 steps','Enlarge','Search results','How to buy','QC photos','New arrivals','Daily picks','Under $30','Trending','All products','Categories','FAQ','Products','Saved','Search products','Clear history','More finds','Home','Image search','Recently viewed','Source order','Jackets','Shoes','Hoodies','Pants & shorts','Headwear','Short sets','Electronics','Jerseys','Accessories','T-shirts','Other finds','Price drops','Trending this week','Save','View all','Most viewed','Newest','Featured','Price'])labels.add(k)
for(const [l] of localeChecks){
 const {ui,names,options:values,checked}=read('dist/data/locales/'+l+'.json')
 assert.equal(checked,read('src/check.json').checked)
 assert.equal(names.length,items.length)
 for(const k of [...labels,...keys,...read('src/intro.json').map(x=>x[0])])assert(ui[k]?.trim(),l+' missing '+k)
 for(const k of options)assert(values[k]?.trim(),l+' missing option '+k)
 assert(!ui['KakoBuy Spreadsheet Daily'].includes('Spreadsheet Daily'))
}
assert(fs.readFileSync('dist/first/index.html','utf8').includes('data-localizing'))
console.log('Verified',localeChecks.length,'locale packs,',options.size,'options per language')
