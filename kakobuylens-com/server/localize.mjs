export const locales='en zh de es fr it pt nl pl ru uk ja ko ar sv da no fi ro hu tr cs'.split(' ')
export function localeLink(base,l){
 if(l==='en'||l==='x-default')return base
 const url=new URL(base)
 if(url.pathname.startsWith('/product/'))url.searchParams.set('lang',l)
 else url.pathname='/'+l+url.pathname
 return url.href
}
export async function localePage(request,env){
 const url=new URL(request.url)
 const l=url.pathname.split('/')[1]
 if(!locales.includes(l)||!/^\/[a-z]{2}\/(?:[a-z0-9-]+\/){0,2}$/.test(url.pathname))return null
 url.pathname=url.pathname.slice(3)
 url.search=''
 const original=await env.ASSETS.fetch(new Request(url))
 if(!original.ok)return original
 url.searchParams.set('lang',l)
 return localized(new Request(url),original,env)
}
export function alternates(html){
 const url=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
 if(!url)return html
 return html.replace('</head>',()=>[...locales,'x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+localeLink(url,l)+'">').join('')+'</head>')
}
export async function localized(request,response,env){
 const url=new URL(request.url),l=url.searchParams.get('lang')
 if(request.method!=='GET'||!response.ok||!l||l==='en'||!locales.includes(l)||!response.headers.get('content-type')?.includes('text/html'))return response
 let dict
 try{dict=await (await env.ASSETS.fetch(new Request(new URL('/lang/'+l+'.json',url)))).json()}catch{return response}
 const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const html=await response.text()
 const raw=html.match(/id="entry">([^<]+)<\/script>/)?.[1]
 const item=raw&&JSON.parse(raw)
 const translated=item&&dict.titles[item.id]
 const label=key=>typeof dict.ui[key]==='string'?dict.ui[key]:key
 const brand=html.match(/data-brand-page="([^"]+)"/)?.[1]
 const title=url.pathname==='/'?'KakoBuy '+label('Spreadsheet')+' · '+label('Image search')+' · '+label('QC photos'):
  url.pathname==='/brands/'?label('Popular brands')+' | KakoBuy Lens':
  brand&&url.pathname.startsWith('/brands/')?(dict.brands?.[brand]||brand)+' · '+label('Spreadsheet')+' | KakoBuy Lens':
  url.pathname==='/how-to-buy/'?label('How to buy')+' · '+label('Shopping Tips')+' | KakoBuy Lens':''
 const description=url.pathname==='/'?label('Search by image, discover finds and check warehouse QC photos.') :
  url.pathname.startsWith('/brands/')?[dict.brands?.[brand]||brand||label('Popular brands'),label('All finds'),label('Image search'),label('QC photos')].join(' · '):''
 const body=html.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/gi).map((part,i)=>{
  if(i%2)return part
  if(description)part=part.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,(_,prefix)=>prefix+escape(description))
  if(title)part=part.replace(/<title>[^<]*<\/title>/,()=>'<title>'+escape(title)+'</title>').replace(/(<meta property="og:title" content=")[^"]*/g,(_,prefix)=>prefix+escape(title))
  if(translated)part=part.replace(/(<title>|<h1>|(?:alt|content)=")([^"<]*)/g,(m,start,text)=>start+(text.startsWith(escape(item.t))?escape(translated)+text.slice(escape(item.t).length):text))
  part=part.replace(/(data-label-brand="([^"]+)"[^>]*>)[^<]*/g,(_,prefix,key)=>prefix+escape(dict.brands?.[key]||key))
   .replace(/(data-title="(\d+)"[^>]*>)[^<]*/g,(all,prefix,id)=>dict.titles[id]?prefix+escape(dict.titles[id]):all)
   .replace(/(<a href="\/product\/(\d+)\/"><div class="pic"><img[^>]*><\/div><div class="meta">)([^<]*?)( · \$[\d.]+<\/div>)/g,(all,start,id,text,price)=>{
    if(!dict.titles[id])return all
    const name=escape(dict.titles[id])
    return start.replace(/alt="[^"]*"/,()=>'alt="'+name+'"')+(text.match(/^#\d+ · /)?.[0]||'')+name+price
   })
   .replace(/(id="language"[^>]*>)EN</,(_,prefix)=>prefix+l.toUpperCase()+'<')
   .replace(/(<a\b[^>]*? href=")\/(brands\/(?:[a-z0-9-]+\/)?)?(?=[?#"])/g,(_,prefix,path)=>prefix+'/'+l+'/'+(path||''))
  return part.replace('<html lang="en"','<html lang="'+l+'" dir="'+(l==='ar'?'rtl':'ltr')+'"')
   .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")([^"]+)"/g,(_,prefix,base)=>prefix+localeLink(base,l)+'"')
   .replace(/( data-t(?:="")?>)([^<]+)</g,(all,prefix,key)=>{const v=dict.ui[key.replaceAll('&amp;','&')];return typeof v==='string'?prefix+escape(v.replaceAll('KakoBuy Fit','KakoBuy Lens'))+'<':all})
 }).join('')
 const headers=new Headers(response.headers)
 for(const key of ['Content-Length','Content-Encoding','ETag','Last-Modified'])headers.delete(key)
 headers.set('Cache-Control','private, no-store')
 return new Response(body,{headers})
}
