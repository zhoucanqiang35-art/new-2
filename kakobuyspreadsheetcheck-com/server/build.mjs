import "./routes.mjs"
import fs from 'node:fs'
import z from 'node:zlib'
const read=f=>fs.readFileSync('dist/client/'+f)
const {sources}=JSON.parse(z.gunzipSync(read('items.bin')))
const data=JSON.parse(read('db.json')),index={}
for(const x of data){
 const path=sources[x.id]
 if(!/^\/[a-zA-Z0-9_-]+\/[^?#]+\.html$/.test(path)||!/^\d+$/.test(x.id)||index[x.id]||x.u!==+(x.cn/7.26).toFixed(2))throw Error(x.id+' '+path)
 index[x.id]=[x.n,path,x.t,x.i]
}
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('server/live.mjs','utf8')+'\n'+fs.readFileSync('server/worker.mjs','utf8')+'\nconst index='+JSON.stringify(index)+'\n')
