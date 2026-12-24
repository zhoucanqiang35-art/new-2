import fs from 'node:fs'
import vm from 'node:vm'
import {createHash} from 'node:crypto'
const read=p=>fs.readFileSync(p,'utf8')
const base='dist'
const topics=JSON.parse(read('src/topics.json')).map(([slug])=>'/'+slug+'/')
const html=read(base+'/index.html')
const start=html.indexOf('<script>const topicsData=')
const end=html.lastIndexOf('</script>')
if(start<0||end<=start)throw Error('Missing client entry')
const script=html.slice(start+8,end)
const token=createHash('sha256').update(script).digest('hex').slice(0,12)
const asset='/finder-'+token+'.js'
fs.writeFileSync(base+asset,script)
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const paths={home:'/',guide:'/how-to-buy/',faq:'/faq/',all:'/products/',qc:'/qc/','image-search':'/image-search/'}
const links=s=>s.replace(/href="#(home|guide|faq|all|qc|image-search|category|brand|item)([^"]*)"/g,(m,k,tail)=>'href="'+(paths[k]?paths[k]+(tail?'#'+k+tail:''):'/'+(k==='item'?'product':k)+tail+'/')+'"')
const slim=v=>links(v.slice(0,v.indexOf('<script>const topicsData=')))+'<script src="'+asset+'" defer></script></body></html>'
for(const page of ['/',...topics]){
 const name=base+page+'index.html'
 const raw=read(name)
 const canonical='https://bbdbuyfinder.com'+page
 fs.writeFileSync(name,slim(raw).replace('</head>','<link rel="canonical" href="'+esc(canonical)+'"></head>'))
}
const list=JSON.parse(read('public/catalog.json'))
const shell=slim(html).replace(/<title>.*?<meta name="description"[^>]*>/,'<base href="/"><!--META-->').replace('<main>','<main hidden>').replace('</header>','</header><article class="ssr" id="ssr"><!--CONTENT--></article>')
const payload=vm.runInNewContext(script.split("document.addEventListener('beforetoggle'")[0]+`
data=list
;({faq:faqCopy.map(v=>v.slice(0,2)),faqHtml:faq(),guideHtml:guide(),cats:cats.slice(1),brands:directory().brands,groups:cats.slice(1).map(([key])=>data.filter(x=>matchesCategory(x,key)).map(x=>x.id))})`,{window:{},document:{querySelector:()=>null},list,URL})
const products=Object.fromEntries(list.map(x=>[x.id,[x.name,x.pic||x.image,x.detailPrice,x.category,x.views]]))
const cards=ids=>'<div class="ssrLinks">'+ids.slice(0,36).map(id=>'<a href="/product/'+id+'/">'+esc(products[id][0])+'</a>').join('')+'</div>'
const sections={
 '/products/':['BBDBuy Spreadsheet','Search Weidian products by name, item number or photo.',cards(list.map(x=>x.id))],
 '/qc/':['BBDBuy QC Photos','Browse archived warehouse inspections by product number.',cards(list.filter(x=>x.qc.length).map(x=>x.id))],
 '/faq/':['BBDBuy FAQ','Answers about orders, inspection, shipping and returns.',links(payload.faqHtml)],
 '/how-to-buy/':['How to Buy on BBDBuy','Follow the eight steps from product search to international shipping.',links(payload.guideHtml)],
 '/image-search/':['BBDBuy Image Search','Compare a photo with catalog images in your browser.','<a href="/products/">Explore products</a>']
}
payload.cats.forEach(([key,title],i)=>{sections['/category/'+key+'/']=['BBDBuy '+title,'Compare '+payload.groups[i].length+' listings and check available QC photos.',cards(payload.groups[i])]})
for(const [brand,n] of payload.brands)sections['/brand/'+encodeURIComponent(brand)+'/']=[brand+' · BBDBuy Spreadsheet','Browse '+n+' listings tagged '+brand+' and compare product photos.',cards(list.filter(x=>x.brands.includes(brand)).map(x=>x.id))]
console.log('Pages',Object.keys(products).length,'catalog routes',Object.keys(sections).length,'topics',topics.length)
export default {shell,products,sections,topics,faq:payload.faq}
