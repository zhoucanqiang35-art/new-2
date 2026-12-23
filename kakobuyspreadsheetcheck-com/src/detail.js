const agentIcons={"ponybuy": "/agents/ponybuy.png", "superbuy": "/agents/superbuy.png", "pikobuy": "/agents/pikobuy.png", "oopbuy": "/agents/oopbuy.png", "loongbuy": "/agents/loongbuy.png", "mulebuy": "/agents/mulebuy.jpg", "eastmallbuy": "/agents/eastmallbuy.jpg", "joyagoo": "/agents/joyagoo.png", "orientdig": "/agents/orientdig.jpg", "hoobuy": "/agents/hoobuy.jpg", "sugargoo": "/agents/sugargoo.png", "lovegobuy": "/agents/lovegobuy.png", "ootdbuy": "/agents/ootdbuy.png", "lolobuy": "/agents/lolobuy.png", "usfans": "/agents/usfans.png", "litbuy": "/agents/litbuy.png"}
let productData, productVersion=0, picIndex=0, choices={},customPic=''
async function renderProduct(){
 const ver=++productVersion, root=$('pd'), x=data.find(o=>o.id===params.get('id'))
 root.hidden=false
 if(!x){root.innerHTML='<p>404 · <a href="/spreadsheet/">'+t('Spreadsheet')+'</a></p>';return}
 document.title=x.t+' · KakoBuy Spreadsheet Check'
 refreshItem(x)
 productData??=fetch('/items.bin').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()).catch(()=>({v:{},pics:{},agents:{},sources:{}}))
 const {KakoBuy:buy,...agents}=purchaseLinks(x.id)
 const {v,pics,sources}=await productData
 if(ver!==productVersion)return
 const weidian='https://weidian.com/item.html?itemID='+x.id
 const images=[...new Set([...(params.has('qc')?x.q:[]),...(x.n==='6250'?pics[x.n]||[x.i]:[x.i,...x.g,...(x.g.length?[]:pics[x.n]||[])]),...x.q])]
 const category=labels[cats.indexOf(x.c)]||t('Other'), groups=x.details?.groups?.length?x.details.groups:v[x.id]||[], link=(url,label)=>'<a target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(label)+'</a>'
 const img=(url,alt=x.t)=>'<img loading="lazy" src="'+esc(url)+'" alt="'+esc(alt)+'">'
 const tiles=images.map((url,i)=>'<button data-index="'+i+'">'+img(url)+(x.q.includes(url)?'<small>QC</small>':'')+'</button>').join('')
 function variants(size){
 let rows=groups.map((g,j)=>[g,j]).filter(([g])=>/size/i.test(g.attr_title)===size)
 return '<h3>'+t(size?'Size':'Style')+'</h3>'+(rows.length?rows.map(([g,j])=>'<div class="opts">'+g.attr_values.map(([name,url],i)=>'<button data-group="'+j+'" value="'+i+'" aria-pressed="'+(choices[j]===i)+'" title="'+esc(name)+'">'+(url&&!size?img(url,name):esc(name))+'</button>').join('')+'</div>').join(''):'<div class="unlisted">'+link(buy,t('Check on KakoBuy')+' ↗')+'</div>')
 }
 const match=styles.some(r=>r[0]===x.n)
 root.innerHTML=`<div class="crumb"><a href="/spreadsheet/">${t('Spreadsheet')}</a> / <a href="/spreadsheet/?category=${x.c}">${category}</a></div>
 <div class="pdCols"><div><div class="stage"><h1>${esc(x.t)}</h1><div id="bigPhoto"></div></div>
 <div class="rail"><button aria-label="${t('Previous')}" id="picBack">‹</button><div id="miniPics">${tiles}</div><button aria-label="${t('Next')}" id="picNext">›</button></div><div id="picNum" aria-live="polite"></div></div>
 <div class="order"><b class="tag">${category}</b><div class="ref">Weidian ${locale==='en'?'item':locale==='zh-CN'?'商品编号':'#'} <strong>${x.id}</strong></div><div class="cost" aria-live="polite">${money(x)}</div>
 <a id="goBuy" href="${esc(buy)}" target="_blank" rel="noopener"><img src="/kakobuy.ico" alt="">${locale==='en'?'Buy on KakoBuy':t('Buy on KakoBuy')}</a>
 <div class="pair"><div id="agentBox"><button id="agentsBtn" aria-controls="agents" aria-expanded="false">${t('Other purchasing platforms')}<span aria-hidden="true">⌄</span></button>
 <div id="agents" hidden>${Object.entries(agents).map(([name,url])=>`<a target="_blank" rel="noopener" href="${esc(url)}"><img alt="" src="${agentIcons[name.toLowerCase()]}"><span>${esc(name)}</span></a>`).join('')}</div></div><button id="copyProduct">${t('Copy product link')}</button></div>
 <div id="agentHelp" hidden role="status"></div>
 ${variants(false)}${variants(true)}
 <div class="note"><span id="priceStatus"></span> · FindSpreadsheet · ${t('Estimated prices')} · ${t('Shipping not included')}<br>KakoBuy · ${t('Check color, size and item price.')}</div>
 <div class="source">${x.i.startsWith("/")?'<button id="moreVisual">'+ui(0)+' ↗</button>':""}<a href="/how-to-buy/">${t("How to Buy")}</a>${sources[x.id]?link('https://findspreadsheet.com'+sources[x.id],'FindSpreadsheet · '+t('Original listing')):''}${link(weidian,'Weidian ↗')}<button id="saveBtn">${t(saved.includes(x.n)?'Remove from saved':'Save product')}</button>${match?'<a href="/">'+t('Shop the look')+'</a>':''}</div>
 <div class="qcLine" aria-live="polite">${qcMarker(x)} ${x.q.length?'<button id="inspectQC">'+t('Warehouse QC')+' →</button>':'<button id="retryQC">'+ui(11)+'</button>'}</div>
 ${(x.details?.props||[]).map(([k,v])=>'<div>'+ui(k==='Material'?12:13)+' · '+esc(v)+'</div>').join('')}
 </div></div><h2>${t('Product photos')}</h2><div id="fullPics">${tiles}</div>${similar(x)}<a class="mobileBuy" href="${esc(buy)}" target="_blank" rel="noopener">${t('Buy on KakoBuy')} ↗</a>`
 if($('moreVisual'))$('moreVisual').onclick=async e=>{
  const button=e.currentTarget;button.disabled=true;button.textContent='…'
  try{const r=await fetch(x.i);if(!r.ok)throw Error();await searchWithPicture(await r.blob())}
  catch{button.disabled=false;button.textContent=ui(11)}
 }
 if($('inspectQC'))$('inspectQC').onclick=()=>{display(images.indexOf(x.q[0]));$('bigPhoto').scrollIntoView({block:'center'})}
 if($('retryQC'))$('retryQC').onclick=async e=>{e.target.disabled=true;e.target.textContent=ui(4);await queryItem(x,'qc',true);renderProduct()}
 if($('priceStatus'))priceBadges()
 function display(i,url=''){
 picIndex=(i+images.length)%images.length;customPic=url
 $('bigPhoto').innerHTML=img(url||images[picIndex])+(url?'':x.q.includes(images[picIndex])?'<small>'+t('Warehouse QC')+'</small>':'')
 $('picNum').textContent=url?t('Style'):(picIndex+1)+' / '+images.length
 const strip=$('miniPics')
 Array.from(strip.children).forEach((b,k)=>b.setAttribute('aria-pressed',!url&&k===picIndex))
 const b=strip.children[picIndex];strip.scrollLeft=b.offsetLeft-(strip.clientWidth-b.offsetWidth)/2
 }
 root.onerror=null
 root.querySelectorAll('img').forEach(el=>el.onerror=()=>{if(el.closest('.opts'))el.parentElement.textContent=el.alt;else el.alt=t('Photo unavailable')})
 root.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{display(+b.dataset.index);if(b.closest('#fullPics'))$('bigPhoto').scrollIntoView({block:'center'})})
 root.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{
 const j=b.dataset.group,i=+b.value;choices[j]=i
 for(let other of b.parentElement.children)other.setAttribute('aria-pressed',other===b)
 const url=groups[j].attr_values[i][1]
 if(url){let n=images.indexOf(url);display(n<0?picIndex:n,n<0?url:'')}
 })
 $('saveBtn').onclick=()=>save(x.n)
 const button=$('agentsBtn'),panel=$('agents'),box=$('agentBox')
 function toggleAgents(open){
  panel.hidden=!open;button.setAttribute('aria-expanded',String(open))
  if(open){
   const r=button.getBoundingClientRect()
   panel.classList.toggle('above',innerHeight-r.bottom<240&&r.top>245)
   panel.scrollTop=0
  }
 }
 const fallbackLabels={
 en:"Page didn’t load? Copy the Weidian link or try the same item on another platform.",
 'zh-CN':"页面打不开？可复制微店链接，或在其他平台查看同一件商品。",
 de:"Seite lädt nicht? Kopiere den Weidian-Link oder öffne den Artikel auf einer anderen Plattform.",
 es:"¿No carga? Copia el enlace de Weidian o consulta el mismo artículo en otra plataforma.",
 fr:"La page ne charge pas ? Copiez le lien Weidian ou consultez cet article sur une autre plateforme.",
 it:"La pagina non si apre? Copia il link Weidian o cerca lo stesso articolo su un’altra piattaforma.",
 pt:"A página não abriu? Copie o link do Weidian ou veja o mesmo item em outra plataforma.",
 nl:"Laadt de pagina niet? Kopieer de Weidian-link of bekijk dit artikel op een ander platform.",
 pl:"Strona się nie otwiera? Skopiuj link Weidian lub sprawdź ten sam produkt na innej platformie.",
 ja:"ページが開かない場合は、微店のリンクをコピーするか、他のサイトで同じ商品をご覧ください。",
 ko:"페이지가 열리지 않으면 Weidian 링크를 복사하거나 다른 플랫폼에서 같은 상품을 확인하세요.",
 cs:"Stránka se nenačítá? Zkopírujte odkaz Weidian nebo si produkt prohlédněte na jiné platformě.",
 da:"Indlæses siden ikke? Kopiér Weidian-linket eller se varen på en anden platform.",
 no:"Laster ikke siden? Kopier Weidian-lenken eller se varen på en annen plattform.",
 sv:"Laddas inte sidan? Kopiera Weidian-länken eller se samma vara på en annan plattform.",
 hu:"Nem töltődik be az oldal? Másold ki a Weidian-linket, vagy nézd meg a terméket másik platformon.",
 ro:"Pagina nu se încarcă? Copiază linkul Weidian sau vezi același produs pe altă platformă.",
 tr:"Sayfa yüklenmedi mi? Weidian bağlantısını kopyalayın veya aynı ürünü başka bir platformda açın.",
 id:"Halaman tidak terbuka? Salin tautan Weidian atau lihat produk yang sama di platform lain.",
 ms:"Halaman tidak dibuka? Salin pautan Weidian atau lihat produk yang sama di platform lain.",
 hi:"पेज नहीं खुला? Weidian लिंक कॉपी करें या यही उत्पाद दूसरे प्लेटफ़ॉर्म पर देखें।",
 th:"หน้าเว็บไม่โหลดใช่ไหม คัดลอกลิงก์ Weidian หรือดูสินค้าชิ้นเดียวกันบนแพลตฟอร์มอื่น"
 }
 const help=$('agentHelp')
 panel.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a)return
  const name=a.textContent.trim()
  help.hidden=!['Hoobuy','Mulebuy','Joyagoo','Superbuy'].includes(name)
  if(!help.hidden){
   help.innerHTML='<span>'+esc(fallbackLabels[locale]||fallbackLabels.en)+'</span>'
   for(const brand of ['Lovegobuy','Loongbuy','Pikobuy']){
    const source=[...panel.querySelectorAll('a')].find(el=>el.textContent.trim()===brand)
    if(source)help.append(source.cloneNode(true))
   }
  }
  toggleAgents(false)
 })
 button.onclick=()=>toggleAgents(panel.hidden)
 box.onkeydown=e=>{
  if(e.key==='Escape'){toggleAgents(false);button.focus();return}
  const direction={ArrowRight:1,ArrowLeft:-1,ArrowUp:-2,ArrowDown:2}[e.key]
  if(!direction)return
  e.preventDefault()
  if(panel.hidden)toggleAgents(true)
  const i=[...panel.children].indexOf(e.target)
  panel.children[i<0?0:Math.max(0,Math.min(panel.children.length-1,i+direction))]?.focus()
 }
 box.onfocusout=e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))toggleAgents(false)}
 document.onpointerdown=e=>{if(!box.contains(e.target))toggleAgents(false)}

 $('copyProduct').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(weidian);b.textContent=t('Copied');setTimeout(()=>b.textContent=t('Copy product link'),1800)}catch{prompt(t('Copy product link'),weidian)}}
 $('picNext').onclick=()=>display(picIndex+1);$('picBack').onclick=()=>display(picIndex-1)
 let touch
 $('bigPhoto').ontouchstart=e=>touch=e.touches[0].clientX
 $('bigPhoto').ontouchend=e=>{let dx=e.changedTouches[0].clientX-touch;if(Math.abs(dx)>45)display(picIndex-Math.sign(dx))}
 display(picIndex,customPic);observePrices()
 if(window.buyWatch)window.buyWatch.disconnect()
 window.buyWatch=new IntersectionObserver(([entry])=>root.querySelector('.mobileBuy')?.classList.toggle('show',!entry.isIntersecting))
 window.buyWatch.observe($('goBuy'))
}
