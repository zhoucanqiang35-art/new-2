import fs from 'node:fs'
import {ga,bing} from './tracking.js'
const root='https://usfansspreadsheetpicks.com'
const urls=[]
const tags=(bing?'<meta name="msvalidate.01" content="'+bing+'">':'')+(ga?'<script async src="https://www.googletagmanager.com/gtag/js?id='+ga+'"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","'+ga+'");</script>':'')
for(const file of fs.readdirSync('dist',{recursive:true}).filter(x=>x.endsWith('index.html'))){
 const dest='dist/'+file,path='/'+file.slice(0,-10)
 const indexable=!/^\/(saved|search|brands)\//.test(path)&&!path.includes('/page/')
 const url=root+path
 let html=fs.readFileSync(dest,'utf8')
 if(indexable){html=html.replace('noindex,nofollow','index,follow,max-image-preview:large');urls.push(url)}
 const canonical=path==='/brands/'?root+'/spreadsheet/':url
 html=html.replace('</head>',()=>'<link rel="canonical" href="'+canonical+'">'+tags+'</head>')
 if(!html.includes('rel="canonical"')||indexable&&html.includes('noindex,nofollow'))throw Error(path)
 fs.writeFileSync(dest,html)
}
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.sort().map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>')
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+root+'/sitemap.xml\n')
fs.writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/api/*'],exclude:[]}))
console.log('Sitemap URLs:',urls.length)
