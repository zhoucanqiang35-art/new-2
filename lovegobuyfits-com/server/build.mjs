import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('public/data/catalog.json'))
const paths={}
for(const x of data){
 const u=new URL(x.path,'https://findspreadsheet.com')
 if(u.origin!=='https://findspreadsheet.com'||!/^\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.%-]+\.html$/.test(u.pathname)||!/^\d+$/.test(x.id)||paths[x.id])throw Error(x.id+' '+x.s)
 paths[x.id]=[u.pathname,x.path.match(/-(\d+)-*\.html$/)[1]]
}
fs.writeFileSync('dist/_worker.js',fs.readFileSync('server/price.mjs','utf8')+'\nconst quote=createService('+JSON.stringify(paths)+')\nexport default {fetch(request,env){return new URL(request.url).pathname==="/api/prices"?quote(request):env.ASSETS.fetch(request)}}')
fs.writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/api/prices'],exclude:[]}))
console.log('Allowed product paths',Object.keys(paths).length)
