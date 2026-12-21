// Only look up known Weidian IDs. Never accept a caller-supplied upstream URL.
import catalog from '../../public/catalog.json' with {type:'json'}
import {isShoeListing} from '../../public/families.js'

const shoes = new Set(catalog.filter(isShoeListing).map(x => x.id))
const inflight = new Map()
const unknown = {status:'unknown'}
async function lookup(id) {
  const response = await fetch('https://findspreadsheet.com/qcradar-qc.php?item='+id, {
    redirect:'error', signal:AbortSignal.timeout(10000)
  })
  if (!response.ok) return unknown
  const data = await response.json()
  if (data.platform !== 'weidian' || data.itemId !== id || data.degraded ||
      data.counts?.mirrorPending || !Array.isArray(data.images)) return unknown
  if (data.status === 'none' && !data.images.length && data.counts?.visible === 0)
    return {status:'none'}
  if (data.status !== 'ready' || !data.images.length || data.images.length !== data.counts?.visible)
    return unknown
  const images = data.images.map(m => {
    const u = new URL(m.display)
    if (m.isVideo || u.protocol !== 'https:' || u.username || u.password || u.port ||
        !(u.hostname.endsWith('.r2.cloudflarestorage.com') || u.hostname === 'findspreadsheet.com') ||
        !u.pathname.includes('/weidian-'+id+'/')) throw Error('Unexpected source')
    return u.href
  })
  return {status:'ready', images}
}

export async function onRequestGet({request,waitUntil}) {
  const url = new URL(request.url)
  const id = url.searchParams.get('id')
  if (!shoes.has(id)) return Response.json(unknown,{status:404})
  const key = new Request(url.origin+'/api/shoe-qc?id='+id)
  const cache = globalThis.caches?.default
  const hit = await cache?.match(key).catch(()=>null)
  if (hit) return hit
  if (!inflight.has(id)) {
    inflight.set(id,lookup(id).catch(()=>unknown).finally(()=>inflight.delete(id)))
  }
  const result = await inflight.get(id)
  const ttl = result.status==='unknown'?60:300
  const res = Response.json({...result,id},{headers:{
    'Cache-Control':'public, max-age='+ttl,
    'X-Content-Type-Options':'nosniff'
  }})
  if (cache) waitUntil(cache.put(key,res.clone()).catch(()=>{}))
  return res
}
