import fs from 'node:fs'
const db=JSON.parse(fs.readFileSync('public/items.json'))
const worker=fs.readFileSync('worker/index.js','utf8').replace('/*CATALOG*/{}',()=>JSON.stringify(Object.fromEntries(db.map(p=>[p[1],p[6]]))))
 fs.writeFileSync('dist/_worker.js',worker)
 fs.writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/api/*'],exclude:[]}))
