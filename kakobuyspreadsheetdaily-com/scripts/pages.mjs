import {collections,labels} from '../src/daily.js'
import {overview} from '../src/home.js'
import fs from 'node:fs'
import {routes,categories} from '../src/routes.js'
import {topics,lessons} from '../src/help.js'
const read=s=>JSON.parse(fs.readFileSync(s)),{items}=read('public/catalog-data.json'),local=read('src/local.json'),qc=read('public/data/warehouse.json')
const {paths,path}=routes(items),shell=fs.readFileSync('dist/index.html','utf8'),domain='https://kakobuyspreadsheetdaily.com'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const img=x=>local.images[x.path]?domain+local.images[x.path]:new URL(x.image,'https://findspreadsheet.com').href
const money=x=>(x.price/7.26).toFixed(2)
const nav=[['home','Home'],['all','All products'],['image','Image search'],['qc','QC photos'],['guide','How to buy'],['faq','FAQ']]
const sections={home:['KakoBuy Spreadsheet Daily','Learn how KakoBuy works, from ordering and warehouse inspection to international shipping. Browse the KakoBuy spreadsheet by category and check QC photos.'],all:['KakoBuy Spreadsheet Products','Browse all items with prices and links to their Weidian listings on KakoBuy.'],guide:['How to buy on KakoBuy','Follow the shopping guide from image search to checkout, warehouse inspection, shipping and tracking.'],faq:['KakoBuy FAQ','Answers to 30 questions about prices, sizes, QC, orders, returns and international shipping.'],image:['KakoBuy Image Search','Compare your photo with product galleries, styles and warehouse inspection images.'],qc:['KakoBuy QC Photos','Browse real warehouse inspection photos matched to Weidian product numbers.'],saved:['Saved products','Your saved products on this device.'],recent:['Recently viewed','Items recently viewed on this device.']}
const live=process.env.DAILY_PRODUCTION==='1', stats=collections(items,local,qc)
const track=`<meta name="google-site-verification" content="3qapPKoEA29LQyN_WJQL9qz02ZeodwGpuAqtnFcc5bM"><meta name="msvalidate.01" content="E34A6C20A8A058592D1DC4B20523F6CB"><script async src="https://www.googletagmanager.com/gtag/js?id=G-W8ZF2HLKBT"></script><script>if(location.hostname==='kakobuyspreadsheetdaily.com'){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-W8ZF2HLKBT');document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&['ikako.vip','item3.kakobuy.com'].includes(a.hostname))gtag('event',a.hostname==='ikako.vip'?'registration_click':'buy_click',{item_path:location.pathname})})}</script>`
Object.assign(sections,{
 daily:['Daily KakoBuy Finds','Explore twelve rotating picks, including sneakers, hoodies and jackets. Compare catalog prices and view the original listings.'],
 fresh:['KakoBuy New Arrivals','The latest 120 listings in the Findspreadsheet catalog, ordered by listing date.'],
 budget:['KakoBuy Budget Finds Under $30','Browse items with a catalog price under US$30 before shipping and fees. Check the selected variant on KakoBuy.'],
 week:[labels.week!=='Trending'?'Weekly KakoBuy Trends':'Trending KakoBuy Finds',labels.week==='Trending'?'Popular products by accumulated views on Findspreadsheet.':'Ranked by the increase in catalog views over seven days.'],
 year:['KakoBuy Spreadsheet 2026','Explore the 2026 collection by listing date, including footwear, outerwear and accessories.']
})
const footer=[...Object.entries(labels),...nav.slice(1)].map(([k,t])=>'<a href="'+path(k)+'">'+t+'</a>').join('')
let urls=[]
const groups={}
for(let [i,x] of items.entries())(groups[x.category]??=[]).push(i)
// One consistent response per locale. Keep the individual packs for recovery.
const bundles='dist/data/locales'
fs.mkdirSync(bundles,{recursive:true})
const languages=read('src/lang.json').slice(1)
const loading={}
for(const [code] of languages){
 const ui={...read('public/data/languages/'+code+'.json'),...read('public/data/daily/'+code+'.json')}
 const {titles,variants:options}=read('public/data/catalog-i18n/'+code+'.json')
 loading[code]=ui.Loading
 const names=items.map(x=>titles[x.path])
 if(names.some(x=>!x)||!ui.Loading||!ui.Language||!ui.Currency)throw Error('Missing translations: '+code)
 fs.writeFileSync(bundles+'/'+code+'.json',JSON.stringify({checked:stats.checked,ui,options,names}))
}
const languageBoot=`<script>try{const l=localStorage.getItem('dailyLang'),d=document.documentElement,labels=${JSON.stringify(loading)};if(Object.hasOwn(labels,l)){d.lang=l;d.dir=l==='ar'?'rtl':'ltr';d.setAttribute('data-localizing',labels[l]+'…');const a=document.createElement('link');a.rel='preload';a.href='/data/locales/'+l+'.json';a.as='fetch';a.crossOrigin='anonymous';document.head.appendChild(a);setTimeout(()=>d.removeAttribute('data-localizing'),7000)}}catch{}</script>`
for(const [key,slug] of paths){
 const [k,v]=key.split('='),x=k==='item'?items[v]:null,url=domain+slug
 let [title,description]=sections[k]||[],markup='',type='CollectionPage',more={}
 if(x){
 title=x.title+' · '+x.id
 description=x.title+' on KakoBuy Spreadsheet Daily. Weidian item '+x.id+' · $'+money(x)+' reference price. Compare product photos and check the available options on KakoBuy.'
 type='Product';more={name:x.title,sku:x.id,image:img(x),category:categories[x.category],offers:{'@type':'Offer',priceCurrency:'USD',price:money(x),url}}
 markup='<a href="'+path('cat='+x.category)+'">'+categories[x.category]+'</a><img width="260" alt="'+esc(x.title)+'" src="'+esc(local.images[x.path]||img(x))+'"><a rel="sponsored noopener" href="https://item3.kakobuy.com/item/details?url='+encodeURIComponent('https://weidian.com/item.html?itemID='+x.id)+'">Buy on KakoBuy</a>'
 }else if(k==='faq'){
 type='FAQPage';const rows=topics.flatMap(t=>t.slice(2));more.mainEntity=rows.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))
 markup=rows.map(([q,a])=>'<details><summary>'+esc(q)+'</summary>'+esc(a)+'</details>').join('')
 }else if(k==='guide'){
 type='Article';more.headline=title;markup=lessons.map(([,u,,name,body])=>'<h2>'+esc(name)+'</h2><p>'+esc(body)+'</p>').join('')
 }else if(labels[k]||['all','cat','qc','home'].includes(k)){
 if(k==='cat'){title='KakoBuy '+categories[v];description='Browse '+groups[v].length+' '+categories[v].toLowerCase()+' listings, photos and prices from the KakoBuy spreadsheet.'}
 const ids=k==='cat'?groups[v]:k==='qc'?items.flatMap((item,i)=>qc[item.id]?[i]:[]):k==='home'?[]:stats[k]||items.map((_,i)=>i)
 markup=Object.keys(groups).map(c=>'<a href="'+path('cat='+c)+'">'+categories[c]+'</a>').join('')+ids.map(i=>'<a href="'+path('item='+i)+'">'+esc(items[i].title)+' · $'+money(items[i])+'</a>').join('')
 }
 if(!['saved','recent'].includes(key))urls.push(url)
 const data={'@context':'https://schema.org','@type':type,url,name:title,description,...more}
 const head='<title>'+esc(title)+(k==='home'?'':' | KakoBuy Spreadsheet Daily')+'</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+url+'"><script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>'
 let html=shell.replace(/<title>.*?<meta name="description"[^>]*>/,()=>head).replace('href="#home"','href="/"').replace('<nav id="nav"></nav>','<nav id="nav">'+nav.map(([r,t])=>'<a href="'+path(r)+'">'+t+'</a>').join('')+'</nav>').replace('>Loading…</div>',()=>'><div class="staticPage"><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p>'+markup+'</div></div>')
 if(k==='home'){
 const icons=read('src/icons.json')
 const link=(k,v,extra='',cl='')=>'<a class="'+cl+'" href="'+path(k)+'">'+v+extra+'</a>'
 const initial=overview({L:v=>v,tr:v=>v,icon:k=>icons[k],link,esc,stats,glyph:['layout-grid','sport-shoe','hood','shirt','jacket','pants','cap','watch','headphones','volleyball','set','package']})
 const questions=topics.map((t,i)=>t[[2,3,2,2,2,5][i]]).map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')
 const shelf=(key,label,ids)=>'<section><h2>'+link(key,label)+'</h2><div class="grid">'+ids.map(i=>'<article><a href="'+path('item='+i)+(key==='qc'?'?qc=1':'')+'"><div class="pic"><img loading="lazy" src="'+esc(key==='qc'?qc[items[i].id][0]:local.images[items[i].path]||img(items[i]))+'" alt="'+esc(items[i].title)+'"></div><b>'+esc(items[i].title)+'</b><strong>$'+money(items[i])+'</strong></a></article>').join('')+'</div></section>'
 html=html.replace(/<div class="staticPage">[\s\S]*?<\/div>/,()=>initial+'<div class="shelves">'+shelf('daily','Daily picks',stats.daily)+shelf('qc','QC photos',stats.warehouse)+'</div><section class="faq12"><h2>FAQ</h2>'+questions+'</section>')
}
if(k!=='home')html=html.replace('<div id="hero">','<div id="hero" hidden>')
 html=html.replace('<div id="footlinks"></div>',()=>'<div id="footlinks">'+footer+'</div>').replace('<span id="info"></span>','<span id="info">Independent shopping guide. Referral links may earn us a commission.</span>')
 html=html.replace('</head>',()=>languageBoot+'<meta property="og:title" content="'+esc(title)+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+esc(x?img(x):domain+'/cover.png')+'">'+(live?track:'')+'</head>')
 if(live&&!['saved','recent'].includes(key))html=html.replace('noindex,nofollow','index,follow')
 fs.mkdirSync('dist'+slug,{recursive:true});fs.writeFileSync('dist'+slug+'index.html',html)
}
if(new Set(urls).size!==urls.length)throw Error('URL collision')
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>')
fs.writeFileSync('dist/robots.txt',live?'User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
console.log(urls.length,live?'production mode':'preview sitemap entries, noindex')
import {createHash} from 'node:crypto'
const originals={}
const addOriginal=(i,u)=>{
 if(!u?.startsWith('/')||u.startsWith('/uploads/')||!fs.existsSync('dist'+u))return
 const h=createHash('sha256').update(fs.readFileSync('dist'+u)).digest('hex')
 const variants=originals[h]??=[]
 if(!variants.some(([j])=>i===j))variants.push([i,u])
}
for(const [i,u] of read('public/data/extra-photos.json').links)addOriginal(i,u)
for(const [i,x] of items.entries()){
 addOriginal(i,local.images[x.path])
 for(const u of qc[x.id]||[])addOriginal(i,u)
}
fs.writeFileSync('dist/data/originals.json',JSON.stringify(originals))
console.log('Original files',Object.keys(originals).length)

// The older preview URL uses the same localized renderer and navigation.
fs.mkdirSync('dist/first',{recursive:true})
fs.writeFileSync('dist/first/index.html',fs.readFileSync('dist/index.html','utf8').replace('content="index,follow"','content="noindex,nofollow"'))
