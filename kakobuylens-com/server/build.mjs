import {brandLabel,localTitle} from '../public/brand-names.js'
import {alternates,locales} from './localize.mjs'
import {repeatedNames} from '../public/search-tools.js'
import {detail,displayTitle} from '../public/detail.js'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const read=p=>fs.readFileSync(p,'utf8'), write=(p,t)=>fs.writeFileSync(p,t)
const d=JSON.parse(read('dist/catalog.json')),host='https://kakobuylens.com',prod=process.env.MAX_PUBLIC==='yes',preview=process.env.MAX_WORKER==='yes'
// Only the detail page needs a complete gallery. Keep image search order identical.
const repeated=repeatedNames(d)
const cards=d.map(({id,n,t,c,i,u,yuan,q,refs,supp,suppKind,g,thumb})=>({id,n,t,c,i,u,yuan,q,sameName:repeated.has(id)||undefined,refs:refs?.slice(0,1),supp:supp?.slice(0,1),suppKind,g:g.slice(0,1),thumb}))
write('dist/cards-v29.json',JSON.stringify(cards))
const brandIndex=new Map(cards.map(x=>[x.id,x]))
const brands=JSON.parse(read('src/brand-pages.json'))
for(const l of locales.slice(1)){
 const path='dist/lang/'+l+'.json',dict=JSON.parse(read(path))
 dict.brands=Object.fromEntries(brands.map(({name})=>[name,brandLabel(name,l)]))
 for(const [id,title] of Object.entries(dict.titles))dict.titles[id]=localTitle(title,l)
 write(path,JSON.stringify(dict))
}
for(const brand of brands){
 write('dist/brands/'+brand.slug+'/items.json',JSON.stringify(brand.ids.map(id=>brandIndex.get(id))))
}
write('dist/partners-v35.json',read('public/partners.json'))
const owners=JSON.parse(read('server/verified-stores.json'))
const approved=new Set(['1823310451','1696846451','1789121139'])
const imageIds=JSON.parse(read('dist/eligible.json'))
const eligible=new Set(imageIds)
if(d.some((x,i)=>imageIds[i]!==x.id))throw Error('Photo index order mismatch')
if(d.length!==eligible.size||d.some(x=>!eligible.has(x.id)||!approved.has(owners[x.id])))throw Error('Unverified Weidian catalog')
const template=read('dist/product/index.html'),escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ids={},packs={},urls=fs.readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('index.html')&&!['compare/index.html','product/index.html','saved/index.html','language/index.html','currency/index.html'].includes(p)).map(p=>'/'+p.slice(0,-10))
fs.appendFileSync('dist/_redirects','\n/brands/a-bathing-ape /brands/bape/ 301\n/brands/a-bathing-ape/ /brands/bape/ 301\n')
for(let n=0;n<=10;n++){
 const from=n?'/guides/'+n:'/guides',to='/how-to-buy/#'+(n?'tip-'+n:'tips')
 fs.appendFileSync('dist/_redirects',from+' '+to+' 301\n'+from+'/ '+to+' 301\n')
}
const groups={'shoes':'shoes','hoodies-sweaters':'hoodies','jackets':'jackets','t-shirts':'t-shirts','pants-shorts':'pants',headwear:'hats',accessories:'accessories',electronics:'electronics',jersey:'jerseys',ShortSets:'sets','other-stuff':'other'}
const indexed={}
for(const x of d){
 if(repeated.has(x.id))x.sameName=true
 const t=displayTitle(x),{id,n,s,c,i,q,u}=x,source=new URL(s),path='/product/'+id+'/',link=host+path
 if(!/^\d{7,15}$/.test(id)||ids[id]||source.origin!=='https://findspreadsheet.com'||!/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.%-]+\.html$/.test(source.pathname))throw Error(id)
 ids[id]=[source.pathname,n];urls.push(path)
 const group=groups[c],img=new URL(i,host).href
 ;(indexed[group]??=[]).push('<a href="'+path+'">'+escape(t)+' · '+id+'</a>')
 const desc=escape(t+' · Weidian '+id+' · '+(q.length?q.length+' archived warehouse photos. ':'Seller listing. ')+'Review options and price on KakoBuy Lens.')
 const title=escape(t+' – '+id+' | KakoBuy Lens')
 const schema=JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:t,url:link,primaryImageOfPage:img,mainEntity:{'@type':'Product',name:t,sku:id,image:img,url:link}}).replaceAll('<','\\u003c')
 const item=JSON.stringify(x).replaceAll('<','\\u003c')
 const html=alternates(template.replaceAll('Product details | KakoBuy Lens',()=>title).replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,(_,prefix)=>prefix+desc).replaceAll(host+'/product/"',link+'"').replace(/<meta property="og:image"[^>]+>/,()=>'<meta property="og:image" content="'+escape(img)+'"><script type="application/ld+json">'+schema+'</script>').replace('name="robots" content="noindex"','name="robots" content="'+(prod?'index,follow':'noindex')+'"').replace('Loading…',()=>detail(x)+'<script type="application/json" id="entry">'+item+'</script>'))
 if(preview)(packs[Number(id)%128]??={})[id]=html
 else{fs.mkdirSync('dist'+path,{recursive:true});write('dist'+path+'index.html',html)}
}
for(const [key,links] of Object.entries(indexed)){
 const path='dist/'+key+'/index.html'
 write(path,read(path).replace('</main>',()=>'<details class="listingIndex wrap"><summary data-t>All finds</summary>'+links.join('')+'</details></main>'))
}
write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(p=>'<url><loc>'+host+p+'</loc></url>').join('')+'</urlset>')
for(const path of urls.filter(u=>!u.startsWith('/product/'))){
 const file='dist'+path+'index.html'
 if(fs.existsSync(file))write(file,alternates(read(file)))
}
write('dist/robots.txt','User-agent: *\n'+(prod?'Allow: /\nSitemap: '+host+'/sitemap.xml\nSitemap: '+host+'/image-sitemap.xml\n':'Disallow: /\n'))
console.log('Product pages',d.length,'Sitemap',urls.length)
// Only ship media for the approved catalog. Keep the complete offline archive in source.
const activeHistory=new Set(d.flatMap(x=>[x.i,...x.g,...x.q,...(x.refs||[]),...(x.supp||[])]))
for(const file of fs.readdirSync('dist/history')){
 if(/^\d{10}-/.test(file)&&!activeHistory.has('/history/'+file)&&!eligible.has(file.slice(0,10)))fs.unlinkSync('dist/history/'+file)
}
if(preview){
 // Use compact thumbnails only for references that have a verified larger copy.
 const {default:sharp}=await import('sharp')
 const refs=d.flatMap(x=>Object.entries(x.zoomRefs||{}))
 for(let i=0;i<refs.length;i+=6)await Promise.all(refs.slice(i,i+6).map(async ([thumb,full])=>{
  const file='dist'+thumb
  const small=await sharp('dist'+full).resize(320,320,{fit:'inside',withoutEnlargement:true}).webp({quality:77}).toBuffer()
  if(small.length<fs.statSync(file).size)write(file,small)
 }))
 const files=fs.readdirSync('dist')
 fs.mkdirSync('dist/client');fs.mkdirSync('dist/server')
 for(const name of files)fs.renameSync('dist/'+name,'dist/client/'+name)
 for(const [k,obj] of Object.entries(packs))write('dist/client/pages-'+k+'.bin',gzipSync(JSON.stringify(obj)))
 write('dist/server/index.js',read('server/price.mjs')+'\nconst quote=createService('+JSON.stringify(ids)+')\n'+read('server/options.mjs')+'\nconst needsOptions='+read('src/missing.json')+'\n'+read('server/feed.mjs')+'\nconst catalogFeed=createFeed(quote)\n'+read('server/localize.mjs')+'\n'+read('server/worker.mjs'))
}
const xml=s=>s.replaceAll('&','&amp;')
const images=d.map(x=>'<url><loc>'+host+'/product/'+x.id+'/</loc>'+[x.thumb||x.i,...x.q].filter(i=>i.startsWith('/')||i.startsWith('https://findspreadsheet.com/')).map(i=>'<image:image><image:loc>'+xml(new URL(i,host).href)+'</image:loc></image:image>').join('')+'</url>').join('')
write('dist/'+(preview?'client/':'')+'image-sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+images+'</urlset>')

if(prod){
 const code=['price','feed','options','localize','hydrate','pages'].map(name=>read('server/'+name+'.mjs')).join('\n')
 write('dist/_worker.js',code+'\nconst needsOptions='+read('src/missing.json')+'\n')
 const worker=read('dist/_worker.js').replace('const catalogFeed=createFeed(quote)','const quote=createService('+JSON.stringify(ids)+')\nconst catalogFeed=createFeed(quote)')
 write('dist/_worker.js',worker)
 fs.appendFileSync('dist/_redirects','\n/all-products /spreadsheet/ 302\n/all-products/ /spreadsheet/ 302\n')
 write('dist/_routes.json',JSON.stringify({version:1,include:['/*'],exclude:['/refs/*','/history/*','/zoom/*','/tiles29/*','/variant-photos/*','/versions/*','/qsmall/*','/items/*','/styles/*','/options/*','/lang/*','/guide/*','/marks/*','/agents/*','/shared/*','/dept/*','/all-images.bin']}))
}
