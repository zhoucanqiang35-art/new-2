import fs from 'node:fs'
const base='https://kakobuyspreadsheetpicks.com/'
const catalog=JSON.parse(fs.readFileSync('public/data/catalog.json'))
const template=fs.readFileSync('dist/item/index.html','utf8')
const urls=new Set(['','finds/','image-search/','faq/','how-to-buy/','blog/','picks/under-30/','picks/with-qc/'])
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
for(const p of catalog){
 const id=p.weidianId,path='item/'+id+'/',name=esc(p.name),usd=(Number(p.price)/7.26).toFixed(2)
 if(!/^\d+$/.test(id)||urls.has(path)||!Number.isFinite(+usd))throw Error(id)
 const buy='https://item2.kakobuy.com/item/details?url='+encodeURIComponent('https://weidian.com/item.html?itemID='+id)
 const html=template.replace('noindex,follow','index,follow,max-image-preview:large').replace(base+'item/',base+path)
 .replace(/<title>.*?<\/title>/,()=>'<title>'+name+' | KakoBuy Spreadsheet Picks</title>')
 .replace(/<meta name="description"[^>]+>/,()=>'<meta name="description" content="'+name+' on KakoBuy. Estimated price $'+usd+' before shipping. Check photos, options and current availability for Weidian '+id+'.">')
 .replace('Loading product…',()=>'<h1>'+name+'</h1><img style="max-width:100%" width="420" src="'+esc(p.image)+'" alt="'+name+'"><p>$'+usd+'</p><a rel="sponsored noopener" href="'+buy+'">Buy on KakoBuy</a>')
 if(!html.includes(buy)||!html.includes(base+path)||html.includes('noindex'))throw Error(path)
 fs.mkdirSync('dist/'+path,{recursive:true})
 fs.writeFileSync('dist/'+path+'index.html',html)
 urls.add(path)
}
for(const path of urls)if(!fs.existsSync('dist/'+path+'index.html'))throw Error(path)
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...urls].map(p=>'<url><loc>'+base+p+'</loc></url>').join('\n')+'</urlset>')
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
console.log(urls.size,'sitemap entries')
