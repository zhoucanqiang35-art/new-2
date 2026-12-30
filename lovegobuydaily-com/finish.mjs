import fs from 'node:fs'
import assert from 'node:assert/strict'
const root='dist/client/'
const service=fs.readFileSync('dist/server/index.js','utf8')
fs.writeFileSync(root+'_worker.js',service)
fs.writeFileSync(root+'_routes.json',JSON.stringify({version:1,include:['/api/prices','/api/prices/*'],exclude:[]}))
const files=fs.readdirSync(root,{recursive:true}).filter(p=>fs.statSync(root+p).isFile())
assert(files.length<20000)
assert(files.every(p=>fs.statSync(root+p).size<25*1024*1024))
const sitemap=fs.readFileSync(root+'sitemap.xml','utf8')
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
assert.equal(new Set(urls).size,urls.length)
for(const url of urls){
 const path=new URL(url).pathname
 assert(url==='https://lovegobuydaily.com'+path)
 const html=fs.readFileSync(root+path+'index.html','utf8')
 assert(!html.includes('noindex')&&html.includes('rel="canonical" href="'+url+'"'),url)
}
console.log(files.length,'files;',urls.length,'indexable URLs')
