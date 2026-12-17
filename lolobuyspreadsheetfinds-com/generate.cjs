const fs=require('node:fs'),vm=require('node:vm')
const base='https://lolobuyspreadsheetfinds.com'
const index=fs.readFileSync('dist/index.html','utf8')
const data=vm.runInNewContext(fs.readFileSync('dist/data.js','utf8')+';a')
const routes=new Map([['','LoloBuy Spreadsheet Finds'],['catalog','LoloBuy Spreadsheet'],['guide','LoloBuy Shopping Guide'],['faq','LoloBuy FAQ'],['qc','Warehouse QC Photos']])
for(const x of data){
 if(!/^\d+(?:-\d+)?$/.test(x.key)||! /^[\w-]+$/.test(x.category)||routes.has('product/'+x.key))throw Error('Unexpected product '+x.key)
 routes.set('catalog/'+x.category,x.category.replace(/-/g,' ')+' | LoloBuy Spreadsheet')
 routes.set('product/'+x.key,x.title+' | LoloBuy Spreadsheet Finds')
}
const xml=[]
for(const [route,title] of routes){
 const url=base+'/'+route
 const safe=title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const page=index.replace(/<title>.*?<\/title>/,()=>'<title>'+safe+'</title><link rel="canonical" href="'+url+'">')
 const dest='dist/'+(route||'index')+'.html'
 fs.mkdirSync(require('node:path').dirname(dest),{recursive:true})
 fs.writeFileSync(dest,page)
 xml.push('<url><loc>'+url+'</loc></url>')
}
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+xml.join('')+'</urlset>')
console.log('Products',data.length,'Sitemap',routes.size)
