import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('public/data/catalog.json'))
const pages=JSON.parse(fs.readFileSync('server/pages.json'))
const paths={}
for(const x of data){
 const u=new URL(x.path,'https://findspreadsheet.com')
 if(u.origin!=='https://findspreadsheet.com'||!/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.%-]+\.html$/.test(u.pathname)||!/^\d+$/.test(x.id)||paths[x.id])throw Error(x.id+' '+x.s)
 if(!pages[x.id])throw Error('Missing AllProducts mapping '+x.id)
 paths[x.id]=pages[x.id]
}
const files=fs.readdirSync('dist')
fs.mkdirSync('dist/client',{recursive:true})
for(const name of files)fs.renameSync('dist/'+name,'dist/client/'+name)
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('server/price.mjs','utf8')+'\nconst quote=createService('+JSON.stringify(paths)+')\nexport default {fetch(request,env){return ["/api/prices/","/api/prices"].includes(new URL(request.url).pathname)?quote(request):env.ASSETS.fetch(request)}}')
console.log('Allowed product paths',Object.keys(paths).length)