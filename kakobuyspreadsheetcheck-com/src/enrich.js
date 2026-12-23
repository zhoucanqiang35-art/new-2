const resources=new Map(), allIds=new Map()
const phrases={
 en:'Image search|Brand picks|Why KakoBuy?|Compare items from different sellers, check your warehouse photos and select a shipping route before dispatch.|Checking QC|No QC photos|QC unavailable|Price not refreshed|Checked|Similar products|Seller photos|Try again|Material|Weight',
 'zh-CN':'图片搜索|热门品牌|为什么选择 KakoBuy？|可对比不同卖家的商品，入库后核对实拍，再选择合箱和配送线路。|正在查询实拍|暂无实拍|实拍查询失败|价格未更新|已核价|同类推荐|商品原图|重试|材质|重量',
 de:'Bildersuche|Marken|Warum KakoBuy?|Artikel vergleichen, Lagerfotos prüfen und den Versand auswählen.|QC wird geprüft|Keine QC-Fotos|QC nicht verfügbar|Preis nicht aktualisiert|Geprüft|Ähnliche Artikel|Verkäuferfotos|Erneut versuchen|Material|Gewicht',
 es:'Buscar por imagen|Marcas|¿Por qué KakoBuy?|Compara artículos, revisa fotos de almacén y elige tu envío.|Consultando QC|Sin fotos QC|QC no disponible|Precio sin actualizar|Verificado|Productos similares|Fotos del vendedor|Reintentar|Material|Peso',
 fr:'Recherche par image|Marques|Pourquoi KakoBuy ?|Comparez les articles, consultez les photos en entrepôt et choisissez le transport.|Vérification QC|Pas de photos QC|QC indisponible|Prix non actualisé|Vérifié|Articles similaires|Photos du vendeur|Réessayer|Matière|Poids',
 it:'Cerca per immagine|Marchi|Perché KakoBuy?|Confronta articoli, foto di magazzino e metodi di spedizione.|Verifica QC|Nessuna foto QC|QC non disponibile|Prezzo non aggiornato|Verificato|Prodotti simili|Foto del venditore|Riprova|Materiale|Peso',
 pt:'Pesquisa por imagem|Marcas|Por que KakoBuy?|Compare itens, veja as fotos do armazém e escolha o envio.|Verificando QC|Sem fotos QC|QC indisponível|Preço não atualizado|Verificado|Itens similares|Fotos do vendedor|Tentar novamente|Material|Peso',
 nl:'Zoeken op foto|Merken|Waarom KakoBuy?|Vergelijk producten, bekijk magazijnfoto’s en kies de verzending.|QC controleren|Geen QC-foto’s|QC niet beschikbaar|Prijs niet bijgewerkt|Gecontroleerd|Vergelijkbare artikelen|Verkopersfoto’s|Opnieuw|Materiaal|Gewicht',
 ja:'画像検索|ブランド|KakoBuy の利点|商品や倉庫写真を比較し、配送方法を選べます。|確認中|検品写真なし|取得失敗|価格未更新|確認済み|関連商品|販売者の写真|再試行|素材|重量',
 ko:'이미지 검색|브랜드|KakoBuy의 장점|상품과 검수 사진을 비교하고 배송 방법을 선택하세요.|조회 중|검수 사진 없음|조회 실패|가격 미갱신|확인됨|관련 상품|판매자 사진|재시도|소재|무게',
 pl:'Szukaj obrazem|Marki|Dlaczego KakoBuy?|Porównaj produkty, sprawdź zdjęcia z magazynu i wybierz dostawę.|Sprawdzanie QC|Brak zdjęć QC|QC niedostępne|Cena nieaktualizowana|Sprawdzono|Podobne produkty|Zdjęcia sprzedawcy|Ponów|Materiał|Waga',
 cs:'Hledat obrázkem|Značky|Proč KakoBuy?|Porovnejte zboží, ověřte fotografie ze skladu a zvolte dopravu.|Kontrola QC|Bez fotek QC|QC nedostupné|Cena neaktualizována|Ověřeno|Podobné zboží|Fotky prodejce|Opakovat|Materiál|Hmotnost',
 da:'Billedsøgning|Mærker|Hvorfor KakoBuy?|Sammenlign varer, se lagerfotos og vælg fragt.|Tjekker QC|Ingen QC-fotos|QC utilgængelig|Pris ikke opdateret|Tjekket|Lignende varer|Sælgerens fotos|Prøv igen|Materiale|Vægt',
 no:'Bildesøk|Merker|Hvorfor KakoBuy?|Sammenlign varer, se lagerbilder og velg frakt.|Sjekker QC|Ingen QC-bilder|QC utilgjengelig|Pris ikke oppdatert|Sjekket|Lignende varer|Selgerbilder|Prøv igjen|Materiale|Vekt',
 sv:'Bildsökning|Märken|Varför KakoBuy?|Jämför varor, granska lagerbilder och välj frakt.|Kontrollerar QC|Inga QC-bilder|QC saknas|Pris ej uppdaterat|Kontrollerad|Liknande varor|Säljarbilder|Försök igen|Material|Vikt',
 hu:'Képkeresés|Márkák|Miért a KakoBuy?|Hasonlítsa össze a termékeket, ellenőrizze a raktári képeket és válasszon szállítást.|QC keresés|Nincs QC kép|QC nem elérhető|Az ár nem frissült|Ellenőrizve|Hasonló termékek|Eladói képek|Újra|Anyag|Súly',
 ro:'Căutare vizuală|Mărci|De ce KakoBuy?|Compară produsele, verifică pozele din depozit și alege livrarea.|Verificare QC|Fără poze QC|QC indisponibil|Preț neactualizat|Verificat|Produse similare|Poze vânzător|Reîncearcă|Material|Greutate',
 tr:'Görselle ara|Markalar|Neden KakoBuy?|Ürünleri karşılaştırın, depo fotoğraflarını inceleyin ve kargo seçin.|QC aranıyor|QC fotoğrafı yok|QC alınamadı|Fiyat güncellenmedi|Kontrol edildi|Benzer ürünler|Satıcı fotoğrafları|Tekrar dene|Malzeme|Ağırlık',
 id:'Cari gambar|Merek|Mengapa KakoBuy?|Bandingkan produk, periksa foto gudang, lalu pilih pengiriman.|Memeriksa QC|Tanpa foto QC|QC tidak tersedia|Harga belum diperbarui|Dicek|Produk serupa|Foto penjual|Coba lagi|Bahan|Berat',
 ms:'Carian imej|Jenama|Mengapa KakoBuy?|Bandingkan produk, semak foto gudang dan pilih penghantaran.|Menyemak QC|Tiada foto QC|QC tidak tersedia|Harga belum dikemas kini|Disemak|Produk serupa|Foto penjual|Cuba lagi|Bahan|Berat',
 hi:'चित्र से खोजें|ब्रांड|KakoBuy क्यों?|उत्पादों की तुलना करें, गोदाम की तस्वीरें देखें और शिपिंग चुनें।|QC की जाँच|QC फ़ोटो नहीं|QC उपलब्ध नहीं|कीमत अपडेट नहीं हुई|जाँचा गया|समान उत्पाद|विक्रेता की तस्वीरें|पुनः प्रयास|सामग्री|वज़न',
 th:'ค้นหาด้วยภาพ|แบรนด์|ทำไมต้อง KakoBuy|เปรียบเทียบสินค้า ตรวจรูปจากคลัง และเลือกวิธีจัดส่ง|กำลังตรวจ QC|ไม่มีรูป QC|โหลด QC ไม่ได้|ราคาไม่อัปเดต|ตรวจแล้ว|สินค้าใกล้เคียง|รูปผู้ขาย|ลองอีกครั้ง|วัสดุ|น้ำหนัก'
}
function ui(i){return (phrases[locale]||phrases.en).split('|')[i]}
function detailURL(id){return '/products/'+id+'/'}
function queryItem(x,type,refresh=false){
 const key=type+x.id
 if(!refresh&&resources.has(key))return resources.get(key)
 const task=fetch('/api/'+type+'?ids='+x.id,{cache:'no-store',signal:AbortSignal.timeout(16500)}).then(async r=>{
  if(!r.ok)throw Error('unavailable')
  const result=(await r.json())[x.id]
  if(!result)throw Error('unavailable')
  if(type==='qc')setQC(x,result)
  else x.details=result
  return result
 }).catch(()=>{if(type==='qc')x.qStatus='error';return null})
 resources.set(key,task)
 return task
}
function setQC(x,r){
 if(r.status==='ready'&&r.urls.length){
  if(!x.q.length||x.q[0].startsWith('https:')||r.urls.length>x.q.length)x.q=r.urls
  if(x.q[0].startsWith('https:'))try{sessionStorage.setItem('qc-'+x.id,JSON.stringify([Date.now(),x.q]))}catch{}
 }
 x.qStatus=r.status
}
function rememberCatalog(){
 const known=new Set(Object.keys(sessionStorage).filter(k=>k.startsWith("qc-")))
 for(const x of data){
  allIds.set(x.id,x)
  if(!x.q.length&&known.has("qc-"+x.id))try{
   const cached=sessionStorage.getItem('qc-'+x.id)
   if(cached){const [when,urls]=JSON.parse(cached);if(Date.now()-when<180000&&urls.every(u=>u.startsWith('https://')))x.q=urls}
  }catch{}
 }
}
function qcText(x){
 if(x.q.length)return x.q.length+' '+t('Warehouse QC')+(x.qStatus==='error'?' · '+ui(6):'')
 return ui(x.qStatus==='none'?5:x.qStatus==='error'?6:4)
}
function qcMarker(x){return '<span class="qcMark">'+esc(qcText(x))+(x.q.length?'':' · '+ui(10))+'</span>'}
function qcNotice(){
 const count=data.reduce((n,x)=>n+Number(!!x.q.length),0)
 const totals=data.length.toLocaleString(locale)
 const words=locale==='zh-CN'?'可查询 '+totals+' 件 · 当前已收录实拍 '+count+' 件 · 没有实拍时显示商品原图':locale==='en'?'Searchable items: '+totals+' · QC photos found for '+count+' items so far · Seller photos are labelled separately.':t('All products')+' · '+totals+'  /  '+t('With QC photos')+' · '+count+'  /  '+ui(10)+' ≠ QC'
 $('qcNotice').textContent=words
}
function qcList(){
 const nodes=Array.from(visibleItems).filter(el=>el.isConnected)
 for(const el of nodes){
  const x=allIds.get(el.dataset.priceId)
  if(!x||x.qStatus||x.waiting||page!=='qc-photos'&&x.q.length)continue
  x.waiting=true
  queueQC.add(x)
 }
 pullQC()
}
const queueQC=new Set()
let pulling=false
async function pullQC(){
 if(pulling||!queueQC.size||document.hidden)return
 pulling=true
 const batch=Array.from(queueQC).slice(0,4)
 batch.forEach(x=>queueQC.delete(x))
 let out={}
 try{const r=await fetch('/api/qc?ids='+batch.map(x=>x.id).join(','),{signal:AbortSignal.timeout(15500)});if(r.ok)out=await r.json()}catch{}
 for(const x of batch){
  x.waiting=false
  if(out[x.id])setQC(x,out[x.id]);else x.qStatus='error'
  const card=document.querySelector('#grid [data-price-id="'+x.id+'"]')
  if(!card)continue
  const marker=card.querySelector('.qcMark')
  if(marker)marker.outerHTML=qcMarker(x)
  if(x.q.length&&!marker&&!card.querySelector('.badge')){
   const tag=document.createElement('span');tag.className='badge';tag.textContent=qcText(x)
   card.querySelector('a').appendChild(tag)
  }
  if(x.q.length&&mode==='qc'){
   const img=card.querySelector('img')
   if(img)img.src=x.q[0]
   const a=card.querySelector('a');if(a)a.href=detailURL(x.id)+'?qc=1'
  }
 }
 pulling=false
 if($('qcNotice'))qcNotice()
 if(queueQC.size)setTimeout(pullQC,350)
}
function priceBadges(){
 for(const el of document.querySelectorAll('[data-price-id] .price,#pd .cost')){
  const x=allIds.get(el.closest('[data-price-id]')?.dataset.priceId||params.get('id'))
  if(!x)continue
  const info=x.failed?ui(7):x.at&&Date.now()-x.at<45000?ui(8)+' '+new Date(x.at).toLocaleTimeString(locale):t('Estimated prices')
  el.title=info
  el.setAttribute('aria-label',el.textContent+' · '+info)
  el.classList.toggle('unconfirmed',!!x.failed)
  if(el.classList.contains('cost')){
   const status=$('priceStatus')
   if(status){status.textContent=info;status.classList.toggle('alertPrice',!!x.failed)}
  }
 }
}
function refreshItem(x){
 const id=x.id
 if(x.started)return
 x.started=true
 Promise.all([queryItem(x,'qc'),queryItem(x,'specs')]).then(()=>{
  if(params.get('id')===id){
   const wasOpen=$('agents')&&!$('agents').hidden
   const focus=document.activeElement?.id
   renderProduct().then(()=>{
    if(wasOpen&&$('agents')?.hidden)$('agentsBtn').click()
    if(focus)$(focus)?.focus({preventScroll:true})
   })
  }
 })
}
function similar(x){
 const list=data.filter(y=>y.c===x.c&&y.id!==x.id).sort((a,b)=>Number(!a.i.startsWith('/'))-Number(!b.i.startsWith('/'))).slice(0,6)
 return '<h2>'+ui(9)+'</h2><div class="similar">'+list.map(y=>'<a data-price-id="'+y.id+'" href="'+detailURL(y.id)+'">'+photo(y)+'<span>'+esc(y.t)+'</span><strong class="price">'+money(y)+'</strong></a>').join('')+'</div>'
}
let visualMatches=null
function descriptor(img,pad){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=8
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,8,8)
 const w=img.width,h=img.height,s=8/Math.max(w,h)
 if(pad===1)ctx.drawImage(img,(8-s*w)/2,(8-s*h)/2,w*s,h*s)
 else if(pad===2)ctx.drawImage(img,w*.1,h*.1,w*.8,h*.8,0,0,8,8)
 else ctx.drawImage(img,0,0,8,8)
 const rgb=ctx.getImageData(0,0,8,8).data,vec=[]
 for(let y=0;y<8;y+=2)for(let x=0;x<8;x+=2)for(let channel=0;channel<3;channel++){
  let i=y*32+x*4+channel
  vec.push(Math.round((rgb[i]+rgb[i+4]+rgb[i+32]+rgb[i+36])/4)>>3)
 }
 return vec
}
async function searchWithPicture(file){
 const ids=await findImage(file)
 sessionStorage.setItem('visualK',JSON.stringify(ids))
 location.assign('/search/?photo=1')
}
async function findImage(file){
 const bitmap=await createImageBitmap(file)
 const samples=[0,1,2].map(v=>descriptor(bitmap,v))
 bitmap.close()
 const [bytes,keys,hash]=await Promise.all([fetch('/visual.bin').then(r=>r.arrayBuffer()),fetch('/matches.json').then(r=>r.json()),file.arrayBuffer().then(ab=>crypto.subtle.digest('SHA-256',ab))])
 const exact=keys[Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')]
 const table=new Uint8Array(bytes),scores=new Map()
 for(let pos=0;pos<table.length;pos+=50){
  const row=table[pos]+256*table[pos+1]
  let best=scores.get(row)??Infinity
  for(let k=0;k<3;k++){
   const v=samples[k];let sum=k*24
   for(let j=0;j<48&&sum<best;j++)sum+=(table[pos+2+j]-v[j])**2
   best=Math.min(best,sum)
  }
  scores.set(row,best)
 }
 if(exact!=null)scores.set(exact,-1)
 if(scores.size!==data.length)throw Error('Index incomplete')
 return [...scores].sort((a,b)=>a[1]-b[1]).slice(0,48).map(([i])=>data[i].id)
}
function extras(){
 const button=$('cameraK')
 button.title=ui(0);button.setAttribute('aria-label',ui(0))
 if(page==='search'&&params.has('photo')){
  $('query').placeholder=ui(0)+' · '+t('Search')
 }
 if(isHome){
  const guideNote=$('catalogNote')
  guideNote.innerHTML='<summary>KakoBuy Spreadsheet Check · '+esc(t('How to Buy'))+'</summary><p>'+esc(locale==='en'?'Search the KakoBuy spreadsheet by product name, Weidian item number or photo. Compare the seller gallery with warehouse QC for the same item ID, then choose your color and size again on KakoBuy. The item price is checked against FindSpreadsheet. Check the checkout currency, domestic postage and international delivery separately.':locale==='zh-CN'?'输入商品名、微店编号，或上传图片查找商品。先核对商品编号，再对比卖家原图和仓库实拍。跳转 KakoBuy 后重新选择颜色、尺码和数量。本站参考价与 FindSpreadsheet 详情页核对，下单时请分别确认结算币种、国内邮费和国际运费。':ui(3)+' '+t('Check color, size and item price.')+' '+t('Shipping not included'))+'</p>'
  const brands=['Nike','Jordan','Adidas','Louis Vuitton','Dior','Gucci','Supreme','New Balance']
  const qc=data.filter(x=>x.q.length).sort((a,b)=>Number(b.id)-Number(a.id)).slice(0,7)
  $('lowerK').innerHTML='<div class="brandShelf"><h2>'+esc(ui(1))+'</h2>'+brands.map(b=>'<a href="/spreadsheet/?q='+encodeURIComponent(b)+'">'+b+'</a>').join('')+'</div><div class="qcShelf"><h2><a href="/qc-photos/">'+esc(t('Warehouse QC'))+'</a></h2><div>'+qc.map(x=>'<a href="'+detailURL(x.id)+'?qc=1">'+photo(x,x.q[0])+'</a>').join('')+'</div></div><article class="whyK" id="why-kakobuy" lang="'+locale+'"><h2>'+esc(ui(2))+'</h2>'+whyArticle[locale].map(paragraph=>'<p>'+esc(paragraph)+'</p>').join('')+'<a href="/how-to-buy/">'+esc(t('How to Buy'))+' →</a></article>'
  if(location.hash==='#why-kakobuy'&&!whyVisited){
   whyVisited=true
   requestAnimationFrame(()=>$('why-kakobuy')?.scrollIntoView({block:'start'}))
  }
 }
}
function attachCamera(){
 const b=document.createElement('button')
 b.id='cameraK';b.type='button';b.innerHTML=svg('M3 6h4l2-3h6l2 3h4v14H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0')
 const inp=document.createElement('input')
 inp.type='file';inp.accept='image/jpeg,image/png,image/webp';inp.hidden=true;inp.id='fileK'
 $('query').after(b,inp)
 b.onclick=()=>inp.click()
 inp.onchange=async()=>{
  const f=inp.files[0];if(!f)return
  const prev=b.innerHTML;b.disabled=true;b.textContent='…'
  try{
   await searchWithPicture(f)
  }catch{alert(ui(0)+' · '+ui(11))}
  finally{inp.value='';b.disabled=false;b.innerHTML=prev}
 }
}


function setupSearchHints(input){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const examples=['Air Jordan 4','Stussy Hoodie','Nike Dunk Low','Adidas Samba','New Balance 2002']
 let timer, index=0
 const paused=()=>motion.matches||document.hidden||input.value||input===document.activeElement
 function restart(){
  clearTimeout(timer)
  input.placeholder=t('Search products, brands or paste a link…')
  if(paused())return
  function type(n=1){
   if(paused())return
   const term=examples[index]
   input.placeholder=t('Search')+' · '+term.slice(0,n)
   if(n<term.length)timer=setTimeout(()=>type(n+1),78)
   else{
    index=(index+1)%examples.length
    timer=setTimeout(index?()=>type():restart,2300)
   }
  }
  timer=setTimeout(()=>type(),1800)
 }
 for(const event of ['focus','blur','input'])input.addEventListener(event,restart)
 motion.addEventListener('change',restart)
 document.addEventListener('visibilitychange',restart)
 return restart
}
let refreshSearchHints
