const finderHeadings={
 es:['¿Qué es BBDBuy Finder?','¿Por qué usar BBDBuy Finder?'],
 fr:['Qu’est-ce que BBDBuy Finder ?','Pourquoi choisir BBDBuy Finder ?'],
 de:['Was ist BBDBuy Finder?','Warum BBDBuy Finder nutzen?'],
 it:['Cos’è BBDBuy Finder?','Perché scegliere BBDBuy Finder?'],
 pt:['O que é o BBDBuy Finder?','Por que usar o BBDBuy Finder?'],
 ja:['BBDBuy Finderとは？','BBDBuy Finderを選ぶ理由'],
 ko:['BBDBuy Finder란?','BBDBuy Finder를 선택하는 이유'],
 nl:['Wat is BBDBuy Finder?','Waarom BBDBuy Finder gebruiken?'],
 pl:['Czym jest BBDBuy Finder?','Dlaczego warto wybrać BBDBuy Finder?'],
 tr:['BBDBuy Finder nedir?','Neden BBDBuy Finder?'],
 id:['Apa itu BBDBuy Finder?','Mengapa memilih BBDBuy Finder?'],
 ms:['Apakah BBDBuy Finder?','Mengapa memilih BBDBuy Finder?'],
 th:['BBDBuy Finder คืออะไร','ทำไมต้องเลือก BBDBuy Finder'],
 hi:['BBDBuy Finder क्या है?','BBDBuy Finder क्यों चुनें?'],
 sv:['Vad är BBDBuy Finder?','Varför välja BBDBuy Finder?'],
 da:['Hvad er BBDBuy Finder?','Hvorfor vælge BBDBuy Finder?'],
 no:['Hva er BBDBuy Finder?','Hvorfor velge BBDBuy Finder?'],
 cs:['Co je BBDBuy Finder?','Proč používat BBDBuy Finder?'],
 hu:['Mi a BBDBuy Finder?','Miért érdemes a BBDBuy Findert választani?'],
 ro:['Ce este BBDBuy Finder?','De ce să alegi BBDBuy Finder?']
}
const topicURL=slug=>window.embedded?'#'+slug:'/'+slug+'/'
function topicCopy(i){
 const [slug,en,zh,lead,cn,title,ids]=topicsData[i]
 return {slug,title:lang==='en'?en:lang==='zh-CN'?zh:(finderHeadings[lang]?.[i]||t(copy[title])),lead:lang==='en'?lead:lang==='zh-CN'?cn:safe(siteTranslations[lang].topics[i])}
}
let directoryCache
function directory(){
 if(directoryCache)return directoryCache
 const brands=new Map()
 for(const x of data)for(const name of new Set(x.brands))brands.set(name,(brands.get(name)||0)+1)
 const terms=['Sneakers','Running Shoes','Hoodie','T-Shirt','Jeans','Jordan 1','Dunk','Zip-Up Hoodie','Polo Shirt','Hooded Jacket','Cargo Pants','Gel NYC'].map(q=>{
  const found=data.filter(x=>x.name.toLowerCase().includes(q.toLowerCase()))
  return [q,found.reduce((n,x)=>n+x.views,0)]
 }).filter(a=>a[1]).sort((a,b)=>b[1]-a[1])
 return directoryCache={brands:Array.from(brands).sort((a,b)=>b[1]-a[1]),terms}
}
function topicLinks(i,full){
 const {brands,terms}=directory()
 const row=(url,name)=>`<a href="${url}">${name}</a>`
 const linkset=links=>'<div class="textLinks">'+links.join('')+'</div>'
 if(i===2)return linkset(terms.slice(0,full?12:8).map(([q])=>row('#search/'+encodeURIComponent(q),t(q))))
 if(i===3)return linkset((full?brands.slice().sort((a,b)=>a[0].localeCompare(b[0])):brands.slice(0,12)).map(([name,n])=>row('#brand/'+encodeURIComponent(name),safe(brandLabel(name))+(full?' <small>'+n+'</small>':''))))
 if(i===4)return linkset((full?[10,20,30,50,100]:[20,30,50]).map(v=>row('#budget/'+v,t('Under')+' '+fmt().format(v*rates[currency])+' <small>('+data.filter(x=>x.detailPrice<v*rates.CNY).length.toLocaleString(lang)+')</small>')))
 if(i===5&&!full&&!window.embedded)return linkset([468,470,472].map((k,j)=>row(topicURL(topicsData[i][0])+'#tip-'+(j+1),t(copy[k]))))
 if(i===1&&!full)return linkset([['#image-search',145],['#qc',105],['#saved',78]].map(([url,k])=>row(url,t(copy[k]))))
 if(!full)return ''
 const rows=[
  [['#all',345,51],['#image-search',145,57],['#qc',105,400],['#guide',153,42]],
  [['#search/7857789312',326,371],['#saved',78,84],['#qc',104,403],['#guide',109,473]],
  [],[],[],
  [['#category/jackets',468,469],['#qc',470,471],['https://www.bbdbuy.com/estimation',472,473],['#guide',37,422]]
 ][i]
 return rows.map(([url,h,b],j)=>`<article id="tip-${j+1}"><a href="${url}"><h3>${t(copy[h])}</h3><p>${t(copy[b])}</p></a></article>`).join('')
}
function topicSection(i,full=false){
 const {slug,title,lead}=topicCopy(i),url=topicURL(slug)
 const body=topicLinks(i,full)
 const heading=full?`<h1>${title}</h1><p class="lead">${lead}</p>`:`<h2><a href="${url}">${title}</a></h2><a class="lead" href="${url}">${lead}</a>`
 const note=full&&[2,3,4].includes(i)?'<p class="topicNote">'+prose([{2:51,3:373,4:473}[i]])+'</p>':''
 const more=full?'<a class="readTopic" href="#home">'+t('Home')+'</a>':'<a class="readTopic" href="'+url+'">'+t(copy[282])+' →</a>'
 return '<section class="topic">'+heading+(body?'<div>'+body+'</div>' :'')+note+more+'</section>'
}
