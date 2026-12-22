import fs from 'node:fs'
const id='G-RBDF983ZY3'
if(!/^G-[A-Z0-9]+$/.test(id))throw Error('Missing GA4 ID')
const tags='<meta name="msvalidate.01" content="E34A6C20A8A058592D1DC4B20523F6CB"><script async src="https://www.googletagmanager.com/gtag/js?id='+id+'"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","'+id+'");</script>'
for(const file of fs.readdirSync('dist',{recursive:true}).filter(s=>s.endsWith('.html'))){
 const path='dist/'+file
 const html=fs.readFileSync(path,'utf8')
 if(!html.includes('</head>')||html.includes('googletagmanager.com/gtag/js'))throw Error(file)
 fs.writeFileSync(path,html.replace('</head>',tags+'</head>'))
}
