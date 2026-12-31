import {matches} from './departments.js'
import {variantLabels} from './variants.js'
function safeImage(value){
 if(typeof value!=='string')return false
 try{
  const u=new URL(value,location.origin)
  return !u.username&&!u.password&&((u.origin===location.origin&&/^\/(items|tiles29|versions|refs)\//.test(u.pathname))||
   (u.origin==='https://findspreadsheet.com'&&u.pathname.startsWith('/uploads/'))||u.origin==='https://si.geilicdn.com')
 }catch{return false}
}
import {searchWithPicture} from './photo-match.js?v=13'
const info={
 "de": [
  "Bildsuche im Browser, Vorschau in diesem Tab. Favoriten, Vergleiche, Einstellungen und Verlauf bleiben auf diesem Gerät.",
  "Bei Bestellungen den KakoBuy-Support über die Bestellung kontaktieren. Angebotsfehler mit Weidian-ID und Link an Findspreadsheet melden."
 ],
 "es": [
  "La búsqueda se realiza en el navegador. La vista previa queda en esta pestaña. Favoritos, comparaciones, preferencias e historial se guardan en este dispositivo.",
  "Para pedidos, contacta con KakoBuy desde tu pedido. Si hay un error en la ficha, indica a Findspreadsheet el ID de Weidian y el enlace."
 ],
 "fr": [
  "La recherche se fait dans le navigateur. L’aperçu reste dans cet onglet. Favoris, comparaisons, préférences et historique restent sur cet appareil.",
  "Pour une commande, contactez KakoBuy depuis celle-ci. Pour une erreur de fiche, indiquez à Findspreadsheet le lien et l’identifiant Weidian."
 ],
 "it": [
  "La ricerca avviene nel browser. L’anteprima resta in questa scheda. Preferiti, confronti, preferenze e cronologia restano sul dispositivo.",
  "Per un ordine, contatta KakoBuy dall’ordine. Segnala gli errori di catalogo a Findspreadsheet con ID Weidian e link."
 ],
 "pt": [
  "A pesquisa é feita no navegador. A prévia fica nesta aba. Favoritos, comparações, preferências e histórico ficam neste dispositivo.",
  "Para pedidos, contate a KakoBuy pelo pedido. Informe erros no catálogo à Findspreadsheet com o ID Weidian e o link."
 ],
 "nl": [
  "Afbeeldingen worden lokaal vergeleken. De voorvertoning blijft in dit tabblad. Favorieten, vergelijkingen, voorkeuren en geschiedenis blijven op dit apparaat.",
  "Neem voor bestellingen via je order contact op met KakoBuy. Meld fouten aan Findspreadsheet met de Weidian-ID en link."
 ],
 "pl": [
  "Wyszukiwanie działa w przeglądarce. Podgląd pozostaje na tej karcie. Ulubione, porównania, ustawienia i historia są na tym urządzeniu.",
  "Skontaktuj się z KakoBuy z poziomu zamówienia. Błędy zgłoś Findspreadsheet, podając identyfikator Weidian i link."
 ],
 "ru": [
  "Поиск выполняется в браузере. Предпросмотр остаётся в этой вкладке. Избранное, сравнения, настройки и история хранятся на устройстве.",
  "По вопросам заказа обратитесь в KakoBuy со страницы заказа. Об ошибке в карточке сообщите Findspreadsheet, указав ID Weidian и ссылку."
 ],
 "uk": [
  "Пошук працює у браузері. Перегляд лишається у вкладці. Обране, порівняння, налаштування й історія зберігаються на пристрої.",
  "Щодо замовлення зверніться до KakoBuy зі сторінки замовлення. Про помилку повідомте Findspreadsheet, вказавши ID Weidian і посилання."
 ],
 "ja": [
  "画像検索はブラウザ内で行い、プレビューはこのタブに残ります。お気に入り、比較、設定、履歴は端末に保存されます。",
  "注文のお問い合わせはKakoBuyの注文画面から。商品情報の誤りはWeidian IDとリンクを添えてFindspreadsheetへご連絡ください。"
 ],
 "ko": [
  "이미지 검색은 브라우저에서 실행되며 미리보기는 이 탭에 남습니다. 즐겨찾기, 비교, 설정과 기록은 이 기기에 저장됩니다.",
  "주문 문의는 KakoBuy 주문 화면에서 해 주세요. 상품 오류는 Weidian ID와 링크를 첨부해 Findspreadsheet에 알려 주세요."
 ],
 "ar": [
  "تتم المطابقة داخل المتصفح وتبقى المعاينة في علامة التبويب هذه. تُحفظ المفضلة والمقارنات والإعدادات والسجل على هذا الجهاز.",
  "للاستفسار عن طلب تواصل مع KakoBuy من صفحة الطلب. أبلغ Findspreadsheet عن أخطاء المنتج مع معرّف Weidian والرابط."
 ],
 "sv": [
  "Bildsökningen körs i webbläsaren. Förhandsvisningen finns i fliken. Favoriter, jämförelser, inställningar och historik sparas på enheten.",
  "Kontakta KakoBuy via din beställning. Rapportera produktfel till Findspreadsheet med Weidian-ID och länk."
 ],
 "da": [
  "Billedsøgning sker i browseren. Eksemplet bliver i fanen. Favoritter, sammenligninger, indstillinger og historik gemmes på enheden.",
  "Kontakt KakoBuy fra ordren. Meld produktfejl til Findspreadsheet med Weidian-ID og link."
 ],
 "no": [
  "Bildesøk skjer i nettleseren. Forhåndsvisningen blir i fanen. Favoritter, sammenligninger, valg og historikk lagres på enheten.",
  "Kontakt KakoBuy via ordren. Meld produktfeil til Findspreadsheet med Weidian-ID og lenke."
 ],
 "fi": [
  "Kuvahaku toimii selaimessa. Esikatselu säilyy välilehdellä. Suosikit, vertailut, asetukset ja historia tallennetaan laitteelle.",
  "Ota tilauksesta yhteyttä KakoBuyhin tilauksen kautta. Ilmoita tuotetietovirheestä Findspreadsheetille Weidian-tunnuksen ja linkin kanssa."
 ],
 "ro": [
  "Căutarea rulează în browser. Previzualizarea rămâne în filă. Favoritele, comparațiile, preferințele și istoricul rămân pe dispozitiv.",
  "Contactează KakoBuy din pagina comenzii. Raportează erorile către Findspreadsheet cu ID-ul Weidian și linkul."
 ],
 "hu": [
  "A képkeresés a böngészőben fut. Az előnézet ezen a lapon marad. A kedvencek, összehasonlítások, beállítások és előzmények az eszközön maradnak.",
  "A rendelés oldaláról keresd a KakoBuy ügyfélszolgálatát. A hibát a Weidian-azonosítóval és linkkel jelezd a Findspreadsheetnek."
 ],
 "tr": [
  "Görsel arama tarayıcıda çalışır. Önizleme bu sekmede kalır. Favoriler, karşılaştırmalar, tercihler ve geçmiş cihazda saklanır.",
  "Sipariş sayfasından KakoBuy ile iletişime geçin. Ürün hatalarını Weidian kimliği ve bağlantısıyla Findspreadsheet’e bildirin."
 ],
 "cs": [
  "Vyhledávání běží v prohlížeči. Náhled zůstává na této kartě. Oblíbené, srovnání, nastavení a historie zůstávají v zařízení.",
  "Kontaktujte KakoBuy ze stránky objednávky. Chyby v nabídce nahlaste Findspreadsheet s ID Weidian a odkazem."
 ]
}
const words={
en:'Crop|Visual similarity|Recently viewed|About|Privacy|Contact',
zh:'裁剪|视觉相似度|最近浏览|关于我们|隐私|联系',
de:'Zuschneiden|Bildähnlichkeit|Zuletzt angesehen|Über uns|Datenschutz|Kontakt',
es:'Recortar|Similitud visual|Vistos recientemente|Acerca de|Privacidad|Contacto',
fr:'Recadrer|Ressemblance visuelle|Consultés récemment|À propos|Confidentialité|Contact',
it:'Ritaglia|Somiglianza visiva|Visti di recente|Chi siamo|Privacy|Contatti',
pt:'Recortar|Semelhança visual|Vistos recentemente|Sobre|Privacidade|Contato',
nl:'Bijsnijden|Visuele gelijkenis|Recent bekeken|Over ons|Privacy|Contact',
pl:'Przytnij|Podobieństwo wizualne|Ostatnio oglądane|O nas|Prywatność|Kontakt',
ru:'Обрезать|Визуальное сходство|Недавние просмотры|О нас|Конфиденциальность|Контакты',
uk:'Обрізати|Візуальна схожість|Нещодавно переглянуті|Про нас|Приватність|Контакти',
ja:'切り抜き|画像の類似度|閲覧履歴|このサイトについて|プライバシー|お問い合わせ',
ko:'자르기|이미지 유사도|최근 본 상품|사이트 소개|개인정보|문의',
ar:'اقتصاص|التشابه البصري|شوهدت مؤخرًا|من نحن|الخصوصية|اتصل بنا',
sv:'Beskär|Visuell likhet|Senast visade|Om oss|Integritet|Kontakt',
da:'Beskær|Visuel lighed|Senest set|Om os|Privatliv|Kontakt',
no:'Beskjær|Visuell likhet|Nylig sett|Om oss|Personvern|Kontakt',
fi:'Rajaa|Kuvan samankaltaisuus|Viimeksi katsotut|Tietoa|Tietosuoja|Yhteystiedot',
ro:'Decupează|Similaritate vizuală|Vizualizate recent|Despre noi|Confidențialitate|Contact',
hu:'Kivágás|Képi hasonlóság|Legutóbb megtekintett|Rólunk|Adatvédelem|Kapcsolat',
tr:'Kırp|Görsel benzerlik|Son görüntülenenler|Hakkımızda|Gizlilik|İletişim',
cs:'Oříznout|Vizuální podobnost|Naposledy zobrazené|O nás|Soukromí|Kontakt'}
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const read=k=>{try{return JSON.parse(localStorage[k])||[]}catch{return []}}
const ids=a=>[...new Set(Array.isArray(a)?a:[])].filter(id=>/^\d{9,12}$/.test(id)).slice(0,4)
const link=id=>'/product/'+id+'/'
const notify=()=>window.dispatchEvent(new Event('priceTargetChanged'))
export function extras(ctx){
 const {p,t,lang,name,price,esc,json}=ctx
 const [crop,visual,recent,about,privacy,contact]=words[lang].split('|')
 const labels={about,privacy,contact}
 if(info[lang])[labels.private,labels.support]=info[lang]
 if(lang==='zh')Object.assign(labels,{private:'搜图在浏览器内完成，预览保存在当前标签页。收藏、对比、偏好和浏览记录保存在本设备。重置将清除这些数据。',support:'订单问题请登录 KakoBuy 从相应订单联系客服。商品信息有误，请复制微店商品 ID 和商品链接，向 Findspreadsheet 反馈。'})
 for(const el of all('[data-lens]'))if(labels[el.dataset.lens])el.textContent=labels[el.dataset.lens]
 if(labels[p])document.title=labels[p]+' | KakoBuy Lens'
 if($('#forget'))$('#forget').onclick=()=>{
  for(const key of ['maxSaved','maxLang','maxCur','lensCompare','lensHistory'])localStorage.removeItem(key)
  for(const key of ['maxLang','maxSwitch','quickMatches','lensQuery'])sessionStorage.removeItem(key)
  location.reload()
 }
 let picks=ids(read('lensCompare'))
 const button=x=>'<button class="pick13" data-pick="'+x.id+'" '+(picks.length>=4&&!picks.includes(x.id)?'disabled ':'')+'aria-pressed="'+picks.includes(x.id)+'">'+t('Compare')+'</button>'
 const cost=x=>'<b data-price="'+x.id+'" data-usd="'+x.u+'" data-yuan="'+x.yuan+'">'+price(x)+'</b>'
 let refresh
 function sync(){
  for(const b of all('[data-pick]')){
   const on=picks.includes(b.dataset.pick)
   b.setAttribute('aria-pressed',on)
   b.disabled=!on&&picks.length>=4
  }
  $('#tray13')?.remove()
  if(picks.length&&p!=='compare'){
   document.body.insertAdjacentHTML('beforeend','<aside id="tray13"><a href="/compare/">'+t('Compare')+' · '+picks.length+'/4 →</a><button aria-label="'+esc(t('Reset'))+'">×</button></aside>')
   $('#tray13 button').onclick=()=>save([])
  }
  refresh?.()
 }
 function save(a){picks=ids(a);localStorage.lensCompare=JSON.stringify(picks);sync()}
 document.addEventListener('click',e=>{
  const id=e.target.closest('[data-pick]')?.dataset.pick
  if(id)save(picks.includes(id)?picks.filter(i=>i!==id):[...picks,id])
 })
 const restore=()=>{picks=ids(read('lensCompare'));sync()}
 window.addEventListener('pageshow',restore)
 window.addEventListener('storage',e=>{if(e.key==='lensCompare')restore()})
 sync()
 function product(x){
  $('.moreActions')?.insertAdjacentHTML('afterend',button(x))
  const history=read('lensHistory')
  const past=(Array.isArray(history)?history:[]).filter(v=>v&&/^\d{9,12}$/.test(v.id)&&v.id!==x.id&&safeImage(v.thumb)&&typeof v.t==='string'&&Number(v.u)>0).slice(0,8)
  const {id,t:title,u,yuan}=x
  localStorage.lensHistory=JSON.stringify([{id,t:title,thumb:x.thumb||x.i,backup:x.refs?.[0]||x.i,u,yuan},...past])
  if(!past.length)return
  $('#product').insertAdjacentHTML('afterend','<section id="past13"><h2>'+recent+' <button>'+t('Reset')+'</button></h2><div>'+past.map(v=>'<a href="'+link(v.id)+'"><img loading="lazy" src="'+esc(v.thumb)+'" data-backup="'+esc(safeImage(v.backup)?v.backup:'')+'" alt="'+esc(name(v))+'">'+esc(name(v))+'<br>'+cost({...v,u:Number(v.u),yuan:Number(v.yuan)})+'</a>').join('')+'</div></section>')
  $('#past13 button').onclick=()=>{localStorage.removeItem('lensHistory');$('#past13').remove()}
 }
 function compare(map){
  refresh=()=>{
   const items=picks.map(id=>map.get(id)).filter(Boolean)
   $('#grid').innerHTML='<p><a href="/spreadsheet/">＋ '+t('All finds')+' · '+items.length+'/4</a>　<a href="/image-search/">'+t('Image search')+' ↗</a></p><div id="comparison">'+items.map(x=>'<section><a href="'+link(x.id)+'"><img src="'+esc(x.thumb||x.i)+'" data-id="'+x.id+'" alt="'+esc(name(x))+'"><strong>'+esc(name(x))+'</strong></a><small>'+x.id+'</small>'+cost(x)+'<a href="'+link(x.id)+(x.q.length?'#photos':'')+'">QC × '+x.q.length+'</a><details open><summary>'+t('Size')+'</summary><span id="opt'+x.id+'">…</span></details><a class="buy13" href="https://item3.kakobuy.com/item/details?url='+encodeURIComponent('https://weidian.com/item.html?itemID='+x.id)+'" target="_blank" rel="noopener sponsored">'+t('Buy on KakoBuy')+' ↗</a>'+button(x)+'</section>').join('')+'</div>'
   for(const x of items)json('options/'+(Number(x.id)%128)).catch(()=>({})).then(async a=>{
    const groups=a[x.id]||await fetch('/api/options?id='+x.id,{signal:AbortSignal.timeout(9000)}).then(r=>r.json()).then(v=>v.id===x.id?v.groups:[]).catch(()=>[])
    const terms=await json('style-terms').catch(()=>null)
    const box=$('#opt'+x.id)
    if(!box)return
    const sizes=groups?.find(([key])=>/size|尺码|尺寸/i.test(key))?.[1]||[]
    box.textContent=sizes.filter(([v])=>!/please use the new weidian link/i.test(v)).map(([v])=>terms?variantLabels(lang,{},terms).text(v):v).join(' · ')||t('Check options on KakoBuy')
   })
   notify()
  }
  refresh()
 }
 return {button,product,compare,photo:opts=>photo({...ctx,...opts,crop,visual})}
}
export async function preview(file){
 const img=new Image(),src=URL.createObjectURL(file)
 try{
  img.src=src;await img.decode()
  const canvas=document.createElement('canvas'),scale=Math.min(1,1080/Math.max(img.width,img.height))
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
  const c=canvas.getContext('2d');c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(img,0,0,canvas.width,canvas.height)
  return canvas.toDataURL('image/jpeg',.9)
 }finally{URL.revokeObjectURL(src)}
}
function photo({d,map,t,esc,lang,brandLabel,draw,crop,visual,money,unit}){

 const {brands,cats}=JSON.parse($('#lensMeta').textContent)
 const status=$('#status'),sample=$('#sample')
 const options=(a,fn)=>a.map(([key,n])=>'<option value="'+esc(key)+'">'+esc(fn(key,n))+'</option>').join('')
 status.insertAdjacentHTML('beforebegin','<div id="editor" hidden><button id="crop13">'+crop+'</button><button id="again13">'+t('Reset')+'</button></div><dialog id="cropBox"><canvas dir="ltr"></canvas><div dir="ltr">'+['←','→','↑','↓'].map((v,i)=>'<label>'+v+' <input type="range" min="0" max="100" value="'+(i%2?100:0)+'"></label>').join('')+'</div><button id="apply13">'+t('Search')+'</button><button id="cancel13">'+t('Close')+'</button></dialog><form id="refine" hidden><select name="sort" aria-label="'+t('Sort')+'"><option value="">'+visual+'</option><option value="up">'+t('Price low to high')+'</option><option value="down">'+t('Price high to low')+'</option></select><select name="cat" aria-label="'+t('Categories')+'"><option value="">'+t('Categories')+'</option>'+options(cats,(_,n)=>t(n))+'</select><select name="brand" aria-label="'+t('Popular brands')+'"><option value="">'+t('Popular brands')+'</option>'+options(brands,k=>brandLabel(k,lang))+'</select><label><input name="qc" type="checkbox"> QC</label><input name="min" type="number" min="0" step="any" inputmode="decimal"><input name="max" type="number" min="0" step="any" inputmode="decimal"><button type="reset">'+t('Clear filters')+'</button></form>')
 const form=$('#refine'),f=form.elements,modal=$('#cropBox'),canvas=$('#cropBox canvas'),sliders=all('#cropBox input')
 let rows=[],original='',current='',job=0
 function units(){for(const [key,s] of [['min','≥'],['max','≤']]){
  f[key].placeholder=s+' '+unit();f[key].setAttribute('aria-label',t('Price')+' '+f[key].placeholder)
 }}
 units()
 function render(){
  if(!rows.length)return
  const set=brands.find(([k])=>k===f.brand.value)?.[1]
  const filtered=rows.map(([id])=>map.get(id)).filter(x=>x&&(!set||set.includes(x.id))&&matches(x,f.cat.value)&&(!f.qc.checked||x.q.length)&&(!f.min.value||money(x)>=+f.min.value)&&(!f.max.value||money(x)<=+f.max.value))
  if(f.sort.value)filtered.sort((a,b)=>(f.sort.value==='up'?1:-1)*(money(a)-money(b)))
  draw(filtered)
  all('#grid article').forEach((el,i)=>{
   const x=filtered[i],score=rows.find(([id])=>id===x.id)?.[1]
   el.insertAdjacentHTML('beforeend',(Number.isFinite(score)?'<span class="similar13">'+visual+' · '+score+'/100</span>':'')+'<button class="match13" data-match="'+x.id+'">'+t('Search by image')+'</button>')
  })
  status.textContent=filtered.length+' / '+rows.length+' '+t('items')
 }
 form.oninput=render;form.onreset=()=>queueMicrotask(render);form.onsubmit=e=>e.preventDefault()
 window.addEventListener('maxcurrency',()=>{f.min.value=f.max.value='';units();render()})
 window.addEventListener('lensPrices',e=>{
  let changed=false
  for(const [id,v] of e.detail){const x=map.get(id);if(x&&v?.usd&&(x.u!==v.usd||v.cny&&x.yuan!==v.cny)){x.u=v.usd;x.yuan=v.cny||v.usd*7.26;changed=true}}
  if(changed&&(f.sort.value||f.min.value||f.max.value))render()
 })
 function show(){
  sample.hidden=!current
  if(current)sample.src=current
  form.hidden=false;$('#editor').hidden=!original
  render()
 }
 async function search(input,keep=false){
  if(!input)return
  const seq=++job
  status.textContent=t('Comparing photos…')
  try{
   let file=input
   if(typeof input==='string'){
    const x=map.get(input),src=x.thumb||x.i
    if(src.startsWith('/'))try{const r=await fetch(src);if(r.ok&&r.headers.get('content-type')?.startsWith('image/'))file=await r.blob()}catch{}
   }
   const [hits,url]=await Promise.all([searchWithPicture(file,d,true),typeof file==='string'?Promise.resolve(map.get(file).i):preview(file)])
   if(seq!==job)return
   current=url
   if(!keep)original=url.startsWith('data:')?url:''
   rows=hits
   form.reset();show()
   try{
    sessionStorage.removeItem('lensQuery')
    sessionStorage.quickMatches=JSON.stringify(rows.map(([id])=>id))
    sessionStorage.lensQuery=JSON.stringify({rows,original,current:current===original?'':current})
   }catch{}
   history.replaceState(null,'','/image-search/#matches')
   $('#drop').scrollIntoView({block:'center'})
  }catch{if(seq===job)status.textContent=t('Photo search failed. Try a JPEG or PNG.')}
 }
 const img=new Image()
 function rect(){
  const [a,b,c,d]=sliders.map(x=>+x.value)
  return [a*.01,c*.01,(b-a)*.01,(d-c)*.01]
 }
 function paint(){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,[x,y,a,b]=rect()
  ctx.drawImage(img,0,0,w,h);ctx.fillStyle='#0008';ctx.beginPath();ctx.rect(0,0,w,h);ctx.rect(x*w,y*h,a*w,b*h);ctx.fill('evenodd')
  ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(x*w,y*h,a*w,b*h)
 }
 sliders.forEach((s,i)=>s.oninput=()=>{s.value=i%2?Math.max(+s.value,+sliders[i-1].value+2):Math.min(+s.value,+sliders[i+1].value-2);paint()})
 let start
 const point=e=>{const r=canvas.getBoundingClientRect();return [Math.round((e.clientX-r.left)*100/r.width),Math.round((e.clientY-r.top)*100/r.height)]}
 canvas.onpointerdown=e=>{start=point(e);canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>start=null
 canvas.onpointermove=e=>{
  if(!start)return
  point(e).forEach((n,i)=>{const a=Math.max(0,Math.min(98,n,start[i]));sliders[i*2].value=a;sliders[i*2+1].value=Math.max(a+2,n,start[i])})
  paint()
 }
 $('#crop13').onclick=async()=>{
  if(!original.startsWith('data:image/jpeg;base64,'))return
  img.src=original;await img.decode()
  canvas.width=img.width;canvas.height=img.height
  sliders.forEach((s,i)=>s.value=i%2?90:10)
  paint();modal.showModal()
 }
 $('#apply13').onclick=()=>{
  const [x,y,a,b]=rect(),c=document.createElement('canvas')
  c.width=Math.max(1,a*img.width);c.height=Math.max(1,b*img.height)
  c.getContext('2d').drawImage(img,x*img.width,y*img.height,c.width,c.height,0,0,c.width,c.height)
  modal.close();c.toBlob(blob=>search(blob,true))
 }
 $('#cancel13').onclick=()=>modal.close()
 $('#again13').onclick=async()=>search(await (await fetch(original)).blob())
 $('#grid').onclick=e=>{const id=e.target.closest('[data-match]')?.dataset.match;if(id)search(id)}
 $('#upload').onchange=e=>{search(e.target.files[0]);e.target.value=''}
 $('#example').onclick=()=>search('7869189935')
 $('#upload').disabled=$('#example').disabled=false
 $('#drop').ondragover=e=>e.preventDefault()
 $('#drop').ondrop=e=>{e.preventDefault();search(e.dataTransfer.files[0])}
 document.onpaste=e=>search(e.clipboardData.files[0])
 const demo=new URLSearchParams(location.search).get('demo')
 if(map.has(demo))return search(demo)
 if(location.hash.startsWith('#matches')){
  try{
   const list=location.hash.startsWith('#matches=')?location.hash.slice(9).split(','):JSON.parse(sessionStorage.quickMatches)
   const q=JSON.parse(sessionStorage.lensQuery||'{}')
   rows=list.filter(id=>map.has(id)).slice(0,48).map((id,i)=>[id,q.rows?.[i]?.[0]===id?q.rows[i][1]:null])
   if(rows[0]?.[0]===q.rows?.[0]?.[0]){original=q.original||'';current=q.current||original}
   if(rows.length)show()
  }catch{}
 }
}
