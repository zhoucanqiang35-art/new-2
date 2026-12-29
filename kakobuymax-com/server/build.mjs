import {detail} from '../public/detail.js'
import fs from 'node:fs'

const read=p=>fs.readFileSync(p,'utf8'), write=(p,t)=>fs.writeFileSync(p,t)
const d=JSON.parse(read('dist/catalog.json')),host='https://kakobuymax.com',prod=process.env.MAX_PUBLIC==='yes'
// Only the detail page needs a complete gallery. Keep image search order identical.
const cards=d.map(({id,n,t,c,i,u,yuan,q,refs,supp,suppKind,g,thumb})=>({id,n,t,c,i,u,yuan,q,refs:refs?.slice(0,1),supp:supp?.slice(0,1),suppKind,g:g.slice(0,1),thumb}))
write('dist/cards-v29.json',JSON.stringify(cards))
const brandIndex=new Map(cards.map(x=>[x.id,x]))
for(const brand of JSON.parse(read('src/brand-pages.json'))){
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
const pricePages=JSON.parse(read('src/price-pages.json'))
const ids={},packs={},urls=fs.readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('index.html')&&!['product/index.html','saved/index.html','language/index.html','currency/index.html'].includes(p)).map(p=>'/'+p.slice(0,-10))
const groups={'shoes':'shoes','hoodies-sweaters':'hoodies','jackets':'jackets','t-shirts':'t-shirts','pants-shorts':'pants',headwear:'hats',accessories:'accessories',electronics:'electronics',jersey:'jerseys',ShortSets:'sets','other-stuff':'other'}
const indexed={}
for(const x of d){
 const {id,n,t,s,c,i,q,u}=x,source=new URL(s),path='/product/'+id+'/',link=host+path
 if(!/^\d{7,15}$/.test(id)||ids[id]||source.origin!=='https://findspreadsheet.com'||!/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.%-]+\.html$/.test(source.pathname))throw Error(id)
 if(!Number.isInteger(pricePages[id]))throw Error(id)
 ids[id]=[source.pathname,n,pricePages[id]];urls.push(path)
 const group=groups[c],img=new URL(i,host).href
 ;(indexed[group]??=[]).push('<a href="'+path+'">'+escape(t)+' · '+id+'</a>')
 const desc=escape(t+' · Weidian '+id+' · '+(q.length?q.length+' archived warehouse photos. ':'Seller listing. ')+'Review options and price on KakoBuy Max.')
 const title=escape(t+' – '+id+' | KakoBuy Max')
 const schema=JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:t,url:link,primaryImageOfPage:img,mainEntity:{'@type':'Product',name:t,sku:id,image:img,url:link}}).replaceAll('<','\\u003c')
 const item=JSON.stringify(x).replaceAll('<','\\u003c')
 const html=template.replaceAll('Product details | KakoBuy Max',()=>title).replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,(_,prefix)=>prefix+desc).replaceAll(host+'/product/"',link+'"').replace(/<meta property="og:image"[^>]+>/,()=>'<meta property="og:image" content="'+escape(img)+'"><script type="application/ld+json">'+schema+'</script>').replace('name="robots" content="noindex"','name="robots" content="'+(prod?'index,follow':'noindex')+'"').replace('Loading…',()=>detail(x)+'<script type="application/json" id="entry">'+item+'</script>')
 {fs.mkdirSync('dist'+path,{recursive:true});write('dist'+path+'index.html',html)}
}
for(const [key,links] of Object.entries(indexed)){
 const path='dist/'+key+'/index.html'
 write(path,read(path).replace('</main>',()=>'<details class="listingIndex wrap"><summary data-t>All finds</summary>'+links.join('')+'</details></main>'))
}
write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(p=>'<url><loc>'+host+p+'</loc></url>').join('')+'</urlset>')
write('dist/robots.txt','User-agent: *\n'+(prod?'Allow: /\nSitemap: '+host+'/sitemap.xml\n':'Disallow: /\n'))
console.log('Product pages',d.length,'Sitemap',urls.length)
// Only ship media for the approved catalog. Keep the complete offline archive in source.
const activeHistory=new Set(d.flatMap(x=>[x.i,...x.g,...x.q,...(x.refs||[]),...(x.supp||[])]))
for(const file of fs.readdirSync('dist/history')){
 if(/^\d{10}-/.test(file)&&!activeHistory.has('/history/'+file)&&!eligible.has(file.slice(0,10)))fs.unlinkSync('dist/history/'+file)
}
