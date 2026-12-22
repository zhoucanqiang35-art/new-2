import fs from 'node:fs'
import path from 'node:path'
const root='https://hipobuyspreadsheetfinds.com',live=process.argv.includes('--live')
const urls=[], products=JSON.parse(fs.readFileSync('public/data/catalog.json')).map(x=>[x.weidianId,x])
const byId=new Map(products)
const files=fs.readdirSync('dist',{recursive:true}).filter(f=>path.basename(f)==='index.html')
const inject=data=>'<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>'
const descriptions={about:'How Hipobuy Spreadsheet Finds uses FindSpreadsheet data, product links, local bookmarks and referral links.',categories:'Browse the Hipobuy spreadsheet by category, from sneakers and hoodies to accessories and electronics.',guides:'Follow the illustrated Hipobuy guide from signup and placing an order through warehouse QC, consolidation and parcel tracking.',faq:'Answers to 24 Hipobuy questions about product links, coupons, payments, QC photos, storage and international delivery.','qc-photos':'Browse verified warehouse QC photos by Weidian item number. Compare the pictures with each seller listing before ordering.',saved:'Review your saved Hipobuy finds on this device.'}
for(const file of files){
 const route='/'+file.replace(/index\.html$/,'')
 const url=root+route,section=route.split('/')[1],x=byId.get(route.split('/')[2])
 const target='dist/'+file
 let html=fs.readFileSync(target,'utf8')
 if(!html.includes('noindex,nofollow'))throw Error('Missing preview protection: '+file)
 const allow=section!=='saved'
 if(allow)urls.push(url)
 if(live&&allow)html=html.replace('noindex,nofollow','index,follow,max-image-preview:large')
 let tags='<link rel="canonical" href="'+url+'"/><meta property="og:url" content="'+url+'"/>'
 if(descriptions[section])tags+='<meta name="description" content="'+descriptions[section]+'"/>'
 const img=x?new URL(fs.existsSync('public/p/'+x.id+'.jpg')?'/p/'+x.id+'.jpg':x.image,root).href:root+'/logo.png'
 tags+='<meta property="og:image" content="'+img.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"/>'
 if(x){
  tags+=inject({'@context':'https://schema.org','@type':'Product',name:x.name,image:[img],sku:x.weidianId,url,category:x.category,offers:{'@type':'Offer',url:'https://hipobuy.com/product/weidian/'+x.weidianId,price:(+x.detailPrice/7.26).toFixed(2),priceCurrency:'USD'}})
  tags+=inject({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['Home',root+'/'],['Hipobuy Spreadsheet Finds',root+'/finds/'],[x.name,url]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))})
 }
 if(live){
  const ga=process.env.GA4_ID,bing=process.env.BING_VERIFY
  if(/^G-[A-Z0-9]+$/.test(ga))tags+='<script async src="https://www.googletagmanager.com/gtag/js?id='+ga+'"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","'+ga+'");</script>'
  if(/^[a-f\d]{32}$/i.test(bing))tags+='<meta name="msvalidate.01" content="'+bing+'"/>'
 }
 fs.writeFileSync(target,html.replace('</head>',()=>tags+'</head>'))
}
fs.writeFileSync('dist/robots.txt',live?'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+root+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
if(live){
 fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.sort().map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'</urlset>')
 fs.writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/api/item/*','/api/prices'],exclude:[]}))
}
console.log({live,pages:files.length,indexable:live?urls.length:0})
