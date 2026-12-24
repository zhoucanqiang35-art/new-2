import {createHash} from 'node:crypto'
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const list=JSON.parse(fs.readFileSync('public/catalog.json'))
const index=fs.readFileSync('public/index.bin')
const featured=JSON.parse(fs.readFileSync('src/featured.json')).map(n=>list[n])
assert.equal(featured.length,60)
assert.equal(new Set(featured.map(x=>x.id)).size,60)
assert.equal(new Set(featured.map(x=>createHash('sha256').update(fs.readFileSync('public/'+x.pic)).digest('hex'))).size,60)
const ids=new Set()
for(let x of list){assert(+x.detailPrice>0 && /^\d+$/.test(x.id));ids.add(x.id);assert(list[x.n]===x);if(x.qc.length)assert(x.qc.every(q=>q.startsWith('./')&&fs.existsSync('public/'+q)))}
assert(ids.size===list.length)
const nset=new Set()
for(let offset=0;offset<index.length;offset+=194)nset.add(index.readUInt16LE(offset))
console.log('Products',ids.size,'QC',list.filter(x=>x.qc.length).length,'Photos',index.length/194,'Indexed products',nset.size)
let code='const topicsData='+fs.readFileSync('src/topics.json','utf8')+';\n'+fs.readFileSync('src/discover.js','utf8')+'\n'+'const siteTranslations='+fs.readFileSync('src/translations.json','utf8')+';\n'+'const extras='+fs.readFileSync('src/extras.json','utf8')+';\n'+fs.readFileSync('src/features.js','utf8')+'\n'+fs.readFileSync('src/lang.js','utf8')+'\n'+fs.readFileSync('src/app.js','utf8').split("document.addEventListener('beforetoggle'")[0]
const ctx={list,fsExists:p=>fs.existsSync("public/"+p),document:{querySelector:()=>null},assert,console,URL,window:{picks:[4106]}}
vm.createContext(ctx)
vm.runInContext(code+`
data=list
section='all'
const ranked=listed()
assert.equal(new Set(ranked.map(x=>x.id)).size,list.length)
ranked.slice(0,42).forEach((x,i)=>{
 assert(x.pic&&fsExists(x.pic))
 assert(i%2?['hoodies-sweaters','jackets','t-shirts','pants-shorts','jersey','ShortSets'].includes(x.category):x.category==='shoes')
})
for(const x of list){
 const html=productContent(x)
 assert(!('price' in x)&&!('usd' in x))
 const mainUSD=(x.detailPrice/7.26).toFixed(2)
 assert.equal(amount(x).toFixed(2),mainUSD)
 assert(html.includes('<strong>'+money(x)+'</strong>')&&card(x).includes('<strong>'+money(x)+'</strong>'))
 assert(html.includes('https://findspreadsheet.com'+x.path))
 assert(html.includes('WEIDIAN/'+x.id+'?from=search'))
 assert.equal(html.split('data-cmd="setLang:').length,23)
 assert.equal(html.split('data-cmd="setCurrency:').length,23)
}
order='low';const sorted=listed();assert(sorted.every((x,i)=>!i||x.detailPrice>=sorted[i-1].detailPrice));order=''
console.log('All detail controls, 42 alternating products and price sort passed')
for(let k of ['7843577233','https://www.bbdbuy.com/goods/WEIDIAN/7843577233?from=search','https://weidian.com/item.html?itemID=7843577233']){
 key=k;assert.equal(listed().length,1);assert.equal(listed()[0].detailPrice,486)}
key='';qcOnly=true;assert.equal(listed().length,list.filter(x=>x.qc.length).length);qcOnly=false
for(let l of Object.keys(languages)){lang=l;titleCache.clear();assert(label(data[4106]));assert(!guide().includes('undefined'));assert(!faq().includes('undefined'));assert.equal(guide().split('data-cmd="zoomGuide:').length,9)}
section='all'
for(const locale of Object.keys(languages)){
 lang=locale
 assert.equal(extras[lang].split('|').length,24)
 assert(bonus(23).length>20)
 assert(platforms(list[0]).includes(bonus(23)))
 assert.equal(platforms(list[0]).split("<a ").length,13)
 for(const [cat,word] of cats.slice(1)){
  key=translate(word)
  const found=listed()
  assert.equal(found.length,list.filter(x=>matchesCategory(x,cat)).length,locale+' '+word+' '+key)
 }
}
key=''
console.log('Verified 242 localized category searches')
for(let c of Object.keys(rates)){currency=c;assert(!money(data[4996]).includes('NaN'))}
console.log('language and currency smoke checks',Object.keys(languages).length,Object.keys(rates).length)
`,ctx)
vm.runInNewContext(code+`
function showRail(home){$("#featuredRail").hidden=!home}
data=list
for(const locale of Object.keys(languages)){lang=locale;const html=homeText();assert(!/undefined|<img|<svg/.test(html));assert.equal(html.match(/<article>/g).length,4);assert.equal(html.split("#category/").length-1,11)}lang="en"
for(const hash of ['#home','#all','#search/7843577233','#qc','#guide','#faq','#home']){
 location.hash=hash;route()
 assert.equal($('#hero').hidden,hash!=='#home')
 assert.equal($('#shop').hidden,['#home','#guide','#faq'].includes(hash))
 if(hash==='#search/7843577233')assert($('#grid').innerHTML.includes('7843577233'))
}
const links=Array.from(homeText().matchAll(/href="([^"]+)"/g),m=>m[1])
assert.equal(links.length,74)
assert.equal(links.at(-1),'#all')
for(const locale of Object.keys(languages)){
 lang=locale;updateShell()
 for(const selector of ['#nav','#tools']){
  const html=$(selector).innerHTML
  assert(html.includes(lang==='en'?'JoinBBDBuy':t('Join BBDBuy'))&&html.includes(reg)&&!html.includes('/estimation'))
 }
 const last=homeText().split('class="catalogEnd"')[1]
 assert(last.includes('href="#all"')&&!last.includes('undefined'))
}
lang='en'
location.hash=links.at(-1);route();assert.equal(listed().length,list.length)
console.log('Header, mobile menu and final catalog link checked across 22 locales')
for(const [slug] of topicsData){
 location.pathname='/'+slug+'/';location.hash='';route()
 assert($('#hero').hidden&&$('#shop').hidden&&!$('#homeText').hidden)
 assert($('#homeText').innerHTML.includes('<h1>'))
 assert.equal(links.filter(h=>h==='/'+slug+'/').length,slug===topicsData[0][0]?0:3)
}
location.pathname='/'
for(const [name,count] of directory().brands){
 location.hash='#brand/'+encodeURIComponent(name);route()
 assert.equal(brandFilter,name)
 assert.equal(listed().length,count)
}
for(const v of [10,20,30,50,100]){
 location.hash='#budget/'+v;route()
 assert.equal(limit,v);assert.equal(listed().length,list.filter(x=>x.detailPrice<v*rates.CNY).length)
}
for(const [q] of directory().terms){location.hash='#search/'+encodeURIComponent(q);route();assert(listed().length>0)}
console.log('Checked six topic pages,',directory().brands.length,'brands,',directory().terms.length,'searches, 5 budgets')
for(const href of links){
 if(href.startsWith('/')){assert(topicsData.some(r=>href.startsWith('/'+r[0]+'/')));continue}
 if(!href.startsWith('#')){assert.equal(new URL(href).hostname,'www.bbdbuy.com');continue}
 location.hash=href;route();assert.equal($('#hero').hidden,true)
 if(href.startsWith('#category/')){assert.equal(category,href.split('/')[1]);assert(listed().length)}
 if(href.startsWith('#faq/'))assert($('#other').innerHTML.includes('id="faq-'+href.split('/')[1]+'" open'))
 if(href==='#image-search')assert($('#other').innerHTML.includes('id="file"'))
}
console.log('Checked all',links.length,'text links')
console.log('Home, catalog, search, QC, guide and FAQ routes passed')
`,{list,assert,console,URL,location:{},scrollTo(){},window:{},document:{documentElement:{},getElementById(id){assert(this.nodes['#other'].innerHTML.includes('id="'+id+'"'));return {querySelector(){return this},focus(){},scrollIntoView(){}}},nodes:{},querySelector(s){return this.nodes[s]??={classList:{toggle(){},remove(){}},insertAdjacentHTML(pos,html){this.innerHTML+=html}}},querySelectorAll(){return [1,2,3].map(()=>({querySelector:()=>({})}))}}})

// Exercise the real animation loop for more than two full rotations.
for (const width of [170,244]){
 const row=featured.slice(),buttons=[{},{},{}]
 let frame,checks=0
 const track={
  children:row,scrollLeft:0,querySelector:()=>null,
  get firstElementChild(){return row[0]},get lastElementChild(){return row.at(-1)},
  append(card){assert.equal(row.shift(),card);row.push(card)},
  prepend(card){assert.equal(row.pop(),card);row.unshift(card)},
  scrollBy({left}){this.scrollLeft+=left}
 }
 row.forEach(card=>card.getBoundingClientRect=()=>({left:row.indexOf(card)*width}))
 const rail={querySelectorAll:()=>buttons}
 class Observer{constructor(fn){this.fn=fn}observe(){this.fn([{isIntersecting:true}])}}
 vm.runInNewContext(fs.readFileSync('src/rail.js','utf8')+';startRail(rail,track)',{
  rail,track,document:{},dialog:{},performance:{now:()=>0},matchMedia:()=>({matches:false}),
  ResizeObserver:Observer,IntersectionObserver:Observer,requestAnimationFrame:fn=>frame=fn,
  refreshPrices:()=>checks++,translate:s=>s,lang:'en'
 })
 for(let time=0;time<=900000;time+=50)frame(time)
 assert(checks>120)
 assert.equal(new Set(row).size,60)
 const pos=track.scrollLeft
 buttons[1].onclick();frame(900050);assert.equal(track.scrollLeft,pos)
 buttons[0].onclick();assert.equal(track.scrollLeft,pos-width)
 buttons[2].onclick();assert.equal(track.scrollLeft,pos)
 buttons[1].onclick();frame(900100);assert(track.scrollLeft>pos)
}
console.log('60 distinct photos and product links, continuous loop and controls passed')

vm.runInNewContext(code+`
data=list
let labels=0
for(const locale of Object.keys(languages)){
 lang=locale
 const pageFAQ=faq()
 assert.equal(pageFAQ.split('<details id="faq-').length-1,28)
 assert.equal(pageFAQ.split('<h3>').length-1,7)
 for(const [i,pair] of faqCopy.entries()){
  const [q,a]=faqText(i+1)
  assert(q.length>2&&a.length>20&&pageFAQ.includes(q)&&pageFAQ.includes(a))
  if(lang!=='en')assert(q!==safe(pair[0])&&a!==safe(pair[1]),lang+' FAQ '+(i+1))
  if(i<8)assert(homeText().includes(q))
 }
 if(!['en','zh-CN'].includes(lang)){
  const content=siteTranslations[lang]
  assert.equal(content.topics.length,6)
  assert.equal(content.faq.length,28)
  for(const [index,topic] of topicsData.entries())assert(content.topics[index]&&content.topics[index]!==topic[3])
  for(const v of Object.values(content))assert(typeof v==='object'||v.trim().length>0)
 }
 titleCache.clear()
 for(const x of list){
  const title=localizedName(x.name,x.category,x)
  assert(title.trim()&&!/undefined|\\[object Object\\]/.test(title))
  labels++
 }
 for(const page of [homeText(),guide(),faq(),uploadBody(),...topicsData.map((_,i)=>topicSection(i,true)),productContent(list[2600])]){
  assert(page.length>30&&!page.includes('undefined'))
 }
 const jacket=productContent(list[2600])
 assert(jacket.includes(t('Other purchasing platforms'))&&jacket.includes(t('Size'))&&jacket.includes(t('Style')))
 assert.equal((jacket.match(/data-cmd="pick:/g)||[]).length,10)
 assert.equal((jacket.match(/data-cmd="pic:/g)||[]).length,14)
 assert.equal((jacket.match(/data-cmd="setLang:/g)||[]).length,22)
}
console.log('Validated',labels,'product titles across 22 locales plus guide, topics, FAQ, search, gallery and SKU controls')
`,{list,assert,console,URL,window:{},document:{querySelector:()=>null}})
