import partners from './src/data/partners.json' with {type:'json'}
import {optionText,departments} from './src/lib/detail-copy.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {localText,aliasesFor,brandName} from './src/lib/list-copy.js'
import {languages,copyKey} from './src/lib/locales.js'
import {translateProduct} from './src/lib/product-copy.js'
import {qcId} from './src/lib/qc-id.js'
import {faqs,guides,officialGuide} from './src/data/help.js'
import {articles} from './src/data/articles.js'
import exchange from './src/data/exchange-rates.json' with {type:'json'}
const {rates}=exchange
const read=p=>fs.readFileSync(p,'utf8')
const data=p=>JSON.parse(read('public/'+p+'.json'))
const code=read('src/app.js')
const blocks=(start,end)=>code.slice(code.indexOf(start),code.indexOf(end,code.indexOf(start)))
const cats=eval("("+read("src/Store.astro").match(/const cats=(.*)/)[1]+")")
const window={addEventListener(){}},els={},$=s=>els[s]??={value:'',selectedIndex:0,setAttribute(){},querySelectorAll:()=>[],classList:{toggle(){},add(){}}},$$=()=>[],matchMedia=q=>({matches:q.includes('height')?vh<=parseInt(q.split(':')[1]):vw<=parseInt(q.split(':')[1])})
let vw=1366,vh=768
const icon=()=>'',enc=encodeURIComponent,minimal=true,browse=false,editorial=false,sku={},load=(k,d)=>d
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const dataRows=data('data/catalog'),prices=data('data/prices'),archive=data('data/qc-preview')
const logic=[blocks('let saved=','function note('),blocks('function heart(','function home('),blocks('function matches(','const sku='),blocks('function options(','function dock('),blocks('const cnLabels=','const catMatch='),code.slice(code.indexOf('function minimalHome()'))].join('\n')
eval(logic+`
rows=dataRows;qc=archive;const counts={}
for(const p of rows){
 byId[p.id]=p;p.usd=prices[p.id].at(-1).usd
 p.text=[p.name,p.id,p.path,p.category,cats[p.category],...(p.brands||[]).map(aliasesFor)].join(' ').toLowerCase()
 for(const b of p.brands||[])counts[b]=(counts[b]||0)+1
 assert.equal(qcId(buy(p)),p.id)
}
brandNames=Object.entries(counts);popular=[...rows].sort((a,b)=>b.views-a.views);latest=[...rows].sort((a,b)=>b.date-a.date)
assert.equal(brandNames.length,148)
const root=$('#market'),cards=$('#mkCards')
const click=dataset=>root.onclick({target:{closest:()=>({dataset,hasAttribute:()=>true})}})
let checked=0
for(lang of Object.keys(languages)){
 dict=lang==='en'?{}:data('locales/'+lang)
 for(const p of rows){
  if(lang!=='en')assert(dict.productTitles[p.id]?.trim(),lang+' '+p.id)
  p.translated=rawTitle(p).toLowerCase()
  assert(p.translated&&!p.translated.includes('undefined'))
  for(const b of p.brands||[])assert(matches(p,displayBrand(b).toLowerCase()),b)
  assert.equal(grid([p]).split('href="'+path(p)+'"').length-1,2)
  if(p.brands?.length){
   const card=marketCard(p)
   assert.equal(card.split('href="'+path(p)+'"').length-1,3)
   assert(!card.includes('target="_blank"')&&card.includes(label('View product')))
  }
  checked++
 }
 for(const s of [...faqs.flatMap(g=>g[2]).flatMap(x=>x.slice(0,2)),...articles.slice(0,10).flatMap(x=>[x.title,x.summary,x.a,x.b,x.first,x.second])])if(lang!=='en')assert(dict[copyKey(s)],lang+' '+s)
 for(const c of Object.keys(rates)){currency=c;assert(!money(rows[0]).includes('NaN'))}
 currency='USD';page='home'
 for(step=0;step<5;step++){
  const html=minimalHome()
  assert(!html.includes('lovegobuy.com/product?'),lang+step)
  if(step<2)assert(html.includes('href="#product/7673417232"'))
  assert(html.includes('aria-current="step"')&&!html.includes('undefined')&&!html.includes('NaN'),lang+step)
  for(const [,url] of html.matchAll(/data-zoom="([^"]+)"/g))assert(url.startsWith('https://findspreadsheet.com/')||fs.statSync('public'+url).size)
 }
 setupMarket()
 assert.equal($('#mkBrands').innerHTML.split('data-mkbrand').length-1,149)
 for(const [b,count] of brandNames){
  assert($('#mkBrands').innerHTML.includes(esc(displayBrand(b))))
  click({mkbrand:b})
  assert.equal(cards.innerHTML.split('class="mkCard"').length-1,Math.min(count,8),lang+b)
 }
 click({mkbrand:''})
 $('#mkSort').selectedIndex=3;root.oninput({target:{}})
 const ids=[...cards.innerHTML.matchAll(/#product\\/(\\d+)/g)].map(m=>byId[m[1]].usd)
 assert(ids.length===24&&ids.every((x,i)=>!i||x>=ids[i-1]))
 $('#mkSearch').value=buy(byId['7867274985']);root.oninput({target:{}})
 assert(cards.innerHTML.includes('#product/7867274985'))
 $('#mkSearch').value='';$('#mkSort').selectedIndex=0;root.oninput({target:{}})
 saved=[rows[0].id];comp=rows.slice(0,3).map(p=>p.id)
 assert(!comparison().includes('undefined'))
 for(const key of Object.keys(shortcuts)){page="cat";arg=key;assert(listing().includes("#product/"));assert(t(shortcuts[key]))}
 const jacket=byId["7857789312"];detail(jacket);itemState.data=data("specs/"+(Number(jacket.id)%128))[jacket.id];const doc=detail(jacket);assert(doc.includes(t("Product photos"))&&doc.includes(t("Other purchasing platforms"))&&doc.includes(t("Size"))&&doc.includes(t("Style"))&&doc.includes(t("Copy product link"))&&doc.includes("jacket2.webp")&&!doc.includes("undefined"),lang)
 for(const p of [rows[0],byId['7673417232']])assert(detail(p).includes(buy(p)))
 for(page of ['top','new','qc','all','cat','brand','saved','search','image']){
  arg=page==='brand'?'Nike':page==='cat'?'shoes':page==='search'?displayBrand('Nike'):''
  const html=listing();assert(!html.includes('undefined')&&!html.includes('NaN'),lang+page)
  if(page!=='image')assert(html.includes('#product/'),lang+page)
 }
}
lang='en';dict={};page='all';arg=''
for(const id of ['7857111044','7866604121','7869183484','7851406256']){
 assert(byId[id].image.startsWith("https://findspreadsheet.com/uploads/"))
 assert(detail(byId[id]).includes(buy(byId[id])))
}
const allowed=rows;assert.equal(rows.length,7985)
assert(rows.filter(p=>matches(p,'jordan 4')).every(p=>p.name.toLowerCase().includes('4')||p.translated.includes('4')))
for(sort of ['','asc','desc','views','date']){
 for(limit of [36,72,rows.length]){
  const html=listing()
  assert(!html.includes('/history/'))
  const links=html.split('class="pic" href="#product/').slice(1).map(x=>x.split('"')[0])
  assert.equal(new Set(links).size,Math.min(limit,allowed.length))
  assert(links.every(id=>byId[id]&&!photo(byId[id]).startsWith('/history/')))
 }
}
console.log('Spreadsheet',allowed.length, 'hidden',rows.length-allowed.length)
limit=36;sort='';page='home';step=0
cards.getBoundingClientRect=()=>({top:0})
const press=id=>root.onclick({target:{closest:()=>({id,dataset:{}})}})
for(const [w,h,num] of [[320,568,2],[375,667,4],[390,844,6],[430,932,6],[1366,768,8],[1440,900,8]]){
 vw=w;vh=h;marketMemory={};setupMarket()
 assert.equal(homePageSize(),num)
 const first=cards.innerHTML
 assert.equal(first.split('class="mkCard"').length-1,num)
 assert($('#mkBack').disabled&&!$('#mkForward').disabled)
 press('mkForward');assert.notEqual(first,cards.innerHTML)
 press('mkBack');assert.equal(first,cards.innerHTML)
 press('mkForward');click({mkbrand:'Nike'});assert($('#mkBack').disabled)
 click({mkbrand:''})
 const all=rows.filter(p=>p.brands?.length)
 marketMemory.offset=Math.floor((all.length-1)/num)*num
 setupMarket();assert($('#mkForward').disabled)
 assert.equal(cards.innerHTML.split('class="mkCard"').length-1,all.length%num||num)
 page='brands';setupMarket();assert($('#mkPaging').hidden)
 press('mkMore');assert.equal(cards.innerHTML.split('class="mkCard"').length-1,24)
 page='home'
}
vw=390;root.onlayoutchange();assert($('#mkSide').hidden)
vw=1366;root.onlayoutchange();assert(!$('#mkSide').hidden)
for(currency of Object.keys(rates)){
 const fmt=priceFormat()
 for(const p of rows){
  const amount=currency==='USD'?p.usd:p.price*rates[currency]/rates.CNY
  assert.equal(money(p),fmt.format(amount),currency+' '+p.id)
 }
}
console.log('PASS',checked,'titles',brandNames.length*22,'brand filters',Object.keys(rates).length,'currencies')
`)
