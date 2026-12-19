// The shared Findspreadsheet labels use the same English keys as content.json.
const shopWords={
 'zh-CN':'为什么选择 BBDBuy？|女装|内衣|香水|首页|末页|商品筛选|购买与付款|验货与退换|物流与签收',
 es:'¿Por qué elegir BBDBuy?|Mujer|Ropa interior|Perfume|Primera|Última',
 fr:'Pourquoi choisir BBDBuy ?|Femme|Sous-vêtements|Parfum|Première|Dernière',
 de:'Warum BBDBuy wählen?|Damen|Unterwäsche|Parfüm|Erste|Letzte',
 it:'Perché scegliere BBDBuy?|Donna|Intimo|Profumo|Prima|Ultima',
 pt:'Por que escolher a BBDBuy?|Feminino|Roupa íntima|Perfume|Primeira|Última',
 ja:'BBDBuy が選ばれる理由|レディース|下着|香水|最初|最後',
 ko:'BBDBuy를 선택하는 이유|여성|속옷|향수|처음|마지막',
 nl:'Waarom BBDBuy kiezen?|Dames|Ondergoed|Parfum|Eerste|Laatste',
 pl:'Dlaczego warto wybrać BBDBuy?|Damskie|Bielizna|Perfumy|Pierwsza|Ostatnia',
 tr:'Neden BBDBuy?|Kadın|İç giyim|Parfüm|İlk|Son',
 id:'Mengapa memilih BBDBuy?|Wanita|Pakaian dalam|Parfum|Pertama|Terakhir',
 ms:'Mengapa pilih BBDBuy?|Wanita|Pakaian dalam|Minyak wangi|Pertama|Terakhir',
 th:'ทำไมต้องเลือก BBDBuy|ผู้หญิง|ชุดชั้นใน|น้ำหอม|หน้าแรก|หน้าสุดท้าย',
 hi:'BBDBuy क्यों चुनें?|महिलाएँ|अंतर्वस्त्र|इत्र|पहला|अंतिम',
 sv:'Varför välja BBDBuy?|Dam|Underkläder|Parfym|Första|Sista',
 da:'Hvorfor vælge BBDBuy?|Dame|Undertøj|Parfume|Første|Sidste',
 no:'Hvorfor velge BBDBuy?|Dame|Undertøy|Parfyme|Første|Siste',
 cs:'Proč zvolit BBDBuy?|Ženy|Spodní prádlo|Parfém|První|Poslední',
 hu:'Miért a BBDBuy?|Női|Fehérnemű|Parfüm|Első|Utolsó',
 ro:'De ce să alegi BBDBuy?|Femei|Lenjerie|Parfum|Prima|Ultima'
}
if(lang!=='en'){
 const d=dict[lang],words=shopWords[lang].split('|')
 ;['Why choose BBDBuy?','Women','Underwear','Perfume','First','Last'].forEach((k,i)=>d[k]=words[i])
 const slides={es:'Chanclas',fr:'Claquettes',de:'Badesandalen',it:'Ciabatte',pt:'Chinelos',ja:'サンダル',ko:'슬리퍼',nl:'Slippers',pl:'Klapki',tr:'Terlik',id:'Sandal',ms:'Selipar',th:'รองเท้าแตะ',hi:'चप्पल',sv:'Badtofflor',da:'Badesandaler',no:'Badesandaler',cs:'Pantofle',hu:'Papucs',ro:'Papuci','zh-CN':'拖鞋'}
 d.Slides=slides[lang]
 if(lang==='zh-CN')Object.assign(d,{Cargo:'工装',Printed:'印花',Graphic:'图案',Jersey:'球衣',Jerseys:'球衣','Short sets':'短裤套装','Other items':'其他商品',Product:'商品',Cap:'帽子',Crewneck:'圆领','Cable knit':'绞花针织','Zip-up':'拉链款',Earbuds:'耳机',Slides:'拖鞋'})
 const pair=(a,b)=>translate(a)+' · '+translate(b)
 const aliases={'Menu':'Toggle navigation','Sort by':'Sort by','Try this step':'Open the example','BBDBuy help center':'Official help','Shopping on this site':'Finding the right item','Orders and payments':'Ordering and costs','Inspection and returns':'Returns and exchanges','Shipping and delivery':'International shipping','Zip hoodie':'Hoodie','Print jeans':'Jeans','Bags':'Bag','Sweaters':'Sweater','Select the variant again':'Choose your options','Find an item':'Find your item','Open BBDBuy':'Open on BBDBuy','Pay for the item':'Pay for the items','Search by item ID':'Product ID','Only have a photo?':'Search by photo','Check the exact listing':'Product details','Open Buy on BBDBuy':'Buy on BBDBuy','Sign in before checkout':'Create an account or sign in','Review the first payment':'Pay for the items','Inspect your own QC photos':'Check your warehouse photos','Choose a delivery route':'Arrange delivery','Pay the shipping deposit':'Pay for shipping and track delivery','Track and check delivery':'Tracking and delivery issues','Choose the right agent':'More purchase links','Check the listing':'Product details','Choose options':'Choose your options','Inspect the order':'Review warehouse photos','Ship and track':'Tracking and delivery issues','Direct links':'Product link','Agent support':'Official help','Order updates':'Ordering and costs','Combined parcels':'Submit your parcel','Shipping options':'International shipping','Parcel tracking':'Tracking and delivery issues'}
 for(const [key,original] of Object.entries(aliases))if(!d[key]&&d[original])d[key]=d[original]
 d['Over $60']=translate('Over')+' $60'
 if(lang!=='zh-CN')d['BBDBuy help center']='BBDBuy · '+translate('Official help')
 if(lang!=='zh-CN')d['Screenshots show example orders. Tap an image to enlarge it.']=translate('View the full image')
 const briefs=[['Sneakers','Slides'],['Warehouse photos','Size'],['Knit','Zip-up'],['Graphic','T-shirt'],['Jackets','Hooded jacket'],['Jeans','Shorts'],['T-shirt','Dress'],['Hats','Cap'],['Underwear','Socks'],['Jersey','Sport'],['Bag','Belt'],['Headphones','Earbuds'],['Watch','Accessories'],['Perfume','Size'],['Glasses','Accessories'],['Jewelry','Accessories']]
 function fillBriefs(){document.querySelectorAll('[data-brief]').forEach((el,i)=>{if(lang!=='zh-CN')el.textContent=pair(...briefs[i])})}
 fillBriefs()
}
function localizePage(){
 if(lang==='en')return
 const key=document.title.split(' | ')[0]
 document.title=(page==='category'?deptTitle(document.body.dataset.dept):page==='home'?'BBDBuy '+translate('Spreadsheet'):translate(key))+' | BBDBuy'
 const labels=window.guideLabels
 if(!labels||lang==='zh-CN')return
 const write=(el,i)=>{if(el&&labels[i])el.textContent=translate(labels[i])}
 const section=(selector,keys)=>document.querySelectorAll(selector).forEach((el,i)=>write(el,keys[i]))
 section('#why li>div>div>span',[51,377,390,404,424,422,433])
 section('#buying li>div>a>span',[32,329,331,333,335,337,341])
 const phases=[44,373,329,34,313,331,333,335,337,339,341,433]
 document.querySelectorAll('.phase').forEach(el=>write(el.querySelector('p'),phases[Number(el.id.slice(5))-1]))
 section('.questions .topic h2',[367,378,409,420])
}
// Use the localized buying guide for a second, related tip on each FAQ.
function translateTips(){
 if(lang==='en'||lang==='zh-CN'||!window.guideLabels)return
 const tips={41:331,43:51,45:335,47:54,83:371,85:373,372:51,81:331,376:390,379:329,381:333,383:422,387:384,389:435,394:393,396:390,399:54,403:417,412:411,414:419,416:411,87:426,421:428,423:406,425:422,427:426,429:422,432:435,434:433,436:439}
 for(const [id,i] of Object.entries(tips)){
  const el=document.querySelector('#q'+id+' p+p')
  if(el)el.textContent=translate(window.guideLabels[i])
 }
}

// Use the existing localized help paragraphs for the full conditions.
const perkTitles={
 'zh-CN':['普通平台免代购费','免费 3 张质检照'],
 es:['Compra estándar sin comisión','3 fotos de control gratis'],
 fr:['Achat standard sans frais de service','3 photos de contrôle offertes'],
 de:['Keine Standard-Einkaufsgebühr','3 kostenlose Prüffotos'],
 it:['Acquisto standard senza commissioni','3 foto di controllo gratuite'],
 pt:['Compra padrão sem comissão','3 fotos de inspeção grátis'],
 ja:['通常の購入代行手数料無料','検品写真3枚無料'],
 ko:['일반 구매대행 수수료 무료','검수 사진 3장 무료'],
 nl:['Geen standaard aankoopkosten','3 gratis controlefoto’s'],
 pl:['Bez prowizji za standardowy zakup','3 bezpłatne zdjęcia kontroli'],
 tr:['Standart alımda komisyon yok','3 ücretsiz kontrol fotoğrafı'],
 id:['Bebas biaya jasa beli standar','3 foto QC gratis'],
 ms:['Tiada caj belian standard','3 foto QC percuma'],
 th:['ไม่มีค่าบริการสั่งซื้อทั่วไป','รูปตรวจสินค้า 3 รูปฟรี'],
 hi:['सामान्य खरीद पर कोई सेवा शुल्क नहीं','3 मुफ़्त जाँच फ़ोटो'],
 sv:['Ingen avgift för standardinköp','3 gratis kontrollbilder'],
 da:['Intet gebyr for standardkøb','3 gratis kontrolfotos'],
 no:['Ingen gebyr for standardkjøp','3 gratis kontrollbilder'],
 cs:['Standardní nákup bez provize','3 kontrolní fotky zdarma'],
 hu:['Normál vásárlás jutalék nélkül','3 ingyenes ellenőrző fotó'],
 ro:['Fără comision pentru achiziții standard','3 fotografii QC gratuite']
}
if(lang!=='en'){
 dict[lang]['No standard buying fee']=perkTitles[lang][0]
 dict[lang]['3 free QC photos']=perkTitles[lang][1]
}

if(lang!=='en'&&document.querySelectorAll('#photoTitle').length){
 const photoInstructions={
 'zh-CN':['如何用图片搜索并购买商品','点击上方上传框选择清晰照片，电脑端也可直接拖入。系统会自动搜索，点击相似商品的图片即可打开详情页。','用示例图试搜'],
 es:['Cómo comprar con la búsqueda por imagen','Elige una foto clara. La búsqueda es automática. Toca un artículo similar para ver sus detalles.','Probar con la imagen'],
 fr:['Acheter à partir d’une photo','Choisissez une photo nette. La recherche démarre automatiquement. Touchez un article similaire pour ouvrir sa fiche.','Essayer avec la photo'],
 de:['Mit der Bildsuche einkaufen','Wähle ein scharfes Foto. Die Suche startet automatisch. Tippe auf einen ähnlichen Artikel, um die Details zu sehen.','Mit Beispielbild suchen'],
 it:['Come acquistare con una foto','Scegli una foto nitida. La ricerca parte automaticamente. Tocca un articolo simile per aprire la scheda.','Prova la foto di esempio'],
 pt:['Como comprar usando a busca por imagem','Escolha uma foto nítida. A busca começa automaticamente. Toque num produto parecido para abrir os detalhes.','Testar a imagem'],
 ja:['画像検索で商品を購入する方法','鮮明な写真を選ぶと自動で検索されます。似ている商品をタップして詳細を確認してください。','見本画像で検索'],
 ko:['이미지 검색으로 상품 구매하기','선명한 사진을 선택하면 검색이 자동으로 시작됩니다. 비슷한 상품을 눌러 상세 정보를 확인하세요.','예시 사진으로 검색'],
 nl:['Winkelen met een foto','Kies een scherpe foto. De zoekopdracht start automatisch. Tik op een vergelijkbaar artikel om de details te bekijken.','Zoek met de voorbeeldfoto'],
 pl:['Jak kupować za pomocą zdjęcia','Wybierz wyraźne zdjęcie. Wyszukiwanie rozpocznie się automatycznie. Dotknij podobnego produktu, aby zobaczyć szczegóły.','Wyszukaj według przykładu'],
 tr:['Görselle arayarak alışveriş yapma','Net bir fotoğraf seçin. Arama otomatik başlar. Ayrıntıları açmak için benzer bir ürüne dokunun.','Örnek fotoğrafla ara'],
 id:['Cara belanja dengan pencarian gambar','Pilih foto yang jelas. Pencarian dimulai otomatis. Ketuk produk serupa untuk melihat detailnya.','Cari dengan foto contoh'],
 ms:['Cara membeli melalui carian imej','Pilih foto yang jelas. Carian bermula secara automatik. Ketik produk serupa untuk melihat butirannya.','Cari dengan foto contoh'],
 th:['วิธีซื้อสินค้าด้วยการค้นหาจากรูปภาพ','เลือกรูปที่ชัดเจน ระบบจะค้นหาอัตโนมัติ แตะสินค้าที่คล้ายกันเพื่อดูรายละเอียด','ค้นหาด้วยรูปตัวอย่าง'],
 hi:['तस्वीर से खोजकर खरीदारी कैसे करें','साफ़ तस्वीर चुनें। खोज अपने आप शुरू होगी। जानकारी देखने के लिए मिलते-जुलते उत्पाद पर टैप करें।','नमूना तस्वीर से खोजें'],
 sv:['Handla med bildsökning','Välj ett tydligt foto. Sökningen startar automatiskt. Tryck på en liknande produkt för att se detaljer.','Sök med exempelbilden'],
 da:['Sådan handler du med billedsøgning','Vælg et skarpt billede. Søgningen starter automatisk. Tryk på en lignende vare for at se detaljerne.','Søg med eksempelbilledet'],
 no:['Slik handler du med bildesøk','Velg et tydelig bilde. Søket starter automatisk. Trykk på en lignende vare for å se detaljene.','Søk med eksempelbildet'],
 cs:['Jak nakupovat pomocí obrázku','Vyberte ostrou fotku. Vyhledávání se spustí automaticky. Klepnutím na podobný produkt otevřete podrobnosti.','Hledat podle ukázky'],
 hu:['Vásárlás képkereséssel','Válassz éles képet. A keresés automatikusan elindul. Koppints egy hasonló termékre a részletekért.','Keresés mintaképpel'],
 ro:['Cum cumperi folosind căutarea după imagine','Alege o fotografie clară. Căutarea începe automat. Atinge un produs similar pentru detalii.','Caută cu poza exemplu']
 }
 if(lang==='zh-CN'){
  const cards=document.querySelectorAll('.photoHelp li')
  cards[0].querySelector('h3 span').textContent='选一张清晰的商品图'
  cards[0].querySelector('p').textContent='先把照片裁到只剩一件商品，尽量去掉文字和杂乱背景。找鞋时可用侧面照，保留完整鞋底。点击下方按钮，用这张鞋图试搜。'
  cards[1].querySelector('h3 span').textContent='上传图片，查看相似款'
  cards[1].querySelector('p+p').textContent='图片在你的浏览器里与商品图库进行比对，不会上传到服务器。'
  cards[2].querySelector('h3 span').textContent='打开详情，核对款式和编号'
  cards[2].querySelector('p').textContent='第一条结果不一定是同款。点开几件相似商品，切换缩略图，对比鞋底、走线和配色。若有原商品链接，把其中的 itemID 与价格上方的编号核对。图中示例为 7847292986。'
  cards[3].querySelector('p').textContent='在详情页点击「前往 BBDBuy 购买」，登录后再次核对商品编号。单件可选「立即购买」，多件可先加入购物车再一起结算。'
  cards[3].querySelector('p+p').textContent='本站的预览选项不会随链接带过去。请在 BBDBuy 重新选择颜色、尺码和数量，付款前再对照卖家尺码表。'
 }
 const [title,body,example]=photoInstructions[lang]
 Object.assign(dict[lang],{'How to shop with image search':title,'Choose a clear photo. Search starts automatically. Tap a similar item to open its details.':body,'Search with this photo':example})
}
