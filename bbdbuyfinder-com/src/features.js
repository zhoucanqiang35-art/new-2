const bonus=(n)=>safe((extras[lang]||extras.en).split('|')[n])
const productPath=id=>window.embedded?'#item/'+id:'/product/'+id+'/'
const activeProduct=()=>location.hash.startsWith('#item/')?location.hash.slice(6):!location.hash?location.pathname.match(/^\/product\/(\d+)\/?$/)?.[1]:null
const itemFromLink=a=>a.hash.startsWith('#item/')?a.hash.slice(6):a.pathname?.match(/^\/product\/(\d+)\/?$/)?.[1]
const recentIDs=()=>{try{return JSON.parse(storage.getItem('bb-history')||'[]').filter(id=>/^\d+$/.test(id)).slice(0,12)}catch{return []}}
function remember(id){
 const ids=[id,...recentIDs().filter(k=>k!==id)].slice(0,12)
 storage.setItem('bb-history',JSON.stringify(ids))
}
function miniStrip(title,items,qc=false){
 if(!items.length)return ''
 return '<div class="miniStrip"><h3>'+title+'</h3><div>'+items.map(x=>'<a class="miniItem" href="'+productPath(x.id)+'" title="'+label(x)+'">'+img(qc?x.qc[0]:x.pic||x.image,label(x))+'<span>'+label(x)+'</span><strong data-value="'+x.id+'">'+money(x)+'</strong></a>').join('')+'</div></div>'
}
function homeExtras(){
 const popular=data.filter(x=>x.qc.length).sort((a,b)=>b.views-a.views)
 const qc=[...popular.filter(x=>x.category==='shoes').slice(0,5),...popular.filter(x=>x.category!=='shoes').slice(0,5)]
 const recent=recentIDs().map(byID).filter(Boolean)
 return '<div class="stripGroup">'+miniStrip('<a href="/qc/">'+bonus(2)+' →</a>',qc,true)+miniStrip(bonus(0),recent)+'</div>'
}
let sectionsIndex
function related(x){
 if(!sectionsIndex){
  sectionsIndex=new Map()
  for(const item of data)for(const k of ['cat:'+item.category,'sub:'+item.section,...item.brands.map(b=>item.category+'|'+b)]){
   if(!sectionsIndex.has(k))sectionsIndex.set(k,[])
   sectionsIndex.get(k).push(item)
  }
  for(const group of sectionsIndex.values())group.sort((a,b)=>Number(!!b.pic)-Number(!!a.pic)||b.views-a.views)
 }
 const rows=new Set()
 for(const k of [...x.brands.map(b=>x.category+'|'+b),'sub:'+x.section,'cat:'+x.category]){
  for(const item of sectionsIndex.get(k)||[]){
   if(rows.size>=8)break
   if(item!==x&&item.category===x.category)rows.add(item)
  }
 }
 return miniStrip(bonus(7),[...rows])
}
function facts(x){
 const info=[bonus(3)+' · '+Number(x.views).toLocaleString(lang)]
 const fabrics=extras.en.split('|').slice(12)
 const fabric=fabrics.findIndex(m=>new RegExp('\\b'+m+'\\b','i').test(x.name))
 if(fabric>=0&&!/faux|synthetic|vegan|imitation|look.alike|blend|pattern/i.test(x.name))info.push(bonus(5)+' · '+bonus(fabric+12))
 if(x.options?.grams>0)info.push(bonus(6)+' · '+Number(x.options.grams).toLocaleString(lang)+' g')
 return '<div class="itemFacts">'+info.map(s=>'<span>'+s+'</span>').join('')+'</div>'
}
function bottomBar(){
 return '<div class="dock">'+[['home','House','Home'],['all','LayoutGrid','Spreadsheet'],['image-search','Camera','Image Search'],['qc','ScanLine','QC photos'],['saved','Heart','Saved Finds']].map(([k,i,n])=>'<a href="#'+k+'" class="'+(section===k?'active':'')+'" aria-label="'+t(n)+'">'+I(i,19)+'<span>'+t(n)+'</span></a>').join('')+'</div>'
}
const matchesCategory=(x,c)=>c==='bags'?/bag|backpack|tote/i.test(x.name):c==='other'?['other-stuff','ShortSets'].includes(x.category):x.category===c
function searchCategory(text){
 const word=foldBrand(text.trim())
 for(const [id,en] of cats.slice(1)){
  if([en,translate(en),...Object.values(dict).map(d=>d[en])].some(s=>s&&foldBrand(s)===word))return id
 }
 return ''
}
function saveFilters(){
 if(!globalThis.history?.replaceState||!['all','qc','saved','visual'].includes(section)||dialog.open)return
 const url=new URL(location.href)
 const state={inspection:section==='qc'&&!sellerMode?photoSource:'',page:pageNo>1?pageNo:'',sort:order,price:limit||'',type:category,qc:qcOnly?'1':'',q:section==='qc'?key:'',photos:section==='qc'&&sellerMode?'product':''}
 for(const [k,v] of Object.entries(state))v?url.searchParams.set(k,v):url.searchParams.delete(k)
 history.replaceState(history.state,'',url)
}
function loadFilters(){
 if(!globalThis.history?.replaceState||!['all','qc','saved','visual'].includes(section))return
 const args=new URL(location.href).searchParams
 if(['popular','latest','low','high'].includes(args.get('sort')))order=args.get('sort')
 if([10,20,30,50,100].includes(+args.get('price')))limit=+args.get('price')
 if(cats.some(([c])=>c===args.get('type')))category=args.get('type')
 photoSource=section==='qc'&&['archive','reference','batch'].includes(args.get('inspection'))?args.get('inspection'):''
 sellerMode=section==='qc'&&args.get('photos')==='product'
 if(section==='qc'&&args.has('q'))key=args.get('q').slice(0,512)
 pageNo=Math.max(1,parseInt(args.get('page'),10)||1)
 qcOnly=args.get('qc')==='1'
}
function cleanURL(){
 if(!globalThis.history?.replaceState)return
 const u=new URL(location.href)
 for(const k of ['page','sort','price','type','qc','q','photos','inspection'])u.searchParams.delete(k)
 history.replaceState(history.state,'',u)
}
const pagePaths={home:'/',guide:'/how-to-buy/',faq:'/faq/',qc:'/qc/',all:'/products/','image-search':'/image-search/'}
function pathFor(h){
 if(window.embedded)return '#'+h
 if(pagePaths[h])return pagePaths[h]
 if(/^item\/\d+$/.test(h))return productPath(h.slice(5))
 if(/^(category|brand)\//.test(h))return '/'+h+'/'
 if(/^(faq|guide)\/\d+$/.test(h))return pagePaths[h.split('/')[0]]+'#'+h
 return '/#'+h
}
function pageAt(path){
 for(const [key,value] of Object.entries(pagePaths))if(path===value)return key
 if(/^\/(category|brand)\//.test(path))return path.slice(1).replace(/\/$/,'')
 const id=path.match(/^\/product\/(\d+)\/?$/)?.[1]
 return id?'item/'+id:'home'
}
function improveLinks(){
 if(window.embedded)return
 for(const a of document.querySelectorAll('a[href^="#"]')){
  const h=a.getAttribute('href').slice(1)
  if(/^(home|all|guide|faq|qc|image-search|item|category|brand)(\/|$)/.test(h))a.setAttribute('href',pathFor(h))
 }
}
function startFeatures(){
 if(!window.embedded){
  const observer=new MutationObserver(entries=>{if(entries.some(r=>[...r.addedNodes].some(n=>n.nodeType===1)))improveLinks()})
  observer.observe(document.body,{childList:true,subtree:true})
  improveLinks()
  loadOtherRates()
  setInterval(()=>{if(!document.hidden)loadOtherRates()},3600000)

 }
 let step=0
 setInterval(()=>{
  const field=$('#search input')
  if(!field||!isHome()||field.value||field===document.activeElement||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  field.placeholder=[translate('Sneakers')+' · Jordan 1',translate('Hoodie')+' · '+translate('T-Shirt'),'Weidian · 7857789312',translate('Search by name, link or ID')][step++%4]
 },3100)
}
let rateDate
function paintRateDate(){
 const el=$('.fxLink')
 if(el&&rateDate)el.textContent=translate('Currency')+' · ExchangeRate-API · '+new Date(rateDate*1000).toLocaleDateString(lang)
}
async function loadOtherRates(){
 try{
  const v=await (await fetch('/api/rates')).json()
  if(!v.rates||!v.rates.CNY)return
  const original=rates[currency]
  if(v.date)rateDate=v.date
  paintRateDate()
  for(const code in rates)if(!['USD','CNY'].includes(code)&&v.rates[code]>0)rates[code]=v.rates[code]*rates.CNY/v.rates.CNY
  if(rates[currency]!==original&&!dialog.open&&!$('#search input')?.value&&document.activeElement?.tagName!=='INPUT')render()
  paintPrices()
 }catch{}
}
