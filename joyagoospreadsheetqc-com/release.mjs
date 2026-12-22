// Run after the regular build only for the custom domain. Previews remain noindex.
import fs from 'node:fs'
const origin='https://www.joyagoospreadsheetqc.com'
const read=p=>fs.readFileSync(p,'utf8')
const products=JSON.parse(read('public/data/items.json'))
const urls=[]
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function publish(path,description){
 const file='dist'+path+'index.html',url=origin+path
 const html=read(file)
 const robots='<meta name="robots" content="noindex,nofollow">'
 if(!html.includes(robots)||!/<h1[ >]/.test(html))throw Error(file)
 let page=html.replace(robots,'<link rel="canonical" href="'+url+'">')
 if(description)page=page.replace(/<meta name="description" content="[^"]*">/,()=>'<meta name="description" content="'+escape(description)+'">')
 fs.writeFileSync(file,page)
 urls.push(url)
}
publish('/')
publish('/products/','Explore Joyagoo finds by category, price and popularity. Switch between curated picks and the full Findspreadsheet catalog.')
publish('/spreadsheet/','Search the Joyagoo spreadsheet by name or Weidian ID and compare prices, listing photos and available warehouse QC photos.')
publish('/qc/','Browse warehouse QC photos by category and Weidian ID. Compare tags, colors and details with the seller’s photos before ordering.')
publish('/guide/','Learn how to order with Joyagoo, check warehouse photos, apply shipping coupons and track a parcel with step-by-step screenshots.')
publish('/faq/','Find answers to 24 questions about Joyagoo orders, fees, inspections, warehouse storage, shipping and delivery.')
for(const x of products){
 const qc=x.qc.length?' Compare '+x.qc.length+' warehouse QC photos.':''
 publish('/product/'+x.id+'/',x.name+' · Weidian '+x.id+'. Check listing photos and catalog price before ordering on Joyagoo.'+qc)
}
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>')
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')
console.log('Production URLs:',urls.length)
