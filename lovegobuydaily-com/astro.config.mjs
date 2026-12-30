import {define} from './search-pack.mjs'
import {defineConfig} from 'astro/config';
import {createService} from './server/price.mjs'
import pages from './server/pages.json' with {type:'json'}
export default defineConfig({
 site:'https://lovegobuydaily.com',output:'static',trailingSlash:'always',devToolbar:{enabled:false},
 vite:{define,plugins:[{name:'daily-prices',enforce:'pre',apply:'serve',configureServer(server){
  const service=createService(pages)
  server.middlewares.use(async(req,res,next)=>{
   const url=new URL(req.url,'http://localhost')
   if(!['/api/prices/','/api/prices'].includes(url.pathname))return next()
   if(req.method!=='GET'){res.statusCode=405;res.end();return}
   try{
    const reply=await service(new Request(url))
    res.writeHead(reply.status,Object.fromEntries(reply.headers))
    res.end(await reply.text())
   }catch(e){next(e)}
  })
 }}]}
})
