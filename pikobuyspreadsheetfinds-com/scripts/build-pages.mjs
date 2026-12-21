import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const origin='https://pikobuyspreadsheetfinds.com'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const json=v=>JSON.stringify(v).replaceAll('<','\\u003c')
const schema=obj=>'<script type="application/ld+json">'+json({'@context':'https://schema.org',...obj})+'</script>'
const crumb=names=>schema({'@type':'BreadcrumbList',itemListElement:names.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:origin+path}))})
const pages={
 '':['PikoBuy Spreadsheet Finds – 8,000+ Products & QC Photos','Explore the PikoBuy spreadsheet, compare prices, search by photo and check warehouse QC pictures before ordering.'],
 products:['All products','Browse the PikoBuy product catalog by category, price and popularity. Open a listing for photos, prices and the original seller link.'],
 categories:['Categories','Explore shoes, hoodies, jackets, accessories and more. Browse PikoBuy spreadsheet finds by category.'],
 qc:['Warehouse QC photos','Browse verified warehouse photo sets by Weidian item number and compare product details before shipping.'],
 guides:['Shopping guide','Follow six illustrated steps for buying on PikoBuy, checking warehouse photos, choosing a shipping route and tracking your parcel.'],
 faq:['PikoBuy FAQ','Find answers to 32 questions about ordering, prices, warehouse inspection, returns and international shipping with PikoBuy.'],
 search:['Image search','Upload a product photo to search this catalog for similar listings and compare their details.'],
 saved:['Saved products','Review the products saved on this device.']
}
export function buildPages({dir}){
 const root=fileURLToPath(dir),read=p=>readFileSync(join(root,p),'utf8')
 const write=(p,s)=>writeFileSync(join(root,p),s)
 const publish=process.env.PIKOBUY_PUBLIC==='1'
 const paths=[]
 function metadata(path,title,description,extra='',index=true){
  if(index)paths.push(path)
  const tags=publish?'<meta name="msvalidate.01" content="E34A6C20A8A058592D1DC4B20523F6CB"><script async src="https://www.googletagmanager.com/gtag/js?id=G-BEQXM9CM5R"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","G-BEQXM9CM5R");</script>':''
  return '<meta name="robots" content="'+(publish&&index?'index,follow':'noindex,nofollow')+'">'+tags+'<title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+origin+path+'">'+extra
 }
 const home=read('index.html')
 const replace=(html,meta)=>html.replace(/<meta name="robots"[^>]+>[\s\S]*?<link rel="icon"/,()=>meta+'<link rel="icon"')
 for(const [key,[title,desc]] of Object.entries(pages)){
  const path=key?'/'+key+'/':'/',file=path.slice(1)+'index.html'
  const extra=key?crumb([['Home','/'],[title,path]]):schema({'@type':'WebSite',name:'PikoBuy Spreadsheet Finds',url:origin+'/'})
  write(file,replace(read(file),metadata(path,title+(key?' | PikoBuy Spreadsheet':''),desc,extra,key!=='saved')))
 }
 const data=JSON.parse(read('catalog-data.json')).items
 const photos=JSON.parse(read('data/warehouse.json'))
 const exact={}
 for(const [id,files] of Object.entries(photos)){
  for(const file of files){
   const hash=createHash('sha256').update(readFileSync(join(root,file))).digest('hex')
   if(exact[hash]&&exact[hash]!==id)throw Error('Ambiguous warehouse photo '+file)
   exact[hash]=id
  }
 }
 const covers=new Map()
 for(const {id,thumb} of data){
  if(!thumb)continue
  const hash=createHash('sha256').update(readFileSync(join(root,thumb))).digest('hex')
  if(!exact[hash])covers.set(hash,covers.has(hash)&&covers.get(hash)!==id?null:id)
 }
 for(const [hash,id] of covers)if(id)exact[hash]=id
 const index=JSON.parse(read('data/visual-photos.json'))
 write('data/search-meta.json',json({products:index.products,photos:index.photos.length,key:index.imageIndexKey,exact}))
 const cats=new Map(JSON.parse(readFileSync('src/categories.json','utf8')).map(([key,name])=>[key,name]))
 const routes=JSON.parse(readFileSync('src/routes.json','utf8'))
 const picks=JSON.parse(readFileSync('src/featured.json','utf8'))
 const mini=data.filter(x=>picks.includes(x.path)||['7844383691','7868248009'].includes(x.id))
 write('data/landing.json',json(mini.map(({gallery,...x})=>x)))
 for(const [lang] of JSON.parse(readFileSync('src/lang.json','utf8')).slice(1)){
  const {titles}=JSON.parse(read('data/catalog-i18n/'+lang+'.json'))
  write('data/landing-'+lang+'.json',json({titles:Object.fromEntries(mini.map(x=>[x.path,titles[x.path]]))}))
 }
 for(const [slug,params] of Object.entries(routes)){
  const path='/'+slug+'/'
  const label=params.cat?cats.get(params.cat):({'pikobuy-finds':'Featured finds','under-30':'Under $30','new-arrivals':'New arrivals','popular-finds':'Popular picks'})[slug]
  const title=params.cat?'PikoBuy '+label+' Spreadsheet':'PikoBuy '+label
  let rows=params.cat?data.filter(x=>x.category===params.cat):params.usd?data.filter(x=>Number((x.price/7.26).toFixed(2))<30):params.sort?[...data].sort((a,b)=>params.sort==='1'?b.date-a.date:b.views-a.views):picks.map(k=>data.find(x=>x.path===k))
  const description='Browse '+rows.length+' '+label.toLowerCase()+' in PikoBuy Spreadsheet Finds. Compare prices, seller links and available warehouse photos.'
  const tiles=rows.slice(0,48).map(x=>'<div class="card"><a href="/product/'+x.id+'/"><div class="photo"><img loading="lazy" referrerpolicy="no-referrer" src="'+esc(x.thumb||new URL(x.image,'https://findspreadsheet.com').href)+'" alt="'+esc(x.title)+'"></div><b>'+esc(x.title)+'</b><span class="price">$'+(x.price/7.26).toFixed(2)+'</span></a></div>').join('')
  const meta=metadata(path,title+' | PikoBuy Finds',description,crumb([['Home','/'],['All products','/products/'],[label,path]]))
  const html=replace(read('products/index.html'),meta).replace(/<h1>[\s\S]*?<\/h1>/,'').replace('data-screen="products"','class="results" data-screen="'+slug+'"').replace(/<div id="grid">[\s\S]*?<div id="pages">/,()=>'<div id="grid">'+tiles+'</div><div id="pages">').replace(/<h2 data-t id="heading"[^>]*>.*?<\/h2>/,'<h1 id="heading">'+esc(title)+'</h1>')
  if(!html.includes('class="results"')||!html.includes('id="grid"'))throw Error('Invalid landing page '+slug)
  mkdirSync(join(root,path),{recursive:true});write(path+'index.html',html)
 }
 const productShell=home.slice(0,home.indexOf('<main ')).replace('data-screen="home"','data-screen="product" class="viewItem"')
 const end=home.slice(home.indexOf('<footer>')).replace(/<dialog[\s\S]*?<\/dialog>/,'')
 if(!productShell.includes('<header')||!end.includes('type="module"'))throw Error('Unexpected Astro shell')
 const ids=new Set()
 for(const item of data){
  const {id,title,category,price}=item
  if(!/^\d{8,}$/.test(id)||ids.has(id))throw Error('Invalid or duplicate product ID '+id)
  ids.add(id)
  const path='/product/'+id+'/',url=origin+path,usd=(price/7.26).toFixed(2)
  const img=item.thumb||item.image,photo=new URL(img,item.thumb?origin:'https://findspreadsheet.com').href
  const buy='https://www.pikobuy.com/product/detail?'+new URLSearchParams({productUrl:'https://weidian.com/item.html?itemID='+id})
  const desc=title+' · Weidian '+id+'. Compare the US$'+usd+' catalog price, product photos and seller details. Confirm the final price on PikoBuy.'
  const extra=crumb([['Home','/'],['All products','/products/'],[title,path]])+schema({'@type':'Product',name:title,sku:id,url,image:photo,description:desc,category:cats.get(category),offers:{'@type':'Offer',price:usd,priceCurrency:'USD',url:buy}})
  const meta=metadata(path,title+' | '+id+' | PikoBuy Spreadsheet',desc,extra)
  const body='<section class="wrap" id="item"><div class="crumb"><a href="/products/">All products</a> / '+esc(cats.get(category))+'</div><div class="detail"><div class="frame"><h1>'+esc(title)+'</h1><img class="big" referrerpolicy="no-referrer" alt="'+esc(title)+'" src="'+esc(img.startsWith('/uploads/')?photo:img)+'"></div><div class="order"><p>Weidian item '+id+'</p><div class="price">$'+usd+'</div><a class="cta" rel="sponsored noopener" href="'+esc(buy)+'">Buy on PikoBuy</a><p>Confirm availability and the final price on PikoBuy.</p><a href="/guides/">How to buy</a></div></div></section>'
  mkdirSync(join(root,path),{recursive:true})
  write(path+'index.html',replace(productShell,meta)+body+'<script type="application/json" id="productData">'+json({item,qc:{[id]:photos[id]||[]}})+'</script>'+end)
 }
 write('data/list.json',json(data.map(({gallery,...row})=>row)))
 write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('')+'</urlset>')
 write('robots.txt',publish?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
 console.log('Generated',ids.size,'products and',paths.length,'sitemap entries')
}
