import fs from 'node:fs'
import assert from 'node:assert/strict'
import {buy} from './public/shared.js'
const json=s=>JSON.parse(fs.readFileSync('dist/'+s+'.json'))
const data=json('catalog'),meta=json('metadata'),all=new Set(data.map(p=>p.weidianId))
assert.equal(all.size,8087);assert.equal(all.size,data.length)
for(const p of data){assert.match(buy(p),/^https:\/\/litbuy.com\/product\/weidian\/\d+$/);assert.equal(Number((p.price/7.26).toFixed(2)),p.usd);if(p.local)assert(fs.existsSync('dist/photos/'+p.id+'.webp'))}
for(const id of meta.featured){let p=data.find(p=>p.id===id);assert(fs.readFileSync('dist/product/'+id+'/index.html','utf8').includes(buy(p)))}
let langs=fs.readdirSync('dist/lang');assert.equal(langs.length,22)
for(const f of langs){let d=json('lang/'+f.split('.')[0]);assert.equal(d.faq.length,21);assert.equal(d.posts.length,10);if(d.titles)assert(data.every(p=>d.titles[p.id]))}
let hits=new Set(),rows=0
for(let i=0;i<23;i++)for(const [ids,code]of json('index/'+i)){for(const x of ids)if(meta.aliases[x])hits.add(meta.aliases[x]);assert.equal(code.length,112);rows++}
const links=new Set()
for(const f of fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'))){const s=fs.readFileSync('dist/'+f,'utf8');for(let m of s.matchAll(/(?:href|src)="(\/[^"]*)"/g)){let u=m[1].split(/[?#]/)[0];links.add(u);assert(fs.existsSync('dist'+u+(u.endsWith('/')?'index.html':'')),u)}}
console.log({items:data.length,languages:langs.length,staticProducts:meta.featured.length,searchRows:rows,indexedProducts:hits.size,paths:links.size,sitemap:fs.readFileSync('dist/sitemap.xml','utf8').split('<loc>').length-1})
import {selectedCategory} from './public/categories.js'
const home=fs.readFileSync('dist/index.html','utf8')
assert(home.indexOf('>Sneakers</span>')<home.indexOf('>Hoodies</span>'))
for(const path of ['index.html','item/index.html',...meta.featured.map(id=>'product/'+id+'/index.html')]){
 const html=fs.readFileSync('dist/'+path,'utf8')
 assert(html.includes('40% off shipping')&&html.includes('17 exclusive coupons')&&html.includes('https://litbuy.com/register?inviteCode=E32JME4UQ'))
}
for(const key of ['sneakers','hoodies-sweaters']){
 const rows=selectedCategory(data,key)
 assert(rows.slice(0,6).every(p=>p.local))
 console.log(key,rows.length,rows.slice(0,6).map(p=>p.id))
}
assert(!home.includes('hero.webp'))
assert(!home.includes('class="articles"')&&!home.includes('class="purchase-options"'))
assert(home.includes('href="/blog/"')&&!home.includes('class="bag"'))
const book=fs.readFileSync('dist/blog/index.html','utf8').split('<main>')[1].split('</main>')[0]
assert(!book.includes('<img')&&!book.includes('class="cover"'))
assert.equal(book.match(/data-post=/g).length,40)
assert.equal(book.match(/<article /g).length,10)
for(const [,id] of book.matchAll(/<article id="([^"]+)"/g)){
 assert(book.includes('href="#'+id+'"'))
 assert(fs.readFileSync('dist/blog/'+id+'/index.html','utf8').includes('0;url=/blog/#'+id))
 assert(!fs.readFileSync('dist/sitemap.xml','utf8').includes('/blog/'+id+'/'))
}
assert(fs.readFileSync('dist/finds/index.html','utf8').includes('class="purchase-options"'))
assert.equal(home.match(/class="sqphoto"/g).length,7)
for(let i=1;i<=7;i++)assert(fs.readFileSync('dist/how-to-buy/index.html','utf8').includes('id="step-'+i+'"'))
for(const file of langs){
 const d=json('lang/'+file.split('.')[0])
 assert(d.posts.every(a=>a.length===4&&a.every(Boolean))&&d.why.length===8&&d.faq.every(a=>a.length===2&&a.every(Boolean)))
}
import {variants} from './public/variants.js'
const cache=json('styles/cache')
assert.equal(cache['7861505882'].length,20)
for(const [id,rows] of Object.entries(cache)){
 assert(all.has(id))
 const sample={weidian_id:id,specifications:{attrs:[{attr_values:rows.map(([attr_value,img])=>({attr_value,img}))}]}}
 assert.deepEqual(variants(sample,id),rows)
 assert.deepEqual(variants(sample,'0'),[])
}
for(let i=0;i<20;i++)assert(fs.statSync('dist/styles/7861505882/'+i+'.jpg').size>500)
console.log('Style sets',Object.keys(cache).length)
import {productView,quotation} from './public/product.js'
const sizes=json('styles/sizes')
assert.deepEqual(sizes['7861505882'],['S','M','L','XL'])
for (const p of data){
 const markup=productView(p,p.name,p.category)
 assert(markup.includes(buy(p))&&markup.includes('data-share')&&markup.includes('class="sizes"')&&markup.includes('class="crumbs"'))
 assert.equal(markup.split('class="parcelTicket"').length,2)
 assert(!markup.includes('class="offer"'))
 const head=markup.split('class="orderHead">')[1].split('class="buyStack"')[0]
 assert(head.includes('class="parcelTicket"')&&head.includes('https://litbuy.com/register?inviteCode=E32JME4UQ'))
 assert(!quotation(p.price,p.usd).includes('NaN'))
}
assert(!fs.readFileSync('dist/app.js','utf8').includes('comparebar'))
for(const file of fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'))){
 const html=fs.readFileSync('dist/'+file,'utf8')
 assert(!html.includes('id="comparebar"'))
 if(html.includes('<header>'))assert(html.includes('href="/compare/"'))
}
assert.equal(home.match(/class="offer"/g).length,1)
for (const path of ['','finds/']) {
 const html=fs.readFileSync('dist/'+path+'index.html','utf8')
 const block=html.match(/class="brands picks27"[^]*?<\/div>/)?.[0] || ''
 const brands=[...block.matchAll(/href="\/finds\/\?q=([^"]+)"/g)].map(m=>decodeURIComponent(m[1]))
 assert.equal(new Set(brands).size,12)
 for (const b of brands) {
  const count=data.filter(p=>p.name.toLowerCase().includes(b.toLowerCase())).length
  assert(count>=10,b)
  if(!path) console.log(b,count)
 }
}
import {productName} from './public/localize.js'
assert.equal(new Set(meta.budget).size,12)
const previousBudget='8388 8940 5293 5874 2976 8692 8264 8942 9014 7980 8165 7643'.split(' ')
for(const id of meta.budget){
 const p=data.find(p=>p.id===id)
 assert(p.local&&p.usd<30&&!previousBudget.includes(id)&&!meta.picks.includes(id)&&!meta.winter.includes(id))
 assert(home.includes('/photos/'+id+'.webp'))
}
for(const file of langs){
 const code=file.split('.')[0],d=json('lang/'+code)
 assert(home.includes('data-l="'+code+'"'))
 for(const p of data){
  const title=productName(p,d)
  assert(title&&d.cats[p.category],code+' '+p.id)
  if(code!=='en')assert(title!==p.name,code+' '+p.id)
 }
}
console.log('Product-language pairs checked',langs.length*data.length)
const featuredGrid=home.split('class="grid"')[1].split('</section>')[0]
assert.deepEqual([...featuredGrid.matchAll(/class="card" data-id="(\d+)"/g)].map(m=>m[1]),meta.picks)
assert.equal(featuredGrid.match(/class="money"/g).length,meta.picks.length)
assert.equal(home.match(/class="money"><strong>\$/g).length,home.match(/class="card" data-id=/g).length)
assert.equal(featuredGrid.match(/class="bag blocked"/g).length,1)
assert(home.includes('class="wrap discover"')&&!home.includes('class="barcode"'))
const promptBlock=home.split('class="orderPrompt"')[1].split('</section>')[0]
assert(home.indexOf('class="orderPrompt"')>home.indexOf('class="block faq"'))
assert(promptBlock.includes('https://litbuy.com/register?inviteCode=E32JME4UQ')&&promptBlock.includes('href="/finds/"'))
const promptKeys=[...promptBlock.matchAll(/data-t(?:="")?>([^<]+)/g)].map(m=>m[1])
assert.equal(promptKeys.length,4)
for(const f of langs.filter(x=>x!=='en.json')){
 const {ui}=json('lang/'+f.split('.')[0])
 assert(promptKeys.every(k=>ui[k]?.trim()),f)
}
import {optionLabel} from './public/localize.js'
const messages=new Set(['Language','Menu','Grid','List','Price','Sort','Close','Item unavailable','Please try again','Product ID','View larger image','Size','Colour and style'])
for(const file of fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'))){
 const page=fs.readFileSync('dist/'+file,'utf8')
 for(const [,attrs,value] of page.matchAll(/<[^>]*?\sdata-t\b([^>]*)>([^<]+)</g)){
  if(!attrs.includes('data-cat'))messages.add(value.replaceAll('&amp;','&').replaceAll('&#39;',"'"))
 }
}
for (const file of langs.filter(f=>f!=='en.json')){
 const d=json('lang/'+file.split('.')[0])
 for(const k of messages)assert(d.ui[k]?.trim(),file+' missing '+k)
 const label=optionLabel('Short-sleeved black',k=>d.ui[k]||k)
 assert(!label.includes('Short-sleeved'),file)
 for(const k of ['posts','faq','steps','stepTitles','why']){
  const source=json('lang/en')[k].flat(),values=d[k].flat()
  assert.equal(source.length,values.length)
  assert(values.every((v,i)=>v.trim()&&v!==source[i]),file+' '+k)
 }
}
console.log('Translated interface strings validated',messages.size)
import {rates,amount} from './public/currency.js'
import {restricted,card} from './public/shared.js'
const source=json('catalog')
const original=JSON.parse(fs.readFileSync('src/data.json'))
assert.equal(source.length,original.length)
for(const [i,p] of source.entries()){
 assert.equal(p.price,original[i].price)
 assert.equal(p.weidianId,original[i].weidianId)
 const detail=productView(p,p.name,p.category)
 assert(detail.indexOf('class="buyStack"')<detail.indexOf('class="extras"')&&detail.indexOf('class="extras"')<detail.indexOf('class="styles"'))
 for(const action of ['data-agent=','data-share','data-save=','id="fxButton"','href="/how-to-buy/"'])assert.equal(detail.split(action).length,2)
 const [coupon,actions]=detail.split('class="buyStack">')
 const [top,bottom]=actions.split('class="extras">')
 assert.equal(coupon.split('class="claim"').length,2)
 assert(coupon.includes('<details><summary data-t>Offer details</summary>'))
 assert.equal(top.match(/<(?:a|button) /g)?.length,3)
 assert.equal(bottom.split('id="fxList"')[0].match(/<button /g)?.length,3)
 assert.equal(top.includes('disabled class="blocked"'),restricted(p))
 assert(bottom.includes('data-agent="'+p.weidianId+'"'))
 const button=card(p)
 assert(!detail.includes('data-compare=')&&detail.includes('id="fxButton"'))
 const direct='https://litbuy.com/product/weidian/'+p.weidianId
 assert.equal(button.includes('href="'+direct+'"'),!restricted(p))
 assert.equal(detail.includes('class="primary" href="'+direct+'"'),!restricted(p))
 assert.equal(amount(p,'USD'),p.usd)
 assert.equal(amount(p,'CNY'),Number(p.price))
 for(const code of Object.keys(rates))assert(amount(p,code)>0)
}
console.log('Verified amounts and link targets',source.length,'currencies',Object.keys(rates).length,'restricted',source.filter(restricted).length)

import {brands,brandLabel,canonicalQuery,displayQuery} from './public/brands.js'
for(const f of langs){
 const lang=f.split('.')[0]
 assert.equal(new Set(brands.map(b=>brandLabel(b,lang))).size,12)
 for(const b of brands){
  assert.equal(canonicalQuery(brandLabel(b,lang)),b.toLowerCase())
  assert.equal(canonicalQuery(displayQuery(b,lang)),b.toLowerCase())
  if(lang!=='en')assert.notEqual(brandLabel(b,lang),b)
 }
}
console.log('Brand labels and queries verified',brands.length*langs.length)

import {shippingLabel} from './public/offer.js'
for(const f of langs)assert(shippingLabel[f.split('.')[0]])
for(const path of ['index.html','item/index.html',...meta.featured.map(id=>'product/'+id+'/index.html')]){
 const html=fs.readFileSync('dist/'+path,'utf8')
 assert.equal(html.split('msvalidate.01').length,2)
 assert.equal(html.split("gtag('config','G-J37EWCSTLQ')").length,2)
}
