import fs from 'node:fs'
import sharp from 'sharp'
import {catalog} from './src/lib/data.js'
const used=new Set(catalog.map(x=>x.fallback?.split('/').pop())),files=new Map()
const write=(p,s)=>fs.writeFileSync('dist/'+p,s)
function share(part,kind,id){
 const body=part.replaceAll(id,'__WEIDIAN__')
 if(!files.has(body)){
  const name='part'+files.size+'.js'
  files.set(body,name)
  const code=kind==='module'?body.slice(body.indexOf('>')+1,-9):'const s=document.currentScript; s.insertAdjacentHTML("beforebegin",'+JSON.stringify(body)+'.replaceAll("__WEIDIAN__",s.dataset.p||""));'
  write(name,kind==='module'?code:'(()=>{'+code+'})();')
 }
 return kind==='module'?'<script type="module" src="/'+files.get(body)+'"></script>':'<script src="/'+files.get(body)+'" data-p="'+id+'"></script>'
}
for(const p of catalog){
 const path='products/'+p.id+'/index.html'
 let h=fs.readFileSync('dist/'+path,'utf8')
 for(let m of h.matchAll(/\/history\/[^"<> ]+/g))used.add(m[0].split('/').pop())
 h=h.replace(/<details class="agent-menu">.*?<\/details>/s,s=>share(s,'html',p.id))
 .replace(/<script type="module">.*?<\/script>/gs,s=>share(s,'module',p.id))
 .replace(/<dialog class="qc-viewer".*?<\/dialog>/s,s=>share(s,'html',p.id))
 .replace(/<p class="muted"><span>≈.*?<\/p>/s,s=>share(s,'html',p.id))
 .replace(/<header .*?<\/header>/s,s=>share(s.replace(/<script[^>]*><\/script>/g,''),'html',p.id)+(s.match(/<script[^>]*><\/script>/g)||[]).join(''))
 write(path,h)
}
console.log(files.size,used.size)
for(const f of fs.readdirSync('dist/history'))if(!used.has(f))fs.unlinkSync('dist/history/'+f)
for(const f of ['hero-1600.webp','hero-820.webp','hoodie.png','shopping-hero.webp'])fs.rmSync('dist/brand/'+f,{force:true})
const paths=['versions','items'].flatMap(dir=>fs.readdirSync('dist/'+dir).map(f=>'dist/'+dir+'/'+f))
for(let i=0;i<paths.length;i+=6)await Promise.all(paths.slice(i,i+6).map(async path=>{
 let size=fs.statSync(path).size
 if(size<28000)return
 let out=await sharp(path).resize(510,510,{fit:'inside',withoutEnlargement:true}).toBuffer()
 if(out.length<size)fs.writeFileSync(path,out)
}))
for(const f of fs.readdirSync('dist/media').filter(f=>f.startsWith('qc-'))){
 const path='dist/media/'+f
 let out=await sharp(path).resize(960,960,{fit:'inside',withoutEnlargement:true}).webp({quality:84}).toBuffer()
 if(out.length<fs.statSync(path).size)fs.writeFileSync(path,out)
}
