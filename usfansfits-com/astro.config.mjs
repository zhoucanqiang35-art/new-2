import worker from './worker/index.js'
export default {devToolbar:{enabled:false},outDir:'./dist/client',vite:{plugins:[{name:'hub-preview',configureServer(server){
 server.middlewares.use('/api',async(req,res)=>{let r=await worker.fetch(new Request('http://localhost/api'+req.url),{});res.setHeader('Content-Type','application/json');res.statusCode=r.status;res.end(await r.text())})
}}]}}
