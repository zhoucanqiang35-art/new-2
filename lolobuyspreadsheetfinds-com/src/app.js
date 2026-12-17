const $=s=>document.querySelector(s),store=localStorage
let lang=store.ll||'en',cur=store.cc||'USD',saved=JSON.parse(store.ss||'[]'),sort=0,limit=30
Object.assign(D['zh-Hans'],{Home:'首页',Spreadsheet:'商品目录','QC photos':'仓库验货图','Seller photos':'卖家图片','Buy on Pikobuy':'前往 LoloBuy 购买','Join Pikobuy':'加入 LoloBuy','View Weidian listing':'查看微店商品','View on FindSpreadsheet':'查看主站商品','Search products':'搜索商品名称、编号或微店链接','Featured finds':'精选推荐','View all products':'查看全部商品','Show more products':'加载更多','Save product':'收藏商品','Remove saved product':'取消收藏'})
for(const [locale,buyText,joinText] of [['ja','LoloBuyで購入','LoloBuyに登録'],['ko','LoloBuy에서 구매','LoloBuy 가입'],['ar','شراء عبر LoloBuy','انضم إلى LoloBuy'],['es','Comprar en LoloBuy','Únete a LoloBuy'],['fr','Acheter sur LoloBuy','Rejoindre LoloBuy'],['it','Acquista su LoloBuy','Iscriviti a LoloBuy']])Object.assign(D[locale],{'Buy on Pikobuy':buyText,'Join Pikobuy':joinText})
const paths={heart:'M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',down:'M6 9l6 6 6-6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',star:'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="'+paths[k]+'"/></svg>',t=k=>D[lang][k]||k,esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),name=x=>esc(D[lang].titles[x.idx]),money=x=>new Intl.NumberFormat(lang,{style:'currency',currency:cur}).format(cur==='USD'?Number((x.price/7.26).toFixed(2)):x.price*rates[cur]),url=x=>'#product/'+x.key,wd=x=>'https://weidian.com/item.html?itemID='+x.id
const cats=['All categories','Shoes','Hoodies','T-shirts','Jackets','Pants & shorts','Headwear','Accessories','Jerseys','Electronics','Other finds','Short sets'],keys=['all','shoes','hoodies-sweaters','t-shirts','jackets','pants-shorts','headwear','accessories','jersey','electronics','other-stuff','ShortSets']
const currencies='USD EUR GBP CNY CAD AUD JPY KRW HKD CHF BRL MXN PLN SEK NOK DKK INR SGD AED TRY NZD CZK'.split(' ')
const menu=(label,body,aria)=>'<details><summary aria-label="'+aria+'">'+label+icon('down')+'</summary><div class="menu">'+body+'</div></details>'
const choice=(kind,id,label,on)=>'<button class="'+(on?'active':'')+'" onclick="change(\''+kind+'\',\''+id+'\')">'+label+'</button>'
function change(k,v){if(k=='l')lang=store.ll=v;else cur=store.cc=v;render();if(routeHash().startsWith('#guide/'))focusRoute()}
function fav(x){let yes=saved.includes(x.key);return '<button aria-label="'+t(yes?'Remove saved product':'Save product')+'" class="heart '+(yes?'active':'')+'" onclick="save(\''+x.key+'\')">'+icon('heart')+'</button>'}
function save(id){saved=saved.includes(id)?saved.filter(y=>y!=id):[id,...saved];store.ss=JSON.stringify(saved);render()}
function search(q){return imageBox(q)}
const out=' target="_blank" rel="noopener noreferrer sponsored"'
copybook.en.steps[2][1]+=' If a manual form opens, check the Weidian link and enter the seller’s exact option and price. Stop if you cannot verify them.'
copybook['zh-Hans'].steps[2][1]+=' 如果进入手动填写页，先核对微店链接，再根据卖家页面填写款式、尺码和价格。信息无法确认时请先暂停提交。'
copybook['zh-Hans'].steps[5][1]='选中准备发货的商品并核对收货地址。按打包后的实际重量和尺寸比较可用线路，确认包裹总价后再支付国际运费。商品货款和国际运费分开支付。'
copybook['zh-Hans'].steps[6][1]='在 LoloBuy 账户中打开包裹详情，查看发货状态、承运商和国际运单号。发货后物流信息可能需要一段时间才会更新。'
copybook['zh-Hans'].qa[0][1]='这是独立的商品推荐预览站。账户、购买、仓储、运输和售后由 LoloBuy 处理。'
copybook['zh-Hans'].qa[2][1]='可以。在搜索框粘贴包含微店编号的链接，或直接输入商品编号。目录包含主站快照中全部带微店编号的商品。'
const guidePhotos=[
 [['find',89,36],['result',29,53]],
 [['detail',29,91],['buy',72,74]],
 [['manual',14,83],['fees',21,64]],
 [['checkout',93,68],['orders',14,70]],
 [['stock',22,49],['qc',30,52]],
 [['estimate',55,73],['routes',30,52]],
 [['menu',47,50],['sidebar',69,49],['parcel',31,38]]
]
const lessons={
en:[
 ['Find the exact Weidian listing','Search','Enter a product name, a Weidian URL or an item ID in the search box. Type “hoodie” and press Search. Entering the exact ID 7869178109 instead opens this product directly.','Open Embroidered Full Zip Hoodie in the results. If you see no match, check the digits and try the original Weidian link. Prices can change. Check the current listing before ordering.'],
 ['Match the item and copy its link','Product details','Compare the cover photo with the gallery thumbnails. Check that the Weidian number is 7869178109. The style and size buttons are references. Select the actual variant again on LoloBuy.','Choose Copy product link to save the original Weidian URL, then Buy on LoloBuy. If the product does not load, paste the copied URL in the LoloBuy search bar. Verify the seller and item before continuing.'],
 ['Choose options or fill in the order','Order form','If LoloBuy loads the listing, select the exact color, size and quantity there. If you see Fill Out Info to Purchase, check the product link, enter the seller’s product name and put the exact option names in Product specifications. Add a reference photo when helpful.','For a manual order, confirm the unit price in CNY with the seller, enter the domestic freight to the warehouse and check the quantity. The default 1.00 and 0.00 in this screenshot are placeholders. Stop and ask support if any amount is unclear.'],
 ['Review payment and follow the order','Payment','Read the seller conditions and verify the item, quantity, domestic shipping and fees. Use Add to Cart to collect more items or Buy Now to review a single order. The sample total is based on an unfilled form. International shipping is charged separately.','After payment, open the account menu and choose Orders. Search by order number to check whether payment or dispatch is pending. For changes, contact the purchasing agent with your order number and exact option before the seller ships.'],
 ['Check warehouse photos before shipping','Warehouse QC','Open Warehouse from the account menu. Look up the order number or product title and check the date range. If the parcel is still on its way to the warehouse, wait for inspection before looking for photos.','Compare size labels, color, seams, quantity and any visible damage. This sweater is a separate catalog QC example, not the hoodie order. Use photos attached to your own order to decide. If anything differs, request clarification before shipping.'],
 ['Estimate the cost of a parcel','Shipping costs','Open Freight estimate. Select your destination and enter the packed weight in grams. Add the product category and dimensions in centimeters when available, then choose Query. This example uses the United States and 1,000 g, not a measured hoodie weight.','Compare the quoted fee, delivery window, billing method and restrictions. Check whether discounts apply to you. Compare separate parcels with one combined parcel using the packed dimensions. The carrier’s verified measurements can change the final charge.'],
 ['Submit, track and inspect your parcel','Delivery','In Warehouse, select only items that have passed your checks. Submit them for delivery, verify the recipient, phone number, address and postal code, then choose a route and any packing services. Review the international shipping deposit before paying.','Open Parcels in the account menu, or My package in the sidebar. Use the package number for an international shipment. The earlier order number identifies the purchase from the seller.','Select Shipped or search for the package number. Open the parcel to check the carrier and tracking updates. On arrival, compare the contents with the order before confirming receipt. Keep the packaging and photos if anything is missing or damaged and request after-sales support from that parcel.']
],
'zh-Hans':[
 ['用微店编号找到同一件商品','搜索商品','在首页搜索框输入商品名称、微店链接或商品编号。跟着截图输入 hoodie，点 Search 查看搜索结果。也可以输入编号 7869178109 直达这件商品。','点击结果里的刺绣全拉链连帽衫。没有结果时，先检查编号，再试试粘贴原始微店链接。教程截图保留了拍摄时的价格，下单前请核对最新售价。'],
 ['核对商品并复制原始链接','核对商品','点主图下的缩略图查看细节，确认右侧微店编号为 7869178109。本站的款式、尺码仅供参考，跳转后需要在 LoloBuy 重新选择。','先点“复制商品链接”保存微店原始网址，再点“前往 LoloBuy 购买”。如果平台没有加载出商品，将复制的链接粘贴到官网搜索栏。核对店铺、商品和编号后再继续。'],
 ['选择规格或手动填写代购单','填写规格','若官网正常显示商品，直接选择颜色、尺码和数量。若出现图中的手动填写页，先核对 Product link，再填写卖家商品名，在 Product specifications 中照抄颜色、尺码和款式。必要时附上对应款式截图。','在费用栏依次核对人民币单价、卖家寄往国内仓库的运费和购买数量。图中的 1.00 和 0.00 是表单初始值。看不清卖家报价或运费时，先向平台客服确认再提交。'],
 ['核对货款并查看采购进度','付款与订单','阅读页面提示，逐项核对规格、数量、国内运费和服务费。买多件可先点 Add to Cart 加入购物车，单件可点 Buy Now 进入确认页。图中金额来自未填完的表单，不能用作报价。国际运费另付。','付款后从账户菜单进入 Orders，按订单号搜索，查看是否仍待付款或待发货。如要改规格，尽快在卖家发货前把订单号和正确选项发给代购客服。'],
 ['查看入库验货图，再决定是否发货','仓库验货','在官网账户菜单选择 Warehouse，用订单号或商品标题查找，并核对日期范围。卖家已发货并不代表仓库已入库，请等商品签收并完成验货后再查看照片。','放大核对尺码标签、颜色、走线、数量和破损。图中毛衣是本站另一件商品的历史 QC 示例，与前面的连帽衫分开演示。实际发货前请核对自己订单的照片，有疑问先申请复核。'],
 ['估算国际运费并比较线路','估算运费','进入官网 Freight estimate，选目的地，以克为单位输入打包重量。有数据时补充商品类别和长宽高，尺寸单位为厘米，再点 Query。图中美国、1,000 克仅为演示条件，并非连帽衫的实测重量。','对照运费、预计时效、计费方式和线路限制，并确认优惠券是否适用。合包前分别估算分开发货和合并发货的费用。实际计费以物流商复核后的重量和体积为准。'],
 ['提交包裹、跟踪物流与收货','发货与签收','在 Warehouse 勾选已验货且确认无误的商品，提交寄送。核对收件人、电话、地址和邮编，选择配送线路及所需包装服务。确认国际运费预付金额后再付款。','从账户菜单进入 Parcels，或点击侧栏 My package。国际物流查询使用包裹号，前面的采购订单号用于查询卖家发往国内仓库的订单。','选择 Shipped 查看已发货包裹，也可输入包裹号搜索。打开包裹详情查看承运商和物流轨迹。到货后先核对数量和外观，再确认收货。缺件或破损时保留包装和照片，从对应包裹申请售后。']
]}
const shotLabels=['Search','Hoodie · 7869178109','Gallery','Copy product link','Product specifications','CNY','Buy Now','Orders','Warehouse','QC','Query','Estimate','Warehouse','My package','Shipped']
function loloLink(x){
 return 'https://www.lolobuy.com/productDetail/0?url='+encodeURIComponent(wd(x))
}
function buyLink(g,x){
 const id=x.id,src=encodeURIComponent(wd(x))
 switch(g.id){
  case 'joyagoo':return 'https://joyagoo.com/product?id='+id+'&platform=WEIDIAN&productUrl=&productPwd='
  case 'orientdig':return 'https://orientdig.com/product?id='+id+'&platform=WEIDIAN&productUrl=&productPwd=&ref=100114240'
  case 'mulebuy':return 'https://mulebuy.com/product?id='+id+'&platform=WEIDIAN&ref=200232406'
  case 'oopbuy':return 'https://oopbuy.com/product/weidian/'+id+'?originKeywordUrl='+encodeURIComponent(src)+'&module_id=6&inviteCode=VH4XVEESR'
  case 'sugargoo':return 'https://www.sugargoo.com/products?productLink='+src+'&memberId=1771881989097259278'
  case 'eastmallbuy':return 'https://eastmallbuy.com/web/#/item/index?tp=micro&url='+src+'&inviter=lianglook520'
  case 'superbuy':return 'https://www.superbuy.com/en/page/buy/?from=search-input&url='+src+'&partnercode=ES7pVI'
  case 'ponybuy':return 'https://m.ponybuy.com/pages/products/details?id='+id+'&platform_id=3&tracking=e6cd1dcf21'
  default:return g.template.replace('{productId}',id)
 }
}
const tutorialLinks=['#search/hoodie','#product/7869178109',loloLink({id:'7869178109'}),'https://www.lolobuy.com/player/order','https://www.lolobuy.com/player/stored','https://www.lolobuy.com/estimate','https://www.lolobuy.com/player/parcel']
const officialGuide='https://www.lolobuy.com/doc?code=1242296499766165'
let phase=0,frame=0
for(const locale of Object.keys(localizedFooter)){
 const book=copybook[locale],words=walkLabels[locale]
 book.steps.forEach((pair,i)=>{
  if(pair[0]===copybook.en.steps[i][0])pair[0]=words[[0,1,3,5,7,8,11][i]]
  if(pair[1]===copybook.en.steps[i][1])pair[1]=i===1?guideInvites[locale][3][1]+' '+words[2]+'.':book.qa[9][1]
 })
}
function lesson(i){
 const b=copybook[lang],d=lessons[lang]?.[i]
 if(d)return d
 const content=[[b.qa[2][1]+' · 7869178109',b.steps[0][1]],[b.steps[1][1],b.steps[2][1]],[b.qa[8][1],b.qa[5][1]],[b.steps[3][1],b.qa[18][1]],[b.steps[4][1],b.qa[12][1]],[b.qa[14][1],b.qa[16][1]],[b.steps[5][1],b.qa[19][1],b.steps[6][1]]]
 return [b.steps[i][0],[t('Search'),t('Spreadsheet'),b.style,t('Buy on Pikobuy'),t('QC photos'),reasons[lang][5],b.steps[6][0]][i],...content[i]]
}
function pic(i,j){
 const [k,x,y]=guidePhotos[i][j],label=shotLabels[2*i+j],src=['find','result','detail','buy','qc'].includes(k)?'LoloBuy Spreadsheet Finds':'LoloBuy.com'
 return '<button class="real" onclick="enlarge(this)" aria-label="'+esc(lesson(i)[0])+' · '+label+'"><span class="frame shot-'+k+'" dir="ltr"><img loading="lazy" src="tutorial/'+k+'.jpg" alt="'+src+' · '+label+'"><i style="left:'+x+'%;top:'+y+'%"></i></span><span class="credit">'+src+' · '+label+' <span aria-hidden="true">⤢</span></span></button>'
}
function zoom(src){const d=$('dialog');d.innerHTML='<img alt="" src="'+esc(src)+'">';d.showModal()}
function enlarge(el){const d=$('dialog');d.innerHTML=el.innerHTML;const img=d.querySelector('img');img.loading='eager';d.showModal();const center=()=>{d.scrollLeft=d.querySelector('i').offsetLeft-d.clientWidth/2;d.scrollTop=d.querySelector('i').offsetTop-d.clientHeight/2};if(img.complete)center();else img.onload=center}
function pathLink(i){
 const b=copybook[lang],labels=[t('Search')+' · hoodie',name(a[0]),t('Buy on Pikobuy'),'LoloBuy · Orders','LoloBuy · Warehouse','LoloBuy · Freight estimate','LoloBuy · Parcels']
 return '<a class="try" href="'+tutorialLinks[i]+'" '+(i<2?'':out)+'>'+esc(labels[i])+'</a>'+(i===4?'<a class="try" href="#product/7528935415">'+t('QC photos')+'</a>':'')
}
function stepBlock(group,n){return '<section id="step'+(n+1)+'"><h2><b>'+(n+1)+'</b>'+esc(walkLabels[lang][n])+'</h2>'+group.map(([i,j],m)=>'<div class="howRow"><div><strong dir="ltr">'+(n+1)+'.'+(m+1)+' · '+shotLabels[i*2+j]+'</strong><p>'+esc(lesson(i)[2+j])+'</p></div>'+pic(i,j)+'</div>').join('')+'<div class="practice">'+pathLink([0,1,1,2,2,2,3,4,5,5,4,6][n])+'</div></section>'}
function walkthrough(){
 const b=copybook[lang]
 return '<div class="reading tutorial"><div class="banner"><b>LoloBuy Spreadsheet Finds</b><h1>'+b.guide+'</h1><div class="row"><a href="#catalog">'+t('Spreadsheet')+'</a><a href="#faq">'+b.faq+'</a><a href="'+officialGuide+'" target="_blank" rel="noopener">LoloBuy.com · '+b.guide+'</a></div></div><div class="jump">'+sequence.map((_,n)=>'<a href="#guide/'+(n+1)+'">'+(n+1)+' · '+esc(walkLabels[lang][n])+'</a>').join('')+'</div>'+sequence.map(stepBlock).join('')+'<div class="end row"><a href="#catalog">'+t('Browse products')+'</a><a href="#faq">'+b.faq+'</a></div></div>'
}
function helpPage(page,arg){
 const b=copybook[lang],faq=page=='faq',title=faq?b.faq:b.guide
 document.title=title+' | LoloBuy Spreadsheet Finds'
 if(!faq){
 if(topics.includes(arg))return guideStory(topics.indexOf(arg))
 if(/^([1-9]|1[0-2])$/.test(arg))return walkthrough()
 return renderFieldGuide()
 }
 return '<div class="reading"><div class="banner"><b>LoloBuy Spreadsheet Finds</b><h1>'+title+'</h1><div class="row"><a href="#catalog">'+t('Spreadsheet')+'</a><a href="#'+(faq?'guide':'faq')+'">'+(faq?b.guide:b.faq)+'</a></div></div>'+
 (b.qa.map(([q,v],i)=>'<details class="qa" '+(!i?'open':'')+'><summary>'+esc(q)+icon('down')+'</summary><p>'+esc(v)+'</p></details>').join(''))+'<div class="row end"><a href="#catalog">'+t('Browse products')+'</a><a href="#'+(faq?'guide':'faq')+'">'+(faq?b.guide:b.faq)+'</a></div></div>'
}
let current='',selected=0,chosen='',gallery=[],styles=[]
const agentTerms=Object.fromEntries(`en|Passed both sample checks|Other platforms · last check|Varies by item|Security check|Sign in|Shipping limit|No item data|Connection error|Price missing
zh-Hans|两件样品均通过|其他平台 · 上次实测|因商品而异|安全验证|需登录|物流受限|商品未加载|连接失败|价格异常
es|Dos pruebas correctas|Otras plataformas|Según producto|Verificación|Inicia sesión|Envío limitado|Sin datos|Error de red|Sin precio
fr|Deux tests réussis|Autres plateformes|Selon l’article|Vérification|Connexion|Envoi limité|Sans données|Erreur réseau|Prix absent
de|Beide Tests bestanden|Weitere Anbieter|Je nach Artikel|Prüfung|Anmelden|Versandlimit|Keine Daten|Netzfehler|Preis fehlt
it|Due test superati|Altre piattaforme|Dipende dal prodotto|Verifica|Accedi|Spedizione limitata|Nessun dato|Errore di rete|Prezzo assente
pt|Dois testes aprovados|Outras plataformas|Depende do item|Verificação|Entrar|Frete restrito|Sem dados|Erro de rede|Sem preço
ru|Две успешные проверки|Другие платформы|Зависит от товара|Проверка|Вход|Ограничение доставки|Нет данных|Ошибка сети|Нет цены
ja|2商品で確認済み|その他のサイト|商品による|認証が必要|ログイン|配送制限|データなし|接続エラー|価格不明
ko|상품 2개 확인 완료|다른 플랫폼|상품별 상이|보안 확인|로그인|배송 제한|데이터 없음|연결 오류|가격 미표시
ar|نجح اختبار منتجين|منصات أخرى|حسب المنتج|تحقق أمني|تسجيل الدخول|قيود الشحن|لا بيانات|خطأ اتصال|السعر غير متاح
tr|İki test de başarılı|Diğer platformlar|Ürüne bağlı|Doğrulama|Giriş yap|Kargo sınırı|Veri yok|Bağlantı hatası|Fiyat yok
pl|Dwa udane testy|Inne platformy|Zależy od produktu|Weryfikacja|Zaloguj się|Limit wysyłki|Brak danych|Błąd sieci|Brak ceny
nl|Beide tests geslaagd|Andere platforms|Per artikel|Controle|Inloggen|Verzendlimiet|Geen gegevens|Netwerkfout|Geen prijs
sv|Två godkända tester|Andra plattformar|Varierar|Kontroll|Logga in|Fraktgräns|Data saknas|Nätverksfel|Pris saknas
da|To beståede test|Andre platforme|Varierer|Kontrol|Log ind|Fragtgrænse|Ingen data|Netværksfejl|Ingen pris
fi|Kaksi testiä läpäisty|Muut alustat|Vaihtelee|Tarkistus|Kirjaudu|Toimitusraja|Ei tietoja|Verkkovirhe|Ei hintaa
no|To tester bestått|Andre plattformer|Varierer|Kontroll|Logg inn|Fraktgrense|Ingen data|Nettverksfeil|Ingen pris
hu|Két sikeres teszt|Más platformok|Termékfüggő|Ellenőrzés|Belépés|Szállítási korlát|Nincs adat|Hálózati hiba|Nincs ár
ro|Două teste reușite|Alte platforme|Depinde de produs|Verificare|Conectare|Livrare limitată|Fără date|Eroare de rețea|Fără preț
cs|Oba testy úspěšné|Další platformy|Podle zboží|Ověření|Přihlášení|Omezení dopravy|Bez údajů|Chyba sítě|Bez ceny
uk|Дві успішні перевірки|Інші платформи|Залежить від товару|Перевірка|Вхід|Обмеження доставки|Немає даних|Помилка мережі|Немає ціни`.split('\n').map(line=>{const [key,...v]=line.split('|');return [key,v]}))
const lastCheck={joyagoo:2,hipobuy:3,mulebuy:3,ponybuy:3,sugargoo:4,eastmallbuy:4,orientdig:5,oopbuy:6,hoobuy:7,superbuy:8}
function platformMenu(x){
 const terms=agentTerms[lang]
 const group=(idx,ids)=>'<div class="subgroup checkGroup">'+terms[idx]+'</div>'+ids.map(id=>{
 const g=agents.find(v=>v.id===id)
 return '<a rel="sponsored noreferrer" data-agent="'+g.id+'" href="'+esc(buyLink(g,x))+'"><img src="'+g.logo+'" alt=""><span>'+esc(g.name)+(idx?'<small>'+terms[lastCheck[id]]+'</small>':'')+'</span></a>'
 }).join('')
 return group(0,['lovegobuy','kakobuy','loongbuy','usfans','ootdbuy','pikobuy'])+group(1,Object.keys(lastCheck))
}
// Price and variant labels verified against the Weidian listing on 2026-12-16.
const earSku={id:'7872229666',colors:['Midnight USB-C','Starlight USB-C','Blue USB-C','Orange USB-C','Purple USB-C'],versions:['Zhongke Version','BES2600 versions','King Kong V8 Version'],prices:[1060,1180,1380]}
const orderFields=Object.fromEntries(`en|Color|Version|Order details|Product name|Specifications|Reference price|Copy|If LoloBuy opens a blank form, paste these fields there. Verify the price and domestic shipping with the seller. ¥1.00 is a placeholder.
zh-Hans|颜色|版本|填单资料|商品名称|商品规格|参考单价|复制|若 LoloBuy 跳到手动填单页，可逐项复制以下资料。¥1.00 是默认值，请向卖家核对价格和国内运费。
es|Color|Versión|Datos del pedido|Nombre|Especificaciones|Precio orientativo|Copiar|Si aparece el formulario, copia estos datos. Comprueba el precio y el envío nacional. ¥1.00 es un valor inicial.
fr|Couleur|Version|Détails de commande|Article|Options|Prix indicatif|Copier|Si le formulaire apparaît, copiez ces champs. Vérifiez le prix et les frais locaux. ¥1.00 est la valeur par défaut.
de|Farbe|Version|Bestelldaten|Artikelname|Variante|Richtpreis|Kopieren|Bei manueller Bestellung diese Felder kopieren. Preis und Inlandsversand prüfen. ¥1.00 ist ein Platzhalter.
it|Colore|Versione|Dati ordine|Nome|Specifiche|Prezzo indicativo|Copia|Copia i dati nel modulo manuale. Verifica prezzo e spedizione locale. ¥1.00 è un valore predefinito.
pt|Cor|Versão|Dados do pedido|Nome|Especificações|Preço indicativo|Copiar|Copie os dados no formulário manual. Confirme preço e frete local. ¥1.00 é o valor padrão.
ru|Цвет|Версия|Данные заказа|Название|Вариант|Ориентировочная цена|Копировать|Скопируйте данные в форму. Уточните цену и доставку по Китаю. ¥1.00 — значение по умолчанию.
ja|色|バージョン|注文情報|商品名|仕様|参考価格|コピー|手動注文の場合は各項目をコピーしてください。¥1.00 は初期値です。価格と中国国内送料をご確認ください。
ko|색상|버전|주문 정보|상품명|사양|참고 가격|복사|수동 주문서에 각 항목을 복사하세요. ¥1.00은 기본값입니다. 가격과 중국 내 배송비를 확인하세요.
ar|اللون|الإصدار|بيانات الطلب|اسم المنتج|المواصفات|سعر مرجعي|نسخ|انسخ الحقول إلى النموذج اليدوي وتأكد من السعر والشحن المحلي. ¥1.00 قيمة افتراضية.
tr|Renk|Sürüm|Sipariş bilgileri|Ürün adı|Özellikler|Tahmini fiyat|Kopyala|Bilgileri forma kopyalayın. Fiyatı ve yerel kargoyu doğrulayın. ¥1.00 varsayılan değerdir.
pl|Kolor|Wersja|Dane zamówienia|Nazwa|Wariant|Cena orientacyjna|Kopiuj|Skopiuj pola do formularza. Sprawdź cenę i wysyłkę krajową. ¥1.00 to wartość domyślna.
nl|Kleur|Versie|Bestelgegevens|Naam|Specificaties|Richtprijs|Kopiëren|Kopieer de velden naar het formulier. Controleer prijs en binnenlandse verzending. ¥1.00 is de standaardwaarde.
sv|Färg|Version|Orderuppgifter|Namn|Variant|Riktpris|Kopiera|Kopiera fälten till formuläret. Kontrollera pris och inrikes frakt. ¥1.00 är ett standardvärde.
da|Farve|Version|Ordredata|Navn|Variant|Vejledende pris|Kopiér|Kopiér felterne til formularen. Tjek pris og lokal fragt. ¥1.00 er en standardværdi.
fi|Väri|Versio|Tilaustiedot|Tuote|Vaihtoehdot|Viitehinta|Kopioi|Kopioi tiedot lomakkeeseen. Tarkista hinta ja paikallinen toimitus. ¥1.00 on oletusarvo.
no|Farge|Versjon|Ordredetaljer|Navn|Variant|Veiledende pris|Kopier|Kopier feltene til skjemaet. Sjekk pris og lokal frakt. ¥1.00 er en standardverdi.
hu|Szín|Verzió|Rendelési adatok|Terméknév|Változat|Irányár|Másolás|Másold át az adatokat. Ellenőrizd az árat és a belföldi fuvardíjat. ¥1.00 az alapérték.
ro|Culoare|Versiune|Date comandă|Nume|Specificații|Preț orientativ|Copiază|Copiază datele în formular. Verifică prețul și transportul intern. ¥1.00 este valoarea implicită.
cs|Barva|Verze|Údaje objednávky|Název|Varianta|Orientační cena|Kopírovat|Zkopírujte údaje do formuláře. Ověřte cenu a místní dopravu. ¥1.00 je výchozí hodnota.
uk|Колір|Версія|Дані замовлення|Назва|Варіант|Орієнтовна ціна|Копіювати|Скопіюйте дані у форму. Перевірте ціну й місцеву доставку. ¥1.00 — початкове значення.`.split('\n').map(row=>{const [l,...labels]=row.split('|');return [l,labels]}))
const orderDrafts=new Map()
function draftOf(x){
 if(!orderDrafts.has(x.key))orderDrafts.set(x.key,{color:-1,version:-1,spec:''})
 return orderDrafts.get(x.key)
}
function skuPicker(x){
 if(x.id!==earSku.id)return ''
 const d=draftOf(x),w=orderFields[lang]
 return '<div class="skuSelect">'+[earSku.colors,earSku.versions].map((group,j)=>'<label>'+w[j]+'<select onchange="updateOrder(this)" data-choice="'+(j?'version':'color')+'"><option value="-1">—</option>'+group.map((label,i)=>'<option value="'+i+'" '+(d[j?'version':'color']===i?'selected':'')+'>'+label+(j?' · ¥'+earSku.prices[i]:'')+'</option>').join('')+'</select></label>').join('')+'</div>'
}
function orderData(x){
 const d=draftOf(x),headphones=x.id===earSku.id
 const price=headphones?earSku.prices[d.version]:x.price
 const spec=headphones?(d.color>=0&&d.version>=0?earSku.colors[d.color]+'; '+earSku.versions[d.version]:''):d.spec
 return [headphones?'Top version':x.title,spec,price?Number(price).toFixed(2):'']
}
function orderPanel(x){
 const w=orderFields[lang],ear=x.id===earSku.id
 return '<details class="orderPanel" '+(ear?'open':'')+'><summary>'+w[2]+' · LoloBuy '+icon('down')+'</summary><p>'+w[7]+'</p>'+orderData(x).map((v,i)=>'<div class="copyLine"><label>'+w[i+3]+(i===2?' (CNY)':'')+'<input dir="auto" maxlength="128" data-field="'+i+'" value="'+esc(v)+'" '+(i===1&&!ear?'oninput="updateOrder(this)"':'readonly')+' placeholder="'+esc(i===1&&ear?w[0]+' + '+w[1]:w[i+3])+'"></label><button type="button" onclick="copyOrder(this)" '+(!v?'disabled':'')+'>'+w[6]+'</button></div>').join('')+'</details>'
}
function updateOrder(el){
 const x=a.find(i=>i.key===routeHash().split('/')[1])
 if(!x)return
 const d=draftOf(x)
 if(el.dataset.choice)d[el.dataset.choice]=Number(el.value)
 else d.spec=el.value
 const values=orderData(x)
 document.querySelectorAll('.copyLine input').forEach((field,i)=>{
  if(el!==field)field.value=values[i]
  field.closest('.copyLine').querySelector('button').disabled=!values[i].trim()
 })

}
async function copyOrder(btn){
 const field=btn.parentElement.querySelector('input')
 if(!field.value.trim())return
 try{await navigator.clipboard.writeText(field.value);btn.textContent='✓';setTimeout(()=>btn.textContent=orderFields[lang][6],1500)}
 catch{field.focus();field.select();prompt(orderFields[lang][6],field.value)}
}

function purchaseButton(x){
 const label=({ja:'LoloBuyで購入',ko:'LoloBuy에서 구매',ar:'شراء عبر LoloBuy'})[lang]||t('Buy on Pikobuy')
 return '<a class="buy" target="_blank" rel="sponsored noreferrer noopener" onclick="document.querySelector(&quot;.orderPanel&quot;).open=true" href="'+esc(loloLink(x))+'">'+esc(label)+' ↗</a>'
}
function detail(x){
 if(current!==x.id){current=x.id;selected=0;chosen=''}
 const b=copybook[lang],cat=t(cats[keys.indexOf(x.category)])
 document.title=D[lang].titles[x.idx]+' | LoloBuy Spreadsheet Finds'
 styles=[...new Set([x.pic,...x.gallery.slice(x.photos.length?0:1).map(sourceImage)])]
 gallery=[...new Set([...styles,...x.photos])];selected=Math.min(selected,gallery.length-1)
 const sizes=x.category=='shoes'?'36 37 38 39 40 41 42 43 44 45':/^(hoodies-sweaters|jackets|t-shirts|pants-shorts|jersey|ShortSets)$/.test(x.category)?'S M L XL 2XL':''
 const thumbs=(arr,c)=>arr.map((p,i)=>'<button class="'+(p===gallery[selected]?'picked':'')+'" data-img="'+i+'" onclick="pick('+i+')"><img src="'+p+'" alt="'+name(x)+' '+(i+1)+'" onerror="missing(this)"></button>').join('')
 const arrow=n=>'<button class="arrow" aria-label="'+(n<0?'‹':'›')+'" onclick="advance('+n+')">'+icon('down')+'</button>'
 const platforms=platformMenu(x)
 const photos=x.photos.length?x.photos:styles
 return '<div class="crumb"><a href="#catalog">'+t('Spreadsheet')+'</a> / <a href="#catalog/'+x.category+'">'+cat+'</a></div><div class="product"><div class="left"><section><h2>'+name(x)+'</h2><button class="large" onclick="zoom(this.firstChild.src)"><img src="'+gallery[selected]+'" alt="'+name(x)+'" onerror="this.onerror=null;this.src=gallery[0]"></button></section><div class="rail">'+arrow(-1)+'<div class="strip">'+thumbs(gallery)+'</div>'+arrow(1)+'</div><div id="counter">'+(selected+1)+' / '+gallery.length+'</div></div><aside><div class="row"><a class="badge" href="#catalog/'+x.category+'">'+cat+'</a>'+fav(x)+'</div><p>Weidian · '+x.id+'</p><strong class="amount">'+money(x)+'</strong>'+skuPicker(x)+purchaseButton(x)+'<div class="actions">'+menu(t('Other shopping agents'),platforms,t('Other shopping agents'))+'<button onclick="copyItem(this)">'+esc(b.copy)+'</button></div>'+orderPanel(x)+'<h3>'+b.style+'</h3><div class="swatches">'+thumbs(styles)+'</div>'+(sizes?'<h3>'+b.size+'</h3><div class="sizes">'+sizes.split(' ').map(z=>'<button class="'+(chosen==z?'picked':'')+'" onclick="chooseSize(this)">'+z+'</button>').join('')+'</div>':'')+'<p class="note">'+b.note+'</p><div class="sources"><a '+out+' href="https://findspreadsheet.com'+x.path+'">'+t('View on FindSpreadsheet')+'</a><a '+out+' href="'+wd(x)+'">'+t('View Weidian listing')+'</a></div></aside></div><div class="images"><h2>'+t(x.photos.length?'QC photos':'Seller photos')+'</h2><div>'+photos.map(p=>'<button onclick="zoom(this.firstChild.src)"><img loading="lazy" src="'+p+'" alt="'+name(x)+'" onerror="this.parentNode.remove()"></button>').join('')+'</div></div>'
}
function missing(img){img.parentNode.hidden=true;updateCount()}
function available(){return [...document.querySelectorAll('.strip button:not([hidden])')].map(e=>+e.dataset.img)}
function updateCount(){let ns=available();if(!$('#counter'))return;if(!ns.includes(selected)&&ns.length){pick(ns[0]);return}$('#counter').textContent=(ns.indexOf(selected)+1)+' / '+ns.length;document.querySelectorAll('.arrow').forEach(e=>e.disabled=ns.length<2)}
function pick(i){selected=i;$('.large img').src=gallery[i];document.querySelectorAll('[data-img]').forEach(e=>{e.classList.toggle('picked',+e.dataset.img===i);if(+e.dataset.img===i){const p=e.parentNode;p.scrollLeft=e.offsetLeft-p.clientWidth/2+e.offsetWidth/2;p.scrollTop=e.offsetTop}});updateCount()}
function advance(dir){let ns=available();if(ns.length)pick(ns[(ns.indexOf(selected)+dir+ns.length)%ns.length])}
function chooseSize(el){const old=chosen;chosen=el.textContent;const field=$('.copyLine input[data-field="1"]');if(field&&!field.readOnly&&(!field.value||field.value===old)){field.value=chosen;updateOrder(field)}document.querySelectorAll('.sizes button').forEach(e=>e.classList.toggle('picked',e===el))}
async function copyItem(el){const link=wd({id:current});try{await navigator.clipboard.writeText(link);el.textContent='✓ '+copybook[lang].copied;setTimeout(()=>el.textContent=copybook[lang].copy,2000)}catch{prompt(copybook[lang].copy,link)}}
Object.assign(paths,{bag:'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',camera:'M3 6h4l2-3h6l2 3h4v14H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',parcel:'M2 7l10-5 10 5v10l-10 5-10-5ZM2 7l10 5 10-5M12 12v10M7 4.5l10 5v4'})
function whyBuy(){
 const v=reasons[lang]||reasons.en
 return '<section class="why"><h2>'+esc(v[0])+'</h2><div>'+['#catalog','#qc','https://www.lolobuy.com/estimate'].map((link,i)=>'<a href="'+link+'" '+(i===2?'target="_blank" rel="noopener noreferrer"':'')+'><span class="whyNumber">'+(i+1)+'</span>'+icon(['bag','camera','parcel'][i])+'<div><h3>'+esc(v[i*2+1])+'</h3><p>'+esc(v[i*2+2])+'</p></div></a>').join('')+'</div></section>'
}
const faqNav={es:'Preguntas frecuentes',fr:'Questions fréquentes',de:'Häufige Fragen',it:'Domande frequenti',pt:'Perguntas frequentes',ru:'Частые вопросы',ja:'よくある質問',ko:'자주 묻는 질문',ar:'الأسئلة الشائعة',tr:'Sık sorulanlar',pl:'Częste pytania',nl:'Veelgestelde vragen',sv:'Vanliga frågor',da:'Ofte stillede spørgsmål',fi:'Usein kysyttyä',no:'Vanlige spørsmål',hu:'Gyakori kérdések',ro:'Întrebări frecvente',cs:'Časté dotazy',uk:'Часті запитання'}
for(const [id,label] of Object.entries(faqNav))copybook[id].faq=label
D.it.Home='Inizio'
D.nl.Home='Startpagina'
function homePage(){
 const links=[1,2,4,7].map(i=>'<a href="#catalog/'+keys[i]+'">'+esc(t(cats[i]))+'</a>').join('')
 const count=a.length.toLocaleString(lang)
 const {start,end,total}=heroCopy[lang]
 const label=esc(total.replace('#',count))
 document.title='LoloBuy '+start+end
 return '<section class="hero"><div class="intro"><a class="inventory" href="#catalog">'+label+'</a><h1>LoloBuy <span>'+esc(start)+'<em>'+esc(end)+'</em></span></h1>'+search('')+'<div class="quick">'+links+'</div></div></section>'+whyBuy()+'<section id="walk">'+guideInvite()+'</section>'+tileGrid()+homeFAQ()
}
function render(){
let [page,arg='',imageIndex='']=routeHash().slice(1).split('/'),home=!page||page=='home',x=a.find(i=>i.key===arg)
document.documentElement.lang=lang;document.documentElement.dir=lang=='ar'?'rtl':'ltr'
$('header').innerHTML='<a href="#home"><img class="logo" alt="LoloBuy" src="brand/lolobuy.svg"></a><nav>'+['home','guide','catalog','qc','faq'].map(p=>'<a class="'+((home&&p==='home')||p==page||(p==='catalog'&&['search','visual','product'].includes(page))?'active':'')+'" href="#'+p+'">'+(['guide','faq'].includes(p)?copybook[lang][p]:t({home:'Home',catalog:'Spreadsheet',qc:'QC photos'}[p]))+'</a>').join('')+'</nav><div class="controls">'+menu(icon('globe')+lang.slice(0,2).toUpperCase(),languages.map(([id,l])=>choice('l',id,l,id==lang)).join(''),t('Website language'))+menu(cur,currencies.map(id=>choice('c',id,id,id==cur)).join(''),t('Currency'))+'<a aria-label="'+t('Saved products')+'" href="#saved" class="heart '+(saved.length?'active':'')+'">'+icon('heart')+'</a><a class="join" target="_blank" rel="noopener" href="https://www.lolobuy.com/index">'+esc(heroCopy[lang].join)+'</a></div>'
$('#shopEnd').className=home?'homeEnd':'';$('#shopEnd').innerHTML=shopBanner(page==='product'?x:null)
$('footer').textContent=localizedFooter[lang]?'LoloBuy Spreadsheet Finds · '+localizedFooter[lang]:lang=='zh-Hans'?'LoloBuy Spreadsheet Finds · 独立购物指南 · 目录价取自主站商品详情页快照，实际规格价格以卖家和平台结算为准。':'LoloBuy Spreadsheet Finds · Independent shopping guide · Catalog prices from FindSpreadsheet product pages. Confirm the selected option and final price on LoloBuy.'
document.title='LoloBuy Spreadsheet Finds'
if(page=='guide'||page=='faq'){$('main').innerHTML=helpPage(page,arg);return}
if(page=='product'&&x){if(current!==x.id&&/^\d+$/.test(imageIndex)){current=x.id;chosen='';selected=Math.min(+imageIndex,x.gallery.length+x.photos.length-1)}$('main').innerHTML=detail(x);updateCount();return}
if(page==='visual'&&!ranked.length){$('main').innerHTML='<div class="sub">'+search('')+'</div>'+visualHeading();return}
if(home){$('main').innerHTML=homePage();return}
let q='';if(page=='search')try{q=decodeURIComponent(arg)}catch{}
if(page==='search')document.title=q+' | LoloBuy Spreadsheet Finds'
let cat=page=='catalog'?Math.max(0,keys.indexOf(arg)):0
let list=page=='visual'?ranked.map(r=>a[r.idx]):a.filter(i=>page=='qc'?i.photos.length:page=='saved'?saved.includes(i.key):page=='search'?includesQuery(i,q):!cat||keys[cat]==i.category)
if(sort)list.sort((b,c)=>sort==1?c.views-b.views:sort==2?b.price-c.price:c.price-b.price)
let title=page==='visual'?photoLabels[lang][3]:page=='qc'?'QC photos':page=='saved'?'Saved products':page=='search'?'Search':cat?cats[cat]:'Spreadsheet'
$('main').innerHTML='<div class="sub">'+search(q)+'</div>'+(page==='visual'?visualHeading():'')+((page=='catalog')?'<div class="chips">'+cats.map((c,i)=>'<a href="#catalog/'+keys[i]+'" class="'+(i==cat?'on':'')+'">'+(!i?icon('grid'):'')+t(c)+'</a>').join('')+'</div>':'')+'<div class="bar"><h2>'+(page==='search'?'“'+esc(q)+'”':t(title))+(' · '+list.length)+'</h2>'+('<select aria-label="'+t('Sort by')+'" onchange="sort=this.selectedIndex;render()">'+[page==='visual'?photoLabels[lang][3]:'Sort by','Most viewed','Price low to high','Price high to low'].map((k,i)=>'<option '+(i===sort?'selected':'')+'>'+t(k)+'</option>').join('')+'</select>')+'</div><div class="grid">'+list.slice(0,limit).map(i=>searchCard(i,page,q)).join('')+'</div>'+(!list.length?'<p>'+t('No matches. Try a different name, link or category.')+'</p>':'')+(!list.length?'<a class="more" href="#catalog">'+t('View all products')+'</a>':list.length>limit?'<button class="more" onclick="limit+=30;render()">'+t('Show more products')+'</button>':'')

if(cat) $(".chips").scrollLeft=$(".chips .on").offsetLeft-40
}
document.addEventListener('click',e=>document.querySelectorAll('header details[open],.actions details[open]').forEach(d=>{if(!d.contains(e.target)&&e.target.isConnected)d.open=false}))
function focusRoute(){
 const part=routeHash().match(/^#guide\/(spreadsheet|agent|checklist)$/)
 if(part){$('#field-'+part[1])?.scrollIntoView();return}
 const step=routeHash().match(/^#guide\/(\d+)$/)
 if(step&&$('#step'+step[1]))$('#step'+step[1]).scrollIntoView()
 else scrollTo(0,0)
}
window.onpopstate=navigatePage
refreshPage()
if(routeHash().startsWith('#guide/'))requestAnimationFrame(focusRoute)
document.addEventListener('toggle',e=>{
 const d=e.target
 if(!d.matches('.actions details')||!d.open)return
 const r=d.getBoundingClientRect()
 const m=d.querySelector('.menu')
 m.scrollTop=0
 m.style.top=innerHeight-r.bottom<m.offsetHeight+20 && r.top>m.offsetHeight+20?'auto':'calc(100% + 9px)'
 m.style.bottom=m.style.top==='auto'?'calc(100% + 9px)':'auto'
},true)