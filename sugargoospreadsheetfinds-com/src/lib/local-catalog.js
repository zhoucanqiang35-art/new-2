const pending=new Map()
export function loadCatalog(language,kind='names'){
 if(language==='en')return Promise.resolve({})
 const path='/'+kind+'/'+language+'.json?v=15'
 if(!pending.has(path)){
  const request=fetch(path).then(response=>{
   if(!response.ok)throw Error('Catalog unavailable')
   return response.json()
  }).catch(()=>{pending.delete(path);return {}})
  if(pending.size>=4)pending.delete(pending.keys().next().value)
  pending.set(path,request)
 }
 return pending.get(path)
}
