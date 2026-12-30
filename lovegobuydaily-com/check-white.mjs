import fs from 'node:fs'
import assert from 'node:assert/strict'
const s=fs.readFileSync('dist/client/index.html','utf8')
for(const x of ['New Arrivals','Price Drops','daily-cover.webp','/new-arrivals/','/price-drops/'])assert(!s.includes(x),x)
const links=new Set([...s.matchAll(/(?:href|src)="(\/[^"]+)"/g)].map(m=>new URL(m[1],'https://lovegobuydaily.com').pathname))
for(const path of links)assert(fs.existsSync('dist/client'+path),path)
assert(links.has('/categories/'))
assert.equal([...links].filter(p=>p!=='/categories/'&&p.startsWith('/categories/')).length,12)
assert(fs.readFileSync('dist/client/categories/fitness/index.html','utf8').includes('72 products'))
console.log('Passed',links.size)
const targets=['/','/categories/','/spreadsheet/','/qc-photos/','/blog/','/how-to-buy/','/faq/','/saved/','/menu/','/language/','/currency/']
for(const path of targets){
 const doc=fs.readFileSync('dist/client'+path+'index.html','utf8')
 const header=doc.match(/<header\b[^]*?<\/header>/)[0]
 assert(!header.includes('href="/categories/"'))
 for(const href of targets.filter(x=>x!=="/categories/"))assert(header.includes('href="'+href+'"'),path+' -> '+href)
 assert(header.includes('https://www.lovegobuy.com/?invite_code=HR595U'))
 if(path==='/language/')assert.equal([...doc.matchAll(/data-choice="/g)].length,22)
}
console.log('Verified header on',targets.length,'pages')
