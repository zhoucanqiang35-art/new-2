import fs from 'node:fs'
import {catalog} from './src/lib/data.js'
const used=new Set(),files=new Map()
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
 .replace(/<header .*?<\/header>/s,s=>share(s.replace(/<script[^>]*><\/script>/g,''),'html',p.id)+(s.match(/<script[^>]*><\/script>/g)||[]).join(''))
 write(path,h)
}
console.log(files.size,used.size)
