async function detail(){
const x=items.find(v=>v.id===params.get('id')),root=$('#detail')
if(!x){$('#browse').hidden=true;root.innerHTML=t('No matching items.')+' <a href="/finds/">'+t('Browse finds')+' →</a>';return}
const parentSection=[x.section,x.category==="shoes"&&x.qc.length?"shoes--qc":"", "women"].includes(params.get("from"))&&params.get("from")||x.section;
const name=safe(localizedName(x.name,x.category,x)),id=x.id,buy='https://www.bbdbuy.com/goods/WEIDIAN/'+id+'?from=search',wd='https://weidian.com/item.html?itemID='+id
const en=['Buy Link','Weidian Link','Compare shipping estimators','Share','Select Daigou Platform','Share to','Copy Link','More platforms below','Copied','You May Also Like','Select a style','Choose a size','Choose the final options on BBDBuy.']
const zh=['购买链接','微店链接','对比各平台运费','分享','选择代购平台','分享至','复制链接','向下滑动查看更多平台','已复制','猜你喜欢','选择款式','选择尺码','请在 BBDBuy 重新选择并确认款式和尺码。']
const terms={es:'Compartir|Elige una plataforma|Más plataformas|Copiado',fr:'Partager|Choisir une plateforme|Autres plateformes|Copié',de:'Teilen|Plattform auswählen|Weitere Plattformen|Kopiert',it:'Condividi|Scegli una piattaforma|Altre piattaforme|Copiato',pt:'Compartilhar|Escolha uma plataforma|Mais plataformas|Copiado',ja:'共有|購入先を選択|他の購入先|コピーしました',ko:'공유|구매처 선택|더 많은 구매처|복사됨',nl:'Delen|Kies een platform|Meer platforms|Gekopieerd',pl:'Udostępnij|Wybierz platformę|Więcej platform|Skopiowano',tr:'Paylaş|Platform seç|Diğer platformlar|Kopyalandı',id:'Bagikan|Pilih platform|Platform lainnya|Disalin',ms:'Kongsi|Pilih platform|Platform lain|Disalin',th:'แชร์|เลือกแพลตฟอร์ม|แพลตฟอร์มเพิ่มเติม|คัดลอกแล้ว',hi:'साझा करें|प्लैटफ़ॉर्म चुनें|अन्य प्लैटफ़ॉर्म|कॉपी किया',sv:'Dela|Välj plattform|Fler plattformar|Kopierat',da:'Del|Vælg platform|Flere platforme|Kopieret',no:'Del|Velg plattform|Flere plattformer|Kopiert',cs:'Sdílet|Vyberte platformu|Další platformy|Zkopírováno',hu:'Megosztás|Platform kiválasztása|További platformok|Másolva',ro:'Distribuie|Alege platforma|Mai multe platforme|Copiat'}
const [share,pick,more,done]=(terms[lang]||'').split('|')
const tx=i=>lang==='zh-CN'?zh[i]:lang==='en'?en[i]:t(['More purchase links','Open Weidian listing','Shipping calculator',share,pick,share,'Copy link',more,done,'Similar Finds','Select a style','Choose a size','Check available options on BBDBuy.'][i]||en[i])
const data=f=>fetch('/'+f+'.json').then(r=>r.json())
const agents=data('agents'),albums=data('photos').catch(()=>({})),variants=data('variants').catch(()=>[])
const external='target="_blank" rel="sponsored noopener noreferrer"'
document.title=localizedName(x.name,x.category,x)+' | BBDBuy '+translate('Spreadsheet')
root.innerHTML=`<div class="trail"><a href="/">${t('Home')}</a> › <a href="/${parentSection}/">${safe(deptTitle(parentSection))}</a> › ${x.brands[0]?'<a href="/finds/?brand='+encodeURIComponent(x.brands[0])+'">'+safe(brandLabel(x.brands[0]))+'</a> › ':''}<span>${name}</span></div>
<div class="sheet"><div class="viewer"><div class="square"><a id="full" target="_blank" href="${safe(x.image)}"><img referrerpolicy="no-referrer" src="${safe(x.image)}" alt="${name}"></a>${heart(x)}<button class="back" aria-label="${t('Previous')}" hidden>${icon('chevron-left')}</button><button class="forward" aria-label="${t('Next')}" hidden>${icon('chevron-right')}</button><span id="position"></span></div><div class="film"></div></div>
<div class="facts"><h1>${name}</h1><div class="number">ID: ${id}</div>${lang==='en'?'':'<details class="originalName"><summary>'+safe(originalTitle[lang])+'</summary><span lang="en">'+safe(x.name)+'</span></details>'}<div class="figures"><b>${money(x,true)}</b><span>${icon('eye')} ${x.views.toLocaleString(lang)}</span></div>
<div id="variants"></div>
<div class="commands"><button id="choose" aria-haspopup="dialog" aria-controls="picker" aria-expanded="false">${icon('shopping-cart')}${tx(0)}</button><a href="${wd}" ${external}>${icon('store')}${tx(1)}</a><button id="freight">${icon('truck')}${tx(2)}</button><button id="share">${icon('share-2')}${tx(3)}</button><a class="direct" href="${buy}" ${external}>${t('Buy on BBDBuy')}${icon('arrow-up-right')}</a></div>
<div class="hints"><a href="/how-to-buy/">${icon('book-open')} ${t('How to Buy')} →</a><button data-pick="${x.n}">${icon('columns-2')} ${label(1)}</button></div>
<p>${t('Catalog prices exclude shipping and service charges. Check the final price of your chosen variant on BBDBuy.')}</p>
</div></div>${x.qc.length?'<section class="proof"><h2>'+t('Warehouse QC')+' · '+x.qc.length+'</h2><div class="gallery">'+x.qc.map(u=>'<a target="_blank" rel="noopener" href="'+safe(u)+'"><img loading="lazy" referrerpolicy="no-referrer" src="'+safe(u)+'" alt="QC"></a>').join('')+'</div></section>':''}`
$('.facts .commands').after($('.perks'))
$('#browse h2').textContent=lang==='zh-CN'?'商品图集':translate('Product photos')
cards.classList.add('photoGrid')
const picker=$('#picker'),options=$('#picker .options'),note=$('#picker .notice')
$('#picker .line button').onclick=()=>picker.close()
picker.onclick=e=>{let b=picker.getBoundingClientRect();if(e.target===picker&&(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom))picker.close()}
function open(title,content,trigger){picker.classList.remove("platforms","tileMenu");picker.setAttribute("aria-label",title);if(trigger)anchorMenu(picker,trigger);$('#picker h2').textContent=title;options.innerHTML=content;note.textContent='';picker.showModal();options.scrollTop=0;options.onscroll=null}
async function platforms(shipping){
const list=await agents
open(tx(shipping?2:4),list.map(([platform,link,logo,calc])=>'<a href="'+safe(shipping?calc:link.replace('{id}',id))+'" '+external+'><img src="'+safe(logo)+'" alt="">'+safe(platform)+'</a>').join(''),shipping?null:$('#choose'))
picker.classList.add("platforms");options.onscroll=()=>note.textContent=options.scrollHeight-options.scrollTop-options.clientHeight>3?'↓ '+tx(7):'✓ '+list.length
options.onscroll()
}
$('#choose').onclick=()=>platforms(false);$('#freight').onclick=()=>platforms(true)
$('#share').onclick=()=>{
const url=encodeURIComponent(location.href),text=encodeURIComponent(localizedName(x.name,x.category,x)),image=encodeURIComponent(new URL(x.image,location.href).href)
const sites={'Facebook':'https://www.facebook.com/sharer/sharer.php?u='+url,'X / Twitter':'https://twitter.com/intent/tweet?url='+url+'&text='+text,Pinterest:'https://pinterest.com/pin/create/button/?url='+url+'&media='+image,Reddit:'https://www.reddit.com/submit?url='+url+'&title='+text,Telegram:'https://t.me/share/url?url='+url,WhatsApp:'https://wa.me/?text='+url,Line:'https://social-plugins.line.me/lineit/share?url='+url,VK:'https://vk.com/share.php?url='+url,Weibo:'https://service.weibo.com/share/share.php?url='+url,LinkedIn:'https://www.linkedin.com/sharing/share-offsite/?url='+url,Tumblr:'https://www.tumblr.com/widgets/share/tool?canonicalUrl='+url}
open(tx(5),'<button id="copy">'+icon('copy')+tx(6)+'</button>'+Object.entries(sites).map(([k,u])=>'<a rel="noopener noreferrer" target="_blank" href="'+safe(u)+'">'+icon('share-2')+k+'</a>').join(''))
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);note.textContent=tx(8)}catch{note.textContent=location.href}}
}
const photo=u=>typeof u==='string'&&/^(https:\/\/|\/p\/|\/jacket\/)/.test(u)
let photos=[x.image],pos=0
const main=$('#full img'),film=$('.film')
function show(i){pos=(i+photos.length)%photos.length;[...cards.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===pos)));if(main.getAttribute('src')!==photos[pos])main.src=photos[pos];$('#full').href=photos[pos];$('#position').textContent=photos.length>1?(pos+1)+' / '+photos.length:'';[...film.children].forEach((b,j)=>b.classList.toggle('chosen',pos===j));let b=film.children[pos];if(b)film.scrollLeft=b.offsetLeft-film.offsetLeft-film.clientWidth/2+b.clientWidth/2}
function paint(){
cards.innerHTML=photos.map((u,i)=>'<button type="button" aria-label="'+name+' · '+(i+1)+'"><img referrerpolicy="no-referrer" loading="lazy" src="'+safe(u)+'" alt="'+name+'"><span>'+(i+1)+' / '+photos.length+'</span></button>').join('')
;[...cards.children].forEach((b,i)=>b.onclick=()=>{show(i);main.scrollIntoView({block:'center',behavior:'smooth'})})

film.innerHTML=photos.length>1?photos.map((u,i)=>'<button aria-label="'+t('Product photos')+' '+(i+1)+'"><img referrerpolicy="no-referrer" loading="lazy" src="'+safe(u)+'" alt=""></button>').join(''):''
;[...film.children].forEach((b,i)=>b.onclick=()=>show(i));$('.back').hidden=$('.forward').hidden=photos.length<=1;show(pos)
}
$('.back').onclick=()=>show(pos-1);$('.forward').onclick=()=>show(pos+1)
let startX;main.ontouchstart=e=>startX=e.touches[0].clientX;main.ontouchend=e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>40)show(pos+(dx<0?1:-1))}
main.onerror=()=>{if(photos.length>1){photos.splice(pos,1);pos%=photos.length;paint()}else main.alt=t('Photo unavailable')}
paint();const list=(await albums)[id]||[]
photos=[...new Set([x.image,...list.map(u=>u.startsWith('/')?'https://findspreadsheet.com'+u:u).filter(photo)])];paint()
try{
let sku
if((await variants).includes(id))sku=await data('sku/'+id)
else{
 const r=await fetch('https://findspreadsheet.com/api/Goods/getSkuData?weidian_id='+id,{credentials:'omit',signal:AbortSignal.timeout(6500)}),d=await r.json()
 if(String(d.weidian_id)!==id)return
 sku={images:d.images,groups:d.specifications?.attrs?.map(g=>({name:g.attr_title,options:g.attr_values.map(o=>({label:o.attr_value,image:o.img}))}))}
}
if(Array.isArray(sku.images)){photos=[...new Set([...photos,...sku.images.filter(photo)])];paint()}
if(!sku.groups?.length)return
for(const g of sku.groups)for(const o of g.options)o.label=localOption(String(o.label))
$('#variants').innerHTML=sku.groups.map(g=>'<b>'+tx(/size|尺码|尺寸/i.test(g.name)?11:10)+' <span></span></b><div class="variant">'+g.options.map(o=>'<button aria-pressed="false" title="'+safe(o.label)+'">'+(photo(o.image)?'<img referrerpolicy="no-referrer" loading="lazy" src="'+safe(o.image)+'" alt="'+safe(o.label)+'">':safe(o.label))+'</button>').join('')+'</div>').join('')+'<small>'+tx(12)+'</small>'
all('.variant').forEach((row,i)=>[...row.children].forEach((b,j)=>{
const o=sku.groups[i].options[j]
if(b.firstChild.tagName==='IMG')b.firstChild.onerror=()=>b.textContent=o.label
b.onclick=()=>{[...row.children].forEach(v=>v.setAttribute('aria-pressed',v===b));row.previousElementSibling.querySelector('span').textContent=o.label;if(photo(o.image)){if(!photos.includes(o.image)){photos.push(o.image);paint()}show(photos.indexOf(o.image))}}
}))
}catch{}
}
