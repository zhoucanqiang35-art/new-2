import {createFeed} from './feed.mjs'
import index from './routes.json' with {type:'json'}
const feed=createFeed(index)
let init
// Isolate-local snapshot, backed by Cloudflare Cache API when no D1 binding exists.
const memory=new Map()
function edgeStore(request){
 const cache=typeof caches==='undefined'?null:caches.default
 const url=new URL(request.url)
 url.search=''
 const key=p=>url.origin+'/api/prices/cache/'+p
 function prepare(sql){
  if(sql.startsWith('SELECT'))return {all:async()=>({results:Array.from(memory.values())})}
  return {bind:(...a)=>({a,run:async()=>{
   const [checked,payload,rate,page,lease]=a
   if(memory.get(page)?.lease!==lease)return
   const row={page,checked,payload,rate,lease:0}
   memory.set(page,row)
   if(cache)await cache.put(key(page),Response.json(row,{headers:{'Cache-Control':'public, max-age=90'}})).catch(()=>{})
  }})}
 }
 return {prepare,batch:async stmts=>Promise.all(stmts.map(async({a:[page,lease,now,limit]})=>{
  const prev=memory.get(page)
  if(prev?.lease>now||prev?.checked>limit)return {results:[]}
  memory.set(page,{...prev,page,lease})
  const hit=cache?await cache.match(key(page)).then(r=>r?.json()).catch(()=>null):null
  if(hit?.checked>limit&&hit.page===page){memory.set(page,hit);return {results:[]}}
  return {results:[{page}]}
 }))}
}
export default {
 async fetch(request,env,ctx){
  if(new URL(request.url).pathname!=='/api/prices')return env.ASSETS.fetch(request)
  if(env.DB)try{
   init??=env.DB.prepare("CREATE TABLE IF NOT EXISTS price_pages(page INTEGER PRIMARY KEY NOT NULL, checked INTEGER DEFAULT 0 NOT NULL, lease INTEGER DEFAULT 0 NOT NULL, rate TEXT, payload TEXT DEFAULT '[]' NOT NULL)").run().catch(e=>{init=null;throw e})
   await init
   return await feed(request,env.DB,ctx)
  }catch(e){console.warn('Price database unavailable',e.message)}
  return feed(request,edgeStore(request),ctx)
 }
}
