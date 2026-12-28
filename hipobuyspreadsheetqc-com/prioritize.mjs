import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(fs.readFileSync(f))
const products=read('public/catalog.json')
const groups=[
 ['shoes',/sneakers?|running|trainers?|basketball|air max|air force|jordan|dunk|new balance|asics|samba|gel.kayano|yeezy 350|b30|gt cut/i,/slides?|sandals?|clogs?|boots?|slippers?|socks?|laces/i],
 ['t-shirts',/shirts?|\btees?\b|polo|\btops?\b/i,/shorts|pants|trousers|set\b/i],
 ['hoodies-sweaters',/sweaters?|knit|cardigan|cashmere/i,/shorts|pants|hoodie|jacket/i],
 ['pants-shorts',/pants|jeans|joggers|trousers|sweatpants/i,/shorts|boxer|briefs|underwear|hoodie|jacket/i]
]
const buckets=groups.map(([cat,yes,no])=>products.filter(x=>x.cat===cat&&yes.test(x.name)&&!no.test(x.name)).sort((a,b)=>Number(!!b.q.length)-Number(!!a.q.length)||b.rank-a.rank))
const priority=[]
for(let i=0;i<Math.max(...buckets.map(b=>b.length));i++)for(const b of buckets)if(b[i])priority.push(b[i])
const gallery=[]
const albums=buckets.map(group=>group.filter(x=>x.q.length||x.refs?.length))
for(let i=0;i<Math.max(...albums.map(b=>b.length));i++)for(const b of albums)if(b[i])gallery.push(b[i])
for(const rows of [priority,gallery]){
 assert.equal(new Set(rows.map(x=>x.id)).size,rows.length)
 rows.slice(0,48).forEach((x,i)=>assert.equal(x.cat,groups[i%4][0]))
}
console.log(buckets.map(b=>b.length),gallery.slice(0,12).map(x=>x.name))
for(const f of ['src/meta.json','public/meta.json']){
 const data=read(f)
 data.gallery=gallery.map(x=>x.id)
 if(f.startsWith('public'))data.priority=priority.map(x=>x.id)
 fs.writeFileSync(f,JSON.stringify(data))
}
