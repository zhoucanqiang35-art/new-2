const catalogFeed=createFeed(quote)
export default {async fetch(request,env,ctx){
 const url=new URL(request.url)
 if(url.hostname==='www.kakobuylens.com'||url.hostname==='kakobuylens-com.pages.dev'){
   url.hostname='kakobuylens.com'
   return Response.redirect(url.href,301)
 }
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
 if(url.pathname==='/api/catalog-prices')return catalogFeed(request,env.DB,ctx)
 if(url.pathname==='/api/options')return readOptions(request,needsOptions)
 if(url.pathname==='/api/prices')return quote(request,env.DB)
 if(url.pathname.startsWith('/api/'))return new Response(null,{status:404})
 const translated=await localePage(request,env)
 if(translated)return translated
 const match=/^\/product\/(\d{7,15})\/$/.exec(url.pathname)
 const original=await env.ASSETS.fetch(request)
 if(!original.ok||request.method==='HEAD')return original
 if(!match)return localized(request,original,env)
 const detail=await storedDetail(env.DB,match[1])
 if(!detail)return localized(request,original,env)
 const headers=new Headers(original.headers)
 for(const key of ['Content-Length','Content-Encoding','ETag','Last-Modified'])headers.delete(key)
 headers.set('Cache-Control','private,no-store')
 return localized(request,new Response(hydrateDetail(await original.text(),match[1],detail),{headers}),env)
}}
