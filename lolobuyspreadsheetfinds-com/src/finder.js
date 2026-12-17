const photoLabels={"en":["Image search","Search by image","Choose a product photo","Best match","Orders","Shipping","Track delivery","Place the order","Review warehouse photos","Choose a shipping route","Find a listing","Check photos","Shipping costs","Submit a parcel","Search products","Image search"],"zh-Hans":["图片搜索","搜索图片","选择产品图片","最相关","Orders","船舶","路径交付","命令的位置","查看仓库图片","选择航运路线","找一个列表","查看照片","运费","提交一包","搜索产品","图片搜索"],"es":["Imagen de búsqueda","Buscar por imagen","Elegir una foto de producto","Mejor coincidencia","Orders","Navegamiento","Track de entrega","Ponga la orden","Revisión de fotos de almacenamiento","Elegir una ruta de envío","Encuentra una lista","Véase fotos","Custos de envío","Submite un paquete","Productos de búsqueda","Imagen de búsqueda"],"fr":["Image de recherche","Recherche par image","Choisir une photo de produit","Meilleure correspondance","Orders","Navier","Track de livraison","Placez l’ordre","Revue de la photo de stockage","Choisir une voie de transport","Trouvez une liste","Vérifier les photos","Les frais de transport","Envoyer un parcell","Produits de recherche","Image de recherche"],"de":["Bildsuche","Suche nach Bild","Wählen Sie ein Produktfoto","Beste Übereinstimmung","Orders","Schifffahrt","Track Lieferung","Platzieren Sie die Bestellung","Überprüfung Lagerbilder","Wählen Sie eine Schifffahrt","Finden Sie eine Liste","Fotos überprüfen","Schiffkosten","Ein Paket zu senden","Suchprodukte","Bildsuche"],"it":["Immagine di ricerca","La ricerca per immagine","Scegli una foto del prodotto","Migliore corrispondenza","Orders","Sbarco","Trasferimento di traccia","Posizione dell'ordine","Recensione delle foto dello magazzino","Scegliere una strada di spedizione","Trova un elenco","Verifica foto","Costo di spedizione","Smettere un pacchetto","Prodotti di ricerca","Immagine di ricerca"],"pt":["Imagem de busca","Busca por imagem","Escolha uma foto de produto","Mais relevantes","Orders","Navegação","Track de entrega","Coloca a ordem","Resumo de fotos de armazém","Escolha uma rota de transporte","Encontre uma lista","Verifique fotos","Custos de embarque","Submeter um parcel","Produzidos de busca","Imagem de busca"],"ru":["Изображение поиск","Поиск по изображению","Выберите фото продукта","По релевантности","Orders","Морской","Трейк доставки","Поставьте порядок","Рецензия на складывательные фотографии","Выберите маршрут судоходства","Найти список","Проверьте фотографии","Расходы на судоходство","Поставьте паркет","Продукты поиска","Изображение поиск"],"ja":["画像検索","画像検索","製品写真を選択","関連度順","Orders","船舶","トラック配達","命令を置く","倉庫写真のレビュー","航海ルートを選択","リストを検索","写真チェック","航海費用","パッケージを提出","検索製品","画像検索"],"ko":["이미지 검색","이미지 검색","제품 사진을 선택하세요","정확도순","Orders","배송","트랙 배달","명령을 맡기세요","창고 사진 리뷰","배송 경로를 선택하십시오","목록 찾기","사진 확인","배송비용","포장주를 제출","검색 제품","이미지 검색"],"ar":["البحث الصورة","البحث عن الصورة","اختيار صورة المنتج","أفضل تطابق","Orders","السفن","تسليم المسار","وضع الأوامر","مراجعة الصور المخزون","اختيار مسار الشحن","العثور على قائمة","تحقق من الصور","تكاليف الشحن","إرسال حزمة","البحث عن المنتجات","البحث الصورة"],"tr":["Görüntü Arama","Görüntüle arama","Ürün Fotoğrafı Seçin","En iyi eşleşme","Orders","Gemi","Track teslimat","Sipariş yerleştirin","Depolama Fotoğrafları","Bir gemi yolu seçin","Bir listesi bul","Fotoğrafları kontrol edin","Gemi maliyetleri","Parça gönderin","Arama Ürünleri","Görüntü Arama"],"pl":["Zdjęcia wyszukiwania","poszukiwania przez obraz","Wybierz zdjęcie produktu","Najlepsze dopasowanie","Orders","Łódź","ścieżka dostawy","Zostaw polecenie","Recenzja magazynowych zdjęć","Wybierz trasę przewozu","Znajdź listę","Sprawdź zdjęcia","Koszty wysyłki","Podaj parcelę","wyszukiwania produktów","Zdjęcia wyszukiwania"],"nl":["Foto's zoeken","Zoek naar beeld","Kies een productfoto","Beste overeenkomst","Orders","Schippen","Track levering","Plaats de order","Recensie magazijn foto's","Kies een scheeproute","Vind een lijstje","Bekijk foto's","Schipkosten","Een parcel indienen","Zoekproducten","Foto's zoeken"],"sv":["Bild sökning","Sök efter bild","Välj en produktfoto","Bästa matchning","Orders","Skibsjö","Track leverans","Placera order","Recensioner av lagerbilder","Välj en fraktvägen","Hitta en lista","Kolla in bilder","fraktkostnader","Skicka in en paket","Sök produkter","Bild sökning"],"da":["Billed søgning","Søg efter billede","Vælg et produktfoto","Bedste match","Orders","Skibsførelse","Track levering","Placer ordren","Anmeldelse af lagerfoto","Vælg en skibsvej","Find en liste","Tjek billeder","Skibekostnader","Indsend en pakke","Søg efter produkter","Billed søgning"],"fi":["Kuvien etsiminen","Etsi kuvaa","Valitse tuotekuva","Paras osuma","Orders","Laivasto","Track toimitus","Siirrä käsky","Tarkastele varastotilojen kuvia","Valitse laivavaihteen","Löydä luettelo","Tarkista kuvia","Laivakustannukset","Lähetä paketti","Etsi tuotteita","Kuvien etsiminen"],"no":["Bildesøk","Søk etter bilde","Velg et produktfoto","Beste treff","Orders","Skibet","Track leveranse","Legg inn ordren","Anmeldelse av lagerbilder","Velg en skipingsvei","Finn en liste","Sjekk bilder","Skibekostnader","Send inn en pakke","Søk etter produkter","Bildesøk"],"hu":["Kép keresés","Keresés képek","Válasszon termékfotót","Legjobb találat","Orders","hajózás","Track szállítás","A rendet helyezze el","Tároló fotók","Válasszon hajóútvonalat","Keresse meg a listát","Lásd a fotókat","Hajózás költségei","- egy parkoló","Keresési termékek","Kép keresés"],"ro":["Imagini de căutare","Căutare prin imagine","Alegeți o fotografie de produs","Cea mai bună potrivire","Orders","Navigare","Track de livrare","Puneți ordinea","Recenzii de depozitare foto","Alegeți o cale de transport","Găsește o listă","Verificați fotografiile","Costuri de transport","Întâlniți un parc","Căutare de produse","Imagini de căutare"],"cs":["image vyhledávání","Vyhledávání podle obrazu","Vyberte si produktovou fotografii","Nejlepší shoda","Orders","plavba","Track dodání","Zadejte příkaz","Recenze skladových fotografií","Vyberte si dopravní trasu","Najděte seznam","Zkontrolujte fotky","Náklady na plavbu","Předložit parcelu","Vyhledávání produktů","image vyhledávání"],"uk":["Image пошук","Пошук за зображенням","Вибір фотографії продукту","За релевантністю","Orders","судноплавство","Трейк доставки","Покладіть замовлення","Рецензія на складові фото","Вибір судноплавства","Знайдіть список","Перевірте фото","Шпалери витрати","Завантажити парцел","Пошук продуктів","Image пошук"]};
const walkLabels=Object.fromEntries(`en|Find an item|Check the gallery|Copy the link|Choose your options|Check item costs|Review payment|Track your order|Inspect QC photos|Estimate shipping|Compare routes|Submit a parcel|Track delivery
zh-Hans|搜索商品|查看商品图片|复制商品链接|选择规格与填单|核对单价和运费|确认付款信息|查询采购订单|查看仓库验货图|估算国际运费|比较物流线路|提交包裹|跟踪物流与签收
es|Buscar artículos|Ver fotos|Copiar enlace|Elegir opciones|Revisar costes|Revisar pago|Seguir pedido|Revisar fotos QC|Estimar el envío|Comparar rutas|Enviar paquete|Seguir el envío
fr|Trouver un article|Voir les photos|Copier le lien|Choisir les options|Vérifier les frais|Vérifier le paiement|Suivre la commande|Vérifier les photos QC|Estimer le port|Comparer les modes d’envoi|Expédier le colis|Suivre la livraison
de|Artikel suchen|Bilder prüfen|Link kopieren|Optionen wählen|Kosten prüfen|Zahlung prüfen|Bestellung verfolgen|QC-Fotos prüfen|Versand berechnen|Versandwege vergleichen|Paket versenden|Lieferung verfolgen
it|Cerca un articolo|Controlla le foto|Copia il link|Scegli le opzioni|Verifica i costi|Controlla il pagamento|Segui l’ordine|Controlla le foto QC|Stima la spedizione|Confronta i corrieri|Spedisci il pacco|Segui la consegna
pt|Buscar produto|Ver fotos|Copiar link|Escolher opções|Verificar custos|Conferir pagamento|Acompanhar pedido|Revisar fotos QC|Estimar frete|Comparar rotas|Enviar pacote|Rastrear entrega
ru|Найти товар|Посмотреть фото|Скопировать ссылку|Выбрать вариант|Проверить цену|Проверить оплату|Проверить заказ|Проверить фото QC|Рассчитать доставку|Сравнить маршруты|Отправить посылку|Отследить доставку
ja|商品を検索|写真を確認|リンクをコピー|種類を選択|費用を確認|支払いを確認|注文状況|検品写真|送料を計算|配送方法を比較|発送を依頼|配送を追跡
ko|상품 찾기|사진 확인|링크 복사|옵션 선택|비용 확인|결제 확인|주문 조회|검수 사진|배송비 계산|배송 경로 비교|배송 신청|배송 추적
ar|البحث عن منتج|عرض الصور|نسخ الرابط|اختيار المواصفات|مراجعة التكاليف|مراجعة الدفع|متابعة الطلب|فحص صور الجودة|تقدير الشحن|مقارنة المسارات|إرسال الطرد|تتبع التسليم
tr|Ürün ara|Fotoğrafları incele|Bağlantıyı kopyala|Seçenekleri belirle|Maliyeti kontrol et|Ödemeyi incele|Siparişi izle|QC fotoğrafları|Kargoyu hesapla|Rotaları karşılaştır|Paketi gönder|Teslimatı izle
pl|Znajdź produkt|Sprawdź zdjęcia|Kopiuj link|Wybierz opcje|Sprawdź koszty|Sprawdź płatność|Śledź zamówienie|Sprawdź zdjęcia QC|Oszacuj wysyłkę|Porównaj trasy|Nadaj paczkę|Śledź dostawę
nl|Product zoeken|Foto’s bekijken|Link kopiëren|Opties kiezen|Kosten controleren|Betaling bekijken|Bestelling volgen|QC-foto’s bekijken|Verzending berekenen|Routes vergelijken|Pakket versturen|Levering volgen
sv|Hitta produkt|Se bilder|Kopiera länk|Välj alternativ|Granska kostnader|Granska betalning|Följ ordern|Granska QC-bilder|Beräkna frakt|Jämför fraktvägar|Skicka paket|Spåra leverans
da|Find en vare|Se billeder|Kopiér link|Vælg muligheder|Tjek priser|Tjek betaling|Følg ordre|Tjek QC-billeder|Beregn fragt|Sammenlign ruter|Send pakke|Spor levering
fi|Etsi tuote|Katso kuvat|Kopioi linkki|Valitse malli|Tarkista kulut|Tarkista maksu|Seuraa tilausta|Tarkista QC-kuvat|Laske toimituskulut|Vertaa reittejä|Lähetä paketti|Seuraa toimitusta
no|Finn varen|Se bilder|Kopier lenke|Velg variant|Sjekk kostnader|Sjekk betaling|Følg bestilling|Sjekk QC-bilder|Beregn frakt|Sammenlign ruter|Send pakke|Spor levering
hu|Termék keresése|Képek megtekintése|Link másolása|Változat kiválasztása|Költségek ellenőrzése|Fizetés ellenőrzése|Rendelés követése|QC-fotók ellenőrzése|Szállítási díj|Útvonalak összevetése|Csomag feladása|Kézbesítés követése
ro|Caută produsul|Vezi fotografiile|Copiază linkul|Alege opțiunile|Verifică prețul|Verifică plata|Urmărește comanda|Vezi fotografiile QC|Estimează transportul|Compară rutele|Trimite coletul|Urmărește livrarea
cs|Najít produkt|Prohlédnout fotky|Kopírovat odkaz|Vybrat variantu|Ověřit náklady|Ověřit platbu|Sledovat objednávku|Ověřit QC fotky|Odhad dopravy|Porovnat trasy|Odeslat balík|Sledovat doručení
uk|Знайти товар|Переглянути фото|Копіювати посилання|Вибрати варіант|Перевірити вартість|Перевірити оплату|Перевірити замовлення|Переглянути фото QC|Розрахувати доставку|Порівняти маршрути|Надіслати посилку|Відстежити доставку`.split('\n').map(row=>{const [code,...rest]=row.split('|');return [code,rest]}))
const sequence=[[[0,0],[0,1]],[[1,0]],[[1,1]],[[2,0]],[[2,1]],[[3,0]],[[3,1]],[[4,0],[4,1]],[[5,0]],[[5,1]],[[6,0],[6,1]],[[6,2]]]
const topics=['finds','options','buying','categories','qc','shipping']
const parts=[[0,1],[1,3,4],[2,3,4,5],[0,1],[6,7],[8,9,10,11]]
const topicText={
 en:[
 ['Finds','How to find a product in the LoloBuy spreadsheet','Search by name, paste a Weidian link or use an item number to find an exact match.','Try 7869178109. Compare the pocket stitching and zip on the hoodie with the gallery, then check the number above the price. Save the listing with the heart so you can return to the same seller.'],
 ['Item details','Compare colors, sizes and prices before you buy','Check which option the displayed price covers and what the seller charges for delivery.','Open the earphones below and compare versions in the order panel. Changing the version can change the price even when the color stays the same. Use the seller’s current yuan price for that version.'],
 ['Ordering','How to buy on LoloBuy with a Weidian link','Open the listing, choose a variant and handle a manual order form if it appears.','Keep the original listing open in another tab. If LoloBuy only fills in the link, copy the exact option names from the seller. A prefilled ¥1 amount may be a placeholder. Verify the unit price and domestic freight before paying.'],
 ['Categories','Browse shoes and apparel by category','Narrow the catalog by category, compare similar photos and save your favorites.','Choose Shoes below and sort by price. Use the camera on a sneaker to look for similar pairs across categories. Save two results with the heart and compare their seller IDs, sole photos and size charts in Saved products.'],
 ['Warehouse QC','How to read LoloBuy warehouse QC photos','Check labels, measurements and condition before sending your parcel abroad.','Start with the sample photos below. Match the item number and look for a clear size tag. Photos from an earlier order can help you plan, but check the pictures for your own order in Warehouse before shipping.'],
 ['Shipping','Plan a haul and compare shipping routes','Estimate the cost of combining items, choose a route and track your parcel.','Compare two estimates for the same destination. Start with your heaviest item and then add the rest with packaging. Recheck dimensions as well as weight. A larger box can change the billable weight or the available routes.']
 ],
 'zh-Hans':[
 ['寻找商品','如何在 LoloBuy 商品表里找到同款','用商品名、微店链接或商品编号搜索，核对图片和卖家信息。','试着搜索 7869178109。查看这件连帽衫的口袋走线和拉链，对照价格上方的微店编号。点爱心收藏，下次就能打开同一条商品链接。'],
 ['款式与价格','购买前如何核对颜色、尺码和价格','确认标价对应的款式，再核对国内运费。','打开下方耳机示例，在下单信息中切换版本。即使颜色相同，不同版本的单价也可能不同。填单时请使用卖家当前所选版本的人民币单价。'],
 ['代购下单','如何用微店链接在 LoloBuy 下单','选择商品规格，了解遇到手动填单页时应该填写哪些信息。','在另一个标签页保留微店原商品。如果平台只填入链接，按卖家原文复制规格。表单中的 1 元可能是默认值，核实单价和国内运费后再支付。'],
 ['分类选购','按分类挑选鞋款和服饰','配合分类、以图搜图和收藏夹，对比相似商品。','从下方进入鞋类，按价格排序。点鞋子图片上的相机，在全站查找相似款。点爱心收藏两款，再到收藏夹对照商品编号、鞋底细节和尺码表。'],
 ['仓库验货','如何查看 LoloBuy 仓库 QC 验货图','发国际包裹之前，核对尺码标、尺寸与商品状况。','先看下方验货示例，核对编号并找到清晰的尺码标签。历史验货图只能用于选款，发货前请在仓库里查看自己订单的实拍图。'],
 ['国际运输','合并包裹、估算运费和跟踪物流','对比物流线路，确认包裹信息，再跟踪配送进度。','选定一个目的地，先估算最重一件商品的运费，再加入其他商品和包装重新估算。注意更新包裹尺寸，体积变大可能影响计费重量和可选线路。']
 ]}
function topic(n){
 if(topicText[lang])return topicText[lang][n]
 const w=walkLabels[lang],title=[w[0]+' · LoloBuy',w[3]+' · '+w[4],t('Buy on Pikobuy'),t('All categories')+' · '+t('Spreadsheet'),w[7],w[8]+' · '+w[9]][n]
 const summary=[w[1]+' · '+w[2],w[1]+' · '+w[5],w[2]+' · '+w[3]+' · '+w[5],shopText[lang][1],w[6]+' · '+w[7],w[10]+' · '+w[11]][n]
 return [[t('Search'),t('Spreadsheet'),'LoloBuy',t('All categories'),'QC',photoLabels[lang][5]][n],title,summary,'']
}
const guideInvites={
 en:['How to shop with LoloBuy, from search to delivery','Find a product in the spreadsheet, then use LoloBuy to buy it from the seller and ship it to you. Follow a real hoodie listing through each step.','Walk through all 9 steps',['Find the right listing by name, photo or Weidian ID.','Check the price, color and size with the seller.','Review your warehouse QC photos before shipping.','Compare the cost of shipping items together or separately.','Choose a route and track the parcel to your door.']],
 'zh-Hans':['如何用 LoloBuy 从选品到收货','先在商品表找到心仪的商品，再通过 LoloBuy 代购和寄送。跟着一件连帽衫的实际操作图，了解每一步该点哪里。','查看全部 9 步图文指南',['用商品名、图片或微店编号查找同款。','核对卖家标价、颜色和尺码。','发货前查看仓库实拍验货图。','比较合箱与分箱寄送的费用。','选择物流线路，跟踪包裹直至签收。']]
}
Object.assign(guideInvites,{"es":["Cómo comprar con LoloBuy de principio a fin","Busca un producto en el catálogo y encarga la compra y el envío a LoloBuy. Sigue el ejemplo de una sudadera.","Ver los 9 pasos",["Busca por nombre, foto o ID de Weidian.","Confirma el precio, el color y la talla.","Revisa las fotos del almacén antes del envío.","Compara el envío conjunto y por separado.","Elige una ruta y sigue el paquete."]],"fr":["Acheter avec LoloBuy, de la recherche à la livraison","Trouvez un article dans le catalogue et confiez son achat et son envoi à LoloBuy. Suivez l’exemple d’un sweat à capuche.","Voir les 9 étapes",["Recherchez par nom, photo ou identifiant Weidian.","Vérifiez le prix, la couleur et la taille.","Examinez les photos de contrôle de l’entrepôt.","Comparez les frais d’envoi groupé et séparé.","Choisissez un transporteur et suivez le colis."]],"de":["Mit LoloBuy von der Suche bis zur Lieferung","Finde einen Artikel im Katalog. Am Beispiel eines Hoodies siehst du, wie LoloBuy den Kauf und Versand übernimmt.","Alle 9 Schritte ansehen",["Suche nach Name, Bild oder Weidian-ID.","Prüfe Preis, Farbe und Größe beim Verkäufer.","Prüfe die Lagerfotos vor dem Versand.","Vergleiche Einzel- und Sammelversand.","Wähle eine Versandart und verfolge das Paket."]],"it":["Come acquistare con LoloBuy, dalla ricerca alla consegna","Trova un articolo nel catalogo e affidane l’acquisto e la spedizione a LoloBuy. Segui l’esempio di una felpa con cappuccio.","Vedi tutti i 9 passaggi",["Cerca per nome, foto o ID Weidian.","Controlla prezzo, colore e taglia.","Esamina le foto del magazzino prima della spedizione.","Confronta il costo di spedizioni unite o separate.","Scegli la spedizione e segui il pacco."]],"pt":["Como comprar com a LoloBuy, da pesquisa à entrega","Encontre um produto no catálogo e deixe a compra e o envio com a LoloBuy. Acompanhe o exemplo de um moletom com capuz.","Ver as 9 etapas",["Pesquise por nome, foto ou ID da Weidian.","Confirme preço, cor e tamanho.","Veja as fotos da inspeção no armazém.","Compare o custo do envio conjunto e separado.","Escolha a rota e acompanhe a encomenda."]],"ru":["Покупка через LoloBuy от поиска до доставки","Найдите товар в каталоге и поручите LoloBuy покупку и доставку. Разберём каждый шаг на примере худи.","Все 9 шагов",["Ищите по названию, фото или ID Weidian.","Уточните цену, цвет и размер.","Посмотрите фото со склада перед отправкой.","Сравните стоимость общей и раздельной отправки.","Выберите маршрут и отслеживайте посылку."]],"ja":["LoloBuyでの買い方と受け取りまでの流れ","商品一覧から欲しいものを探し、購入と発送をLoloBuyに依頼します。パーカーを例に手順を紹介します。","全9ステップを見る",["商品名、画像、微店IDで検索します。","販売元の価格、色、サイズを確認します。","発送前に倉庫の検品写真を確認します。","同梱と個別発送の料金を比較します。","配送方法を選び、荷物を追跡します。"]],"ko":["LoloBuy 상품 검색부터 배송까지","목록에서 상품을 찾고 LoloBuy에 구매와 배송을 맡기세요. 후드티를 예로 들어 과정을 안내합니다.","9단계 모두 보기",["상품명, 사진 또는 웨이디엔 ID로 검색하세요.","판매 가격, 색상, 사이즈를 확인하세요.","발송 전에 창고 검수 사진을 살펴보세요.","합배송과 개별 배송 비용을 비교하세요.","배송 방법을 선택하고 택배를 추적하세요."]],"ar":["التسوق عبر LoloBuy من البحث إلى الاستلام","ابحث عن المنتج في الدليل ثم اطلب من LoloBuy شراءه وشحنه. تابع الخطوات بمثال سترة بغطاء رأس.","عرض الخطوات التسع",["ابحث بالاسم أو الصورة أو معرّف Weidian.","تحقق من السعر واللون والمقاس لدى البائع.","راجع صور فحص المستودع قبل الشحن.","قارن تكلفة الشحن المجمّع والمنفصل.","اختر مسار الشحن وتتبّع الطرد."]],"tr":["LoloBuy ile aramadan teslimata kadar alışveriş","Katalogdan ürünü seçin ve satın alma ile gönderimi LoloBuy’a bırakın. Kapüşonlu bir sweatshirt örneğini izleyin.","9 adımı da gör",["Ad, fotoğraf veya Weidian koduyla arayın.","Fiyatı, rengi ve bedeni doğrulayın.","Gönderimden önce depo fotoğraflarını inceleyin.","Birlikte ve ayrı gönderim ücretlerini karşılaştırın.","Rotayı seçin ve paketi takip edin."]],"pl":["Zakupy z LoloBuy od wyszukania po dostawę","Znajdź produkt w katalogu i zleć zakup oraz wysyłkę LoloBuy. Zobacz cały proces na przykładzie bluzy z kapturem.","Zobacz wszystkie 9 kroków",["Szukaj według nazwy, zdjęcia lub ID Weidian.","Sprawdź cenę, kolor i rozmiar.","Obejrzyj zdjęcia z magazynu przed wysyłką.","Porównaj koszt wysyłki łącznej i osobnej.","Wybierz trasę i śledź przesyłkę."]],"nl":["Winkelen met LoloBuy van zoeken tot bezorgen","Zoek een artikel in de catalogus en laat LoloBuy het kopen en verzenden. Volg de stappen aan de hand van een hoodie.","Bekijk alle 9 stappen",["Zoek op naam, foto of Weidian-ID.","Controleer de prijs, kleur en maat.","Bekijk de controlefoto’s uit het magazijn.","Vergelijk samen en apart verzenden.","Kies een verzendroute en volg je pakket."]],"sv":["Handla med LoloBuy från sökning till leverans","Hitta en vara i katalogen och låt LoloBuy köpa och skicka den. Följ stegen med en huvtröja som exempel.","Visa alla 9 steg",["Sök med namn, bild eller Weidian-ID.","Kontrollera pris, färg och storlek.","Granska lagerbilderna innan varan skickas.","Jämför samfrakt med separata försändelser.","Välj fraktsätt och spåra paketet."]],"da":["Køb med LoloBuy fra søgning til levering","Find en vare i kataloget, og lad LoloBuy købe og sende den. Følg en hættetrøje hele vejen.","Se alle 9 trin",["Søg efter navn, billede eller Weidian-ID.","Tjek pris, farve og størrelse.","Se kontrolbilleder fra lageret før afsendelse.","Sammenlign samlet og separat fragt.","Vælg fragtmetode og spor pakken."]],"fi":["Ostokset LoloBuyssa hausta toimitukseen","Etsi tuote luettelosta ja anna LoloBuyn hoitaa osto ja toimitus. Seuraa hupparin matkaa vaiheittain.","Katso kaikki 9 vaihetta",["Hae nimellä, kuvalla tai Weidian-tunnuksella.","Tarkista hinta, väri ja koko.","Katso varaston tarkastuskuvat ennen lähetystä.","Vertaa yhteisen ja erillisen lähetyksen hintoja.","Valitse toimitustapa ja seuraa pakettia."]],"no":["Handle med LoloBuy fra søk til levering","Finn en vare i katalogen og la LoloBuy kjøpe og sende den. Følg en hettegenser gjennom hele prosessen.","Se alle 9 trinn",["Søk med navn, bilde eller Weidian-ID.","Sjekk pris, farge og størrelse.","Se kontrollbildene fra lageret før sending.","Sammenlign samlet og separat frakt.","Velg fraktmåte og spor pakken."]],"hu":["Vásárlás a LoloBuy segítségével a kereséstől az átvételig","Válassz a katalógusból, majd bízd a vásárlást és a szállítást a LoloBuyra. Kövesd egy kapucnis pulóver útját.","Mind a 9 lépés",["Keress név, kép vagy Weidian-azonosító alapján.","Ellenőrizd az árat, a színt és a méretet.","Feladás előtt nézd meg a raktári fotókat.","Hasonlítsd össze a közös és külön szállítás díját.","Válassz útvonalat, majd kövesd a csomagot."]],"ro":["Cumpărături cu LoloBuy de la căutare la livrare","Găsește produsul în catalog și lasă LoloBuy să îl cumpere și să îl expedieze. Urmărește exemplul unui hanorac.","Vezi toți cei 9 pași",["Caută după nume, fotografie sau ID Weidian.","Confirmă prețul, culoarea și mărimea.","Verifică fotografiile din depozit înainte de expediere.","Compară costurile expedierii comune și separate.","Alege ruta și urmărește coletul."]],"cs":["Nákup přes LoloBuy od hledání po doručení","Najděte zboží v katalogu a svěřte nákup i dopravu LoloBuy. Postup ukážeme na mikině s kapucí.","Zobrazit všech 9 kroků",["Hledejte podle názvu, fotky nebo ID Weidian.","Ověřte cenu, barvu a velikost.","Před odesláním zkontrolujte snímky ze skladu.","Porovnejte cenu společné a samostatné dopravy.","Vyberte dopravu a sledujte zásilku."]],"uk":["Покупки з LoloBuy від пошуку до доставки","Знайдіть товар у каталозі та доручіть LoloBuy купівлю й доставку. Простежте за замовленням худі на кожному етапі.","Переглянути всі 9 кроків",["Шукайте за назвою, фото або ID Weidian.","Перевірте ціну, колір і розмір.","Перегляньте складські фото до відправлення.","Порівняйте вартість спільної та окремої доставки.","Виберіть маршрут і відстежуйте посилку."]]})
const localizedFooter={"es":"Vista previa independiente. Precios de FindSpreadsheet. Confirma el total en LoloBuy.","fr":"Aperçu indépendant. Prix de FindSpreadsheet. Vérifiez le total sur LoloBuy.","de":"Unabhängige Vorschau. Preise von FindSpreadsheet. Endpreis auf LoloBuy prüfen.","it":"Anteprima indipendente. Prezzi di FindSpreadsheet. Verifica il totale su LoloBuy.","pt":"Prévia independente. Preços do FindSpreadsheet. Confirme o total na LoloBuy.","ru":"Независимая версия для просмотра. Цены из FindSpreadsheet. Проверьте итог на LoloBuy.","ja":"独立したプレビュー版です。表示価格はFindSpreadsheetに基づきます。合計はLoloBuyでご確認ください。","ko":"독립 미리보기 사이트입니다. 가격 출처는 FindSpreadsheet이며 최종 금액은 LoloBuy에서 확인하세요.","ar":"معاينة مستقلة. الأسعار من FindSpreadsheet. تحقق من المبلغ النهائي على LoloBuy.","tr":"Bağımsız önizleme. Fiyatlar FindSpreadsheet kaynaklıdır. Toplamı LoloBuy’da doğrulayın.","pl":"Niezależny podgląd. Ceny z FindSpreadsheet. Sprawdź sumę na LoloBuy.","nl":"Onafhankelijke gids. Prijzen van FindSpreadsheet. Controleer het totaal op LoloBuy.","sv":"Oberoende förhandsvisning. Priser från FindSpreadsheet. Kontrollera summan på LoloBuy.","da":"Uafhængig forhåndsvisning. Priser fra FindSpreadsheet. Tjek beløbet hos LoloBuy.","fi":"Itsenäinen esikatselu. Hinnat ovat FindSpreadsheetista. Tarkista summa LoloBuyssa.","no":"Uavhengig forhåndsvisning. Priser fra FindSpreadsheet. Sjekk totalen hos LoloBuy.","hu":"Független előnézet. Árak a FindSpreadsheet oldaláról. Ellenőrizd a végösszeget a LoloBuyon.","ro":"Previzualizare independentă. Prețuri din FindSpreadsheet. Confirmă totalul pe LoloBuy.","cs":"Nezávislý náhled. Ceny z FindSpreadsheet. Ověřte celkovou cenu na LoloBuy.","uk":"Незалежний попередній перегляд. Ціни з FindSpreadsheet. Перевірте суму на LoloBuy."}
function guideInvite(){
 const guide=copybook[lang].guide
 const [title,body,action,items]=guideInvites[lang]
 return `<a class="guideInvite" href="#guide" aria-label="${esc(action)}">
 <div class="bagPanel" aria-hidden="true"><div class="bagCrop"><img src="brand/lolobuy.svg" alt=""></div></div>
 <div class="guideSummary"><span class="fieldPill">${esc(guide)}</span><h2>${esc(title)}</h2><p>${esc(body)}</p>
 <ul>${items.map(item=>'<li>'+esc(item)+'</li>').join('')}</ul>
 <span class="guideOpen">${esc(action)} <span aria-hidden="true">→</span></span></div></a>`
}
function guideStory(n){
 const b=copybook[lang],[label,title,summary,tip]=topic(n)
 document.title=title+' | LoloBuy Spreadsheet Finds'
 const dest=['#product/7869178109','#product/7872229666','#product/7869178109','#saved','#qc',tutorialLinks[5]][n]
 const action=[name(a[0]),name(a.find(x=>x.key==='7872229666')),name(a[0]),t('Saved products'),t('QC photos'),walkLabels[lang][8]][n]
 return `<div class="reading tutorial"><div class="banner"><a href="#guide">← ${b.guide}</a><h1>${esc(title)}</h1><p>${esc(tip||summary)}</p><div class="row"><a href="${dest}" ${n===5?out:''}>${esc(action)} ↗</a></div></div>${n===3?tileGrid():''}${parts[n].map(i=>stepBlock(sequence[i],i)).join('')}<div class="end row"><a href="#guide">← ${b.guide}</a><a href="#guide/1">01–12 · ${b.guide}</a></div></div>`
}
function tileGrid(){
 const covers=[null,56,37,41,23,45,3,82,114,96,77,47]
 return '<section class="tileArea"><div class="tourTop"><h2>'+t('All categories')+'</h2><a href="#catalog">'+t('View all products')+' ↗</a></div><div class="tiles">'+cats.map((title,i)=>{
 const ids=i?[covers[i]]:[1,39,151,99]
 return '<a href="#catalog/'+keys[i]+'"><div class="tilePics '+(i?'':'collage')+'">'+ids.map(id=>'<img loading="lazy" src="'+a.find(x=>x.i===id).pic+'" alt="">').join('')+'</div><strong>'+t(title)+'</strong><span class="explain">'+esc(shopText[lang][i])+'</span></a>'
 }).join('')+'</div></section>'
}
function phonePages(count,kind){
 const name=copybook[lang][kind]
 return '<div class="phonePages">'+Array.from({length:count},(_,i)=>'<button aria-label="'+esc(name)+' '+(i+1)+'" aria-pressed="'+(!i)+'" onclick="turnPhone(this,'+i+')">'+(i+1)+'</button>').join('')+'</div>'
}
function setPhonePage(controls,index){
 Array.from(controls.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
}
function turnPhone(btn,index){
 const controls=btn.parentElement
  const area=controls.parentElement
  area.querySelectorAll('details').forEach((d,i)=>{d.classList.toggle('faqOff',Math.floor(i/5)!==index);d.open=false})
  if(area.getBoundingClientRect().top<0)area.scrollIntoView({block:'start'})
 setPhonePage(controls,index)
}
const homeQuestions={
 en:'Frequently asked questions','zh-Hans':'常见问题',es:'Preguntas frecuentes',fr:'Questions fréquentes',de:'Häufig gestellte Fragen',it:'Domande frequenti',pt:'Perguntas frequentes',ru:'Часто задаваемые вопросы',ja:'よくある質問',ko:'자주 묻는 질문',ar:'الأسئلة الشائعة',tr:'Sıkça sorulan sorular',pl:'Najczęściej zadawane pytania',nl:'Veelgestelde vragen',sv:'Vanliga frågor',da:'Ofte stillede spørgsmål',fi:'Usein kysytyt kysymykset',no:'Ofte stilte spørsmål',hu:'Gyakran ismételt kérdések',ro:'Întrebări frecvente',cs:'Často kladené otázky',uk:'Поширені запитання'
}
function homeFAQ(){
 const b=copybook[lang]
 return '<section class="homeFAQ"><div class="tourTop"><h2>'+esc(homeQuestions[lang])+'</h2><a href="#faq">'+b.faq+' · '+b.qa.length+'</a></div>'+phonePages(Math.ceil(b.qa.length/5),'faq')+'<div>'+b.qa.map(([q,v],i)=>'<details class="qa'+(i>=5?' faqOff':'')+'"><summary>'+esc(q)+icon('down')+'</summary><p>'+esc(v)+'</p></details>').join('')+'</div></section>'
}
function submitSearch(value){
 const q=value.trim()
 let route='#catalog'
 if(q){
 const term=normalizeText(q).trim()
 const category=keys.findIndex((k,i)=>[k,cats[i],t(cats[i]),D['zh-Hans'][cats[i]]].some(v=>v&&normalizeText(v)===term))
 const id=q.match(/(?:itemid=|^)(\d{6,16})(?:$|[&#])/i)?.[1]
 const matches=a.filter(x=>x.id===id||q===x.path||q==='https://findspreadsheet.com'+x.path||normalizeText(x.title)===term||normalizeText(D[lang].titles[x.idx])===term)
 route=category>=0?'#catalog/'+keys[category]:matches.length===1?url(matches[0]):'#search/'+encodeURIComponent(id||q)
 }
 if(location.hash===route){sort=0;limit=30;render();focusRoute()}else location.hash=route
}
const heroCopy=Object.fromEntries(`en|Spreadsheet |Finds|# products|Name or ID|Search products, IDs or Weidian links|Search|Search by image|Join LoloBuy
zh-Hans|商品清单|精选|# 件商品|商品名或编号|搜索商品、编号或微店链接|搜索|以图搜图|加入 LoloBuy
es|Catálogo |destacado|# productos|Nombre o ID|Busca por producto, ID o enlace de Weidian|Buscar|Buscar por imagen|Únete a LoloBuy
fr|Sélection du |catalogue|# produits|Nom ou ID|Rechercher un produit, un identifiant ou un lien Weidian|Rechercher|Rechercher par image|Rejoindre LoloBuy
de|Katalog-|Highlights|# Produkte|Name oder ID|Produktname, ID oder Weidian-Link eingeben|Suchen|Bildersuche|LoloBuy beitreten
it|Scelte dal |catalogo|# prodotti|Nome o ID|Cerca per prodotto, ID o link Weidian|Cerca|Cerca per immagine|Iscriviti a LoloBuy
pt|Destaques do |catálogo|# produtos|Nome ou ID|Pesquise por produto, ID ou link do Weidian|Buscar|Buscar por imagem|Entre no LoloBuy
ru|Подборка из |каталога|Товаров: #|Название или ID|Введите название товара, ID или ссылку Weidian|Найти|Поиск по фото|Регистрация в LoloBuy
ja|商品リストの|おすすめ|商品 # 点|商品名・ID|商品名、ID、Weidianのリンクで検索|検索|画像で検索|LoloBuyに登録
ko|상품 목록 |추천템|상품 #개|상품명 또는 ID|상품명, ID 또는 Weidian 링크로 검색|검색|이미지로 검색|LoloBuy 가입
ar|مختارات من |الكتالوج|عدد المنتجات: #|الاسم أو الرقم|ابحث باسم المنتج أو رقمه أو رابط Weidian|بحث|البحث بالصورة|انضم إلى LoloBuy
tr|Katalog |seçkisi|# ürün|Ad veya ID|Ürün adı, numarası veya Weidian bağlantısıyla ara|Ara|Görselle ara|LoloBuy’a katıl
pl|Hity z |katalogu|Liczba produktów: #|Nazwa lub ID|Wyszukaj produkt, identyfikator lub link Weidian|Szukaj|Szukaj obrazem|Dołącz do LoloBuy
nl|Uitgelicht in de |catalogus|# producten|Naam of ID|Zoek op productnaam, ID of Weidian-link|Zoeken|Zoeken op afbeelding|Lid worden van LoloBuy
sv|Utvalt ur |katalogen|# produkter|Namn eller ID|Sök med produktnamn, ID eller Weidian-länk|Sök|Sök med bild|Gå med i LoloBuy
da|Udvalgt fra |kataloget|# produkter|Navn eller ID|Søg efter produkt, ID eller Weidian-link|Søg|Søg med billede|Tilmeld dig LoloBuy
fi|Kuvaston |poiminnat|# tuotetta|Nimi tai ID|Hae tuotenimellä, tunnuksella tai Weidian-linkillä|Hae|Hae kuvalla|Liity LoloBuy-palveluun
no|Utvalgt fra |katalogen|# produkter|Navn eller ID|Søk med produktnavn, ID eller Weidian-lenke|Søk|Søk med bilde|Bli med i LoloBuy
hu|Katalógus|ajánló|# termék|Név vagy ID|Keresés terméknév, azonosító vagy Weidian-link alapján|Keresés|Keresés kép alapján|Csatlakozz a LoloBuyhoz
ro|Selecții din |catalog|# produse|Nume sau ID|Caută după produs, ID sau link Weidian|Caută|Caută după imagine|Înscrie-te pe LoloBuy
cs|Výběr z |katalogu|Počet produktů: #|Název nebo ID|Hledejte podle názvu, ID nebo odkazu Weidian|Hledat|Hledat podle obrázku|Přidat se k LoloBuy
uk|Добірка з |каталогу|Товарів: #|Назва або ID|Введіть назву товару, ID або посилання Weidian|Пошук|Пошук за фото|Приєднатися до LoloBuy`.split('\n').map(row=>{
 const [id,start,end,total,shortHint,hint,action,camera,join]=row.split('|')
 return [id,{start,end,total,shortHint,hint,action,camera,join}]
}))
function imageBox(q){
 const {camera:label,shortHint,hint,action}=heroCopy[lang]
 const placeholder=innerWidth<520?shortHint:hint
 return '<form class="findBox" onsubmit="event.preventDefault();submitSearch(this.q.value)" ondragover="event.preventDefault()" ondrop="event.preventDefault();imageFile(event.dataTransfer.files[0])" onpaste="if(event.clipboardData.files.length){event.preventDefault();imageFile(event.clipboardData.files[0])}">'+icon('search')+'<input name="q" type="search" aria-label="'+esc(action)+'" placeholder="'+esc(placeholder)+'" value="'+esc(q)+'"><input type="file" id="filePic" hidden accept="image/*" onchange="imageFile(this.files[0]);this.value=\'\'"><button class="camera" type="button" title="'+esc(label)+'" aria-label="'+esc(label)+'" onclick="document.getElementById(\'filePic\').click()">'+icon('camera')+'</button><button>'+esc(action)+'</button></form><div class="feedback" role="status"></div>'
}
const sourceImage=p=>p.startsWith('/')?'https://findspreadsheet.com'+p:p
let ranked=[],extraMatches=[],queryImage='',loadingIndex,requestNo=0
function pixels(img){
 const c=document.createElement('canvas');c.width=c.height=8
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,8,8);ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,8,8)
 const data=ctx.getImageData(0,0,8,8).data,vector=[]
 for(let y=0;y<8;y+=2)for(let x=0;x<8;x+=2)for(let ch=0;ch<3;ch++){
 const pos=(y*8+x)*4+ch;vector.push(Math.round((data[pos]+data[pos+4]+data[pos+32]+data[pos+36])/4)>>3)
 }
 return vector
}
function rankPhotos(rows,f){
 const best=new Map(),other=[]
 for(const [idx,path,vec] of rows){
 let d=0
 for(let n=0;n<48;n++)d+=(f[n]-vec[n])**2
 const match={idx,path,d}
 if(idx<0){if(!path.toLowerCase().includes('litbuy'))other.push(match)}
 else if(!best.has(idx)||d<best.get(idx).d)best.set(idx,match)
 }
 const sorted=[...best.values()].sort((l,r)=>l.d-r.d)
 return [sorted,other.filter(z=>z.d<=Math.max(80,sorted[0].d*1.15)).sort((l,r)=>l.d-r.d).slice(0,3)]
}
async function imageFile(file){
 if(!file)return
 const status=$('.feedback'),req=++requestNo
 status.textContent=photoLabels[lang][0]+'…'
 let tmp=URL.createObjectURL(file)
 try{
 const img=new Image();img.src=tmp;await img.decode()
 const v=pixels(img)
 loadingIndex??=fetch('photos.json').then(r=>{if(!r.ok)throw Error();return r.json()})
 const rows=await loadingIndex
 if(req!==requestNo||!status.isConnected)return
 ;[ranked,extraMatches]=rankPhotos(rows,v)
 if(queryImage.startsWith("blob:"))URL.revokeObjectURL(queryImage)
 queryImage=tmp;tmp=''
 if(location.hash==='#visual'){limit=30;sort=0;render();scrollTo(0,0)}else location.hash='visual'
 }catch{loadingIndex=null;status.textContent=photoLabels[lang][2]+' · JPG / PNG / WebP'}finally{if(tmp)URL.revokeObjectURL(tmp)}
}
function imageNo(x,p){
 return [...new Set([x.pic,...x.gallery.slice(x.photos.length?0:1).map(sourceImage),...x.photos])].indexOf(sourceImage(p))
}
function textPhoto(x,q){
 if(!q)return ''
 return [x.pic,...x.gallery,...x.photos].find(p=>sourceImage(p).toLowerCase().includes(q.toLowerCase()))||''
}
const searchTerms=new Map()
const normalizeText=s=>s.normalize('NFKC').toLowerCase().replace(/[-_]+/g,' ')
function includesQuery(x,q){
 if(!q)return true
 if(q.includes(x.id)||x.path===q||q.endsWith(x.path))return true
 if(/^\d{9,}$/.test(q))return false
 if(!searchTerms.has(x.idx))searchTerms.set(x.idx,normalizeText([x.title,x.id,x.path,x.category,cats[keys.indexOf(x.category)],...languages.map(([l])=>D[l].titles[x.idx])].join(' ')))
 const terms=searchTerms.get(x.idx)
 return normalizeText(q).split(/\s+/).every(w=>terms.includes(w))||t(cats[keys.indexOf(x.category)]).toLowerCase().includes(q.toLowerCase())||!!textPhoto(x,q)
}
async function similarPhoto(idx,path){
 const status=$('.feedback'),req=++requestNo
 status.textContent=photoLabels[lang][0]+'…'
 try{
 loadingIndex??=fetch('photos.json').then(r=>{if(!r.ok)throw Error();return r.json()})
 const rows=await loadingIndex
 if(req!==requestNo||!status.isConnected)return
 const match=rows.find(([i,p])=>i===idx&&sourceImage(p)===path)||rows.find(([i])=>i===idx)
 ;[ranked,extraMatches]=rankPhotos(rows,match[2])
 if(queryImage.startsWith('blob:'))URL.revokeObjectURL(queryImage)
 queryImage=path
 if(location.hash==='#visual'){limit=30;sort=0;render();scrollTo(0,0)}else location.hash='visual'
 }catch{loadingIndex=null;status.textContent=photoLabels[lang][2]}
}
function searchCard(x,page,q){
 const p=page==='visual'?ranked.find(r=>a[r.idx]===x)?.path:page==='search'?textPhoto(x,q):''
 const photo=p&&!(p===x.gallery[0]&&!x.photos.length)?sourceImage(p):x.pic,idx=p?imageNo(x,p):-1
 return '<article class="card"><a href="'+url(x)+(idx>0?'/'+idx:'')+'"><div class="photo"><img loading="lazy" src="'+photo+'" onerror="this.onerror=null;this.src=\''+x.pic+'\'" alt="'+name(x)+'"></div><span class="name" title="'+name(x)+'">'+name(x)+'</span><span class="price">'+money(x)+'</span></a>'+fav(x)+'<button class="similar" title="'+esc(photoLabels[lang][1])+'" aria-label="'+esc(photoLabels[lang][1])+' · '+name(x)+'" onclick="similarPhoto('+x.idx+',this.parentElement.querySelector(\'img\').getAttribute(\'src\'))">'+icon('camera')+'</button></article>'
}
function visualHeading(){
 return '<div class="matched">'+(queryImage?'<img alt="'+photoLabels[lang][0]+'" src="'+queryImage+'">':'')+'<strong>'+photoLabels[lang][0]+'</strong><button onclick="document.getElementById(\'filePic\').click()">'+photoLabels[lang][2]+'</button></div>'+extraMatches.map(({path})=>{
 if(/^tutorial\/(catalog20|agents20)\.jpg$/.test(path))return '<a class="hit" href="#guide/spreadsheet"><img src="'+path+'" alt="">'+copybook[lang].guide+'</a>'
 const idx=sequence.findIndex(group=>group.some(([i,j])=>path==='tutorial/'+guidePhotos[i][j][0]+'.jpg'))
 if(idx>=0)return '<a class="hit" href="#guide/'+(idx+1)+'"><img src="'+path+'" alt="">'+copybook[lang].guide+' · '+walkLabels[lang][idx]+'</a>'
 const g=agents.find(g=>g.logo===path)
 return '<a class="hit" href="'+(g?new URL(g.template).origin:'#home')+'" target="_blank" rel="noopener"><img src="'+path+'" alt="">'+(g?.name||'LoloBuy')+'</a>'
 }).join('')
}

const shopText={
 "en": [
  "Browse all 11 collections.",
  "Running shoes, trainers and everyday sneakers.",
  "Zip-ups, pullovers and crewneck sweats.",
  "Graphic prints and everyday basics.",
  "Light shells, puffers and denim layers.",
  "Jeans, joggers and casual shorts.",
  "Baseball caps, truckers and beanies.",
  "Bags, belts and finishing touches.",
  "Football and basketball team shirts.",
  "Headphones, earbuds and tech accessories.",
  "Collectibles, toys and everyday extras.",
  "Matching tops and shorts.",
  "Found something you like?",
  "Compare photos and prices in the spreadsheet. Open your pick on LoloBuy to check the size, color and final cost.",
  "Browse finds",
  "Go to LoloBuy"
 ],
 "zh-Hans": [
  "一次浏览全部 11 个商品分类。",
  "跑鞋、板鞋和日常休闲鞋。",
  "拉链卫衣、套头衫和圆领卫衣。",
  "印花短袖和日常基础款。",
  "轻薄冲锋衣、羽绒服和牛仔外套。",
  "牛仔裤、运动长裤和休闲短裤。",
  "棒球帽、网帽和针织帽。",
  "包袋、腰带和穿搭小配件。",
  "足球队服和篮球球衣。",
  "头戴耳机、耳塞和数码配件。",
  "收藏摆件、玩具和日常小物。",
  "搭配好的上衣和短裤。",
  "找到喜欢的商品了吗？",
  "在商品目录里对比图片和价格，选好后前往 LoloBuy 核对尺码、颜色和最终费用。",
  "浏览商品",
  "前往 LoloBuy"
 ],
 "es": [
  "Explora las 11 categorías.",
  "Zapatillas de running y urbanas.",
  "Sudaderas con capucha o cremallera.",
  "Básicas y estampadas.",
  "Plumíferos y chaquetas vaqueras.",
  "Vaqueros, joggers y bermudas.",
  "Gorras y gorros de punto.",
  "Bolsos y cinturones.",
  "Camisetas de fútbol y baloncesto.",
  "Auriculares y accesorios.",
  "Juguetes y coleccionables.",
  "Camiseta y pantalón corto a juego.",
  "¿Algo te gusta?",
  "Compara fotos y precios. Confirma la talla, el color y el total en LoloBuy.",
  "Ver productos",
  "Ir a LoloBuy"
 ],
 "fr": [
  "Parcourez les 11 catégories.",
  "Baskets de ville et de running.",
  "Sweats à capuche ou zippés.",
  "Basiques et imprimés.",
  "Doudounes et vestes en jean.",
  "Jeans, joggings et shorts.",
  "Casquettes et bonnets.",
  "Sacs et ceintures.",
  "Maillots de foot et de basket.",
  "Casques et écouteurs.",
  "Jouets et objets de collection.",
  "Hauts et shorts assortis.",
  "Un coup de cœur ?",
  "Comparez les photos et les prix, puis vérifiez la taille, la couleur et le total sur LoloBuy.",
  "Voir les articles",
  "Ouvrir LoloBuy"
 ],
 "de": [
  "Alle 11 Kategorien entdecken.",
  "Laufschuhe und Sneaker.",
  "Hoodies und Sweatjacken.",
  "Basics und Printshirts.",
  "Daunen- und Jeansjacken.",
  "Jeans, Jogginghosen und Shorts.",
  "Caps und Strickmützen.",
  "Taschen und Gürtel.",
  "Fußball- und Basketballtrikots.",
  "Kopfhörer und Zubehör.",
  "Spielzeug und Sammlerstücke.",
  "Passende Oberteile und Shorts.",
  "Etwas gefunden?",
  "Vergleiche Fotos und Preise. Prüfe Größe, Farbe und Gesamtpreis bei LoloBuy.",
  "Artikel ansehen",
  "Zu LoloBuy"
 ],
 "it": [
  "Esplora le 11 categorie.",
  "Sneakers e scarpe da corsa.",
  "Felpe con cappuccio o zip.",
  "Modelli basic e stampati.",
  "Piumini e giacche di jeans.",
  "Jeans, joggers e shorts.",
  "Cappellini e berretti.",
  "Borse e cinture.",
  "Maglie da calcio e basket.",
  "Cuffie e auricolari.",
  "Giochi e collezionismo.",
  "Maglie e shorts coordinati.",
  "Hai trovato qualcosa?",
  "Confronta foto e prezzi. Verifica taglia, colore e totale su LoloBuy.",
  "Vedi prodotti",
  "Vai su LoloBuy"
 ],
 "pt": [
  "Explore as 11 categorias.",
  "Tênis casuais e de corrida.",
  "Moletons com capuz ou zíper.",
  "Básicas e estampadas.",
  "Jaquetas jeans e acolchoadas.",
  "Jeans, joggers e bermudas.",
  "Bonés e gorros.",
  "Bolsas e cintos.",
  "Camisas de futebol e basquete.",
  "Fones e acessórios.",
  "Brinquedos e colecionáveis.",
  "Camisetas e shorts combinando.",
  "Gostou de algo?",
  "Compare fotos e preços. Confira tamanho, cor e total na LoloBuy.",
  "Ver produtos",
  "Ir à LoloBuy"
 ],
 "ru": [
  "Все 11 категорий.",
  "Кеды и беговые кроссовки.",
  "Худи и свитшоты.",
  "Базовые модели и принты.",
  "Пуховики и джинсовки.",
  "Джинсы, джоггеры и шорты.",
  "Кепки и вязаные шапки.",
  "Сумки и ремни.",
  "Футбольные и баскетбольные майки.",
  "Наушники и аксессуары.",
  "Игрушки и фигурки.",
  "Комплекты с шортами.",
  "Нашли что-то интересное?",
  "Сравните фото и цены. Уточните размер, цвет и сумму на LoloBuy.",
  "К товарам",
  "На LoloBuy"
 ],
 "ja": [
  "全11カテゴリーを一覧で表示。",
  "ランニングシューズやスニーカー。",
  "パーカーやスウェット。",
  "無地やプリントのTシャツ。",
  "ダウンやデニムジャケット。",
  "ジーンズやショートパンツ。",
  "キャップやニット帽。",
  "バッグやベルト。",
  "サッカーやバスケのユニフォーム。",
  "ヘッドホンやイヤホン。",
  "おもちゃやコレクション雑貨。",
  "上下おそろいのショートパンツセット。",
  "お気に入りは見つかりましたか？",
  "写真と価格を比較し、LoloBuyでサイズ、色、合計金額を確認しましょう。",
  "商品を見る",
  "LoloBuyへ"
 ],
 "ko": [
  "전체 11개 카테고리 보기.",
  "러닝화와 스니커즈.",
  "후드 집업과 맨투맨.",
  "기본 티와 그래픽 티.",
  "패딩과 데님 재킷.",
  "청바지, 조거 팬츠와 반바지.",
  "볼캡과 비니.",
  "가방과 벨트.",
  "축구 및 농구 유니폼.",
  "헤드폰과 이어폰.",
  "장난감과 수집품.",
  "상의와 반바지 세트.",
  "마음에 드는 상품을 찾으셨나요?",
  "사진과 가격을 비교하고 LoloBuy에서 사이즈, 색상과 총액을 확인하세요.",
  "상품 보기",
  "LoloBuy로 이동"
 ],
 "ar": [
  "تصفح جميع الفئات الـ١١.",
  "أحذية الجري والأحذية اليومية.",
  "سترات بغطاء رأس أو سحاب.",
  "قمصان سادة ومطبوعة.",
  "سترات جينز وسترات مبطنة.",
  "جينز وسراويل رياضية وشورتات.",
  "قبعات رياضية وصوفية.",
  "حقائب وأحزمة.",
  "قمصان كرة القدم والسلة.",
  "سماعات وملحقات.",
  "ألعاب ومقتنيات.",
  "قمصان وشورتات متناسقة.",
  "هل وجدت ما يعجبك؟",
  "قارن الصور والأسعار وتحقق من المقاس واللون والتكلفة النهائية على LoloBuy.",
  "تصفح المنتجات",
  "انتقل إلى LoloBuy"
 ],
 "tr": [
  "11 kategoriyi keşfet.",
  "Koşu ve günlük spor ayakkabıları.",
  "Kapüşonlu ve fermuarlı üstler.",
  "Düz ve baskılı tişörtler.",
  "Şişme ve kot ceketler.",
  "Kot, eşofman ve şortlar.",
  "Şapka ve bereler.",
  "Çanta ve kemerler.",
  "Futbol ve basketbol formaları.",
  "Kulaklıklar ve aksesuarlar.",
  "Oyuncaklar ve koleksiyon ürünleri.",
  "Uyumlu üst ve şortlar.",
  "Beğendiğin bir şey var mı?",
  "Fotoğrafları ve fiyatları karşılaştır. LoloBuy’da bedeni, rengi ve toplamı kontrol et.",
  "Ürünlere göz at",
  "LoloBuy’a git"
 ],
 "pl": [
  "Zobacz 11 kategorii.",
  "Buty do biegania i sneakersy.",
  "Bluzy z kapturem lub zamkiem.",
  "Gładkie i z nadrukiem.",
  "Kurtki puchowe i jeansowe.",
  "Jeansy, joggery i szorty.",
  "Czapki z daszkiem i zimowe.",
  "Torby i paski.",
  "Koszulki piłkarskie i koszykarskie.",
  "Słuchawki i akcesoria.",
  "Zabawki i figurki.",
  "Komplety z szortami.",
  "Coś Ci się podoba?",
  "Porównaj zdjęcia i ceny. Sprawdź rozmiar, kolor i kwotę na LoloBuy.",
  "Zobacz produkty",
  "Otwórz LoloBuy"
 ],
 "nl": [
  "Bekijk alle 11 categorieën.",
  "Hardloopschoenen en sneakers.",
  "Hoodies en vesten.",
  "Basics en prints.",
  "Dons- en spijkerjassen.",
  "Jeans, joggers en shorts.",
  "Petten en mutsen.",
  "Tassen en riemen.",
  "Voetbal- en basketbalshirts.",
  "Koptelefoons en oordopjes.",
  "Speelgoed en verzamelitems.",
  "Bijpassende tops en shorts.",
  "Iets gevonden?",
  "Vergelijk foto’s en prijzen. Controleer maat, kleur en totaal op LoloBuy.",
  "Bekijk producten",
  "Naar LoloBuy"
 ],
 "sv": [
  "Se alla 11 kategorier.",
  "Löparskor och sneakers.",
  "Huvtröjor och collegetröjor.",
  "Basplagg och tryck.",
  "Dun- och jeansjackor.",
  "Jeans, mjukisbyxor och shorts.",
  "Kepsar och mössor.",
  "Väskor och bälten.",
  "Fotbolls- och baskettröjor.",
  "Hörlurar och tillbehör.",
  "Leksaker och samlarobjekt.",
  "Matchande toppar och shorts.",
  "Hittat något?",
  "Jämför bilder och priser. Kontrollera storlek, färg och totalpris på LoloBuy.",
  "Se produkter",
  "Till LoloBuy"
 ],
 "da": [
  "Se alle 11 kategorier.",
  "Løbesko og sneakers.",
  "Hættetrøjer og sweatshirts.",
  "Basis og print.",
  "Dun- og denimjakker.",
  "Jeans, joggingbukser og shorts.",
  "Kasketter og huer.",
  "Tasker og bælter.",
  "Fodbold- og basketballtrøjer.",
  "Høretelefoner og tilbehør.",
  "Legetøj og samleobjekter.",
  "Matchende toppe og shorts.",
  "Fundet noget?",
  "Sammenlign billeder og priser. Tjek størrelse, farve og totalpris på LoloBuy.",
  "Se produkter",
  "Til LoloBuy"
 ],
 "fi": [
  "Kaikki 11 kategoriaa.",
  "Juoksukengät ja tennarit.",
  "Hupparit ja collegepaidat.",
  "Yksiväriset ja kuviolliset paidat.",
  "Untuva- ja farkkutakit.",
  "Farkut, verkkarit ja shortsit.",
  "Lippikset ja pipot.",
  "Laukut ja vyöt.",
  "Jalkapallo- ja koripallopaidat.",
  "Kuulokkeet ja tarvikkeet.",
  "Lelut ja keräilyesineet.",
  "Yhteensopivat paidat ja shortsit.",
  "Löysitkö jotain?",
  "Vertaa kuvia ja hintoja. Tarkista koko, väri ja kokonaishinta LoloBuyssa.",
  "Katso tuotteita",
  "Avaa LoloBuy"
 ],
 "no": [
  "Se alle 11 kategorier.",
  "Løpesko og sneakers.",
  "Hettegensere og gensere.",
  "Basisplagg og trykk.",
  "Dun- og denimjakker.",
  "Jeans, joggebukser og shorts.",
  "Capser og luer.",
  "Vesker og belter.",
  "Fotball- og basketdrakter.",
  "Hodetelefoner og tilbehør.",
  "Leker og samleobjekter.",
  "Matchende topper og shorts.",
  "Fant du noe?",
  "Sammenlign bilder og priser. Sjekk størrelse, farge og totalpris på LoloBuy.",
  "Se produkter",
  "Til LoloBuy"
 ],
 "hu": [
  "Mind a 11 kategória.",
  "Futócipők és sportcipők.",
  "Kapucnis és cipzáras felsők.",
  "Egyszínű és mintás pólók.",
  "Pufi- és farmerdzsekik.",
  "Farmer, melegítő és rövidnadrág.",
  "Sapkák és kötött sapkák.",
  "Táskák és övek.",
  "Foci- és kosármezek.",
  "Fejhallgatók és fülhallgatók.",
  "Játékok és figurák.",
  "Összeillő felsők és rövidnadrágok.",
  "Találtál valamit?",
  "Hasonlítsd össze a képeket és árakat. Ellenőrizd a méretet, színt és végösszeget a LoloBuy oldalán.",
  "Termékek",
  "LoloBuy megnyitása"
 ],
 "ro": [
  "Vezi toate cele 11 categorii.",
  "Pantofi sport și de alergare.",
  "Hanorace cu glugă sau fermoar.",
  "Tricouri simple și imprimate.",
  "Geci matlasate și din denim.",
  "Blugi, pantaloni sport și scurți.",
  "Șepci și căciuli.",
  "Genți și curele.",
  "Tricouri de fotbal și baschet.",
  "Căști și accesorii.",
  "Jucării și figurine.",
  "Seturi cu pantaloni scurți.",
  "Ai găsit ceva?",
  "Compară pozele și prețurile. Verifică mărimea, culoarea și totalul pe LoloBuy.",
  "Vezi produse",
  "Deschide LoloBuy"
 ],
 "cs": [
  "Všech 11 kategorií.",
  "Běžecké boty a tenisky.",
  "Mikiny s kapucí nebo zipem.",
  "Jednobarevná i s potiskem.",
  "Péřové a džínové bundy.",
  "Džíny, tepláky a šortky.",
  "Kšiltovky a čepice.",
  "Tašky a pásky.",
  "Fotbalové a basketbalové dresy.",
  "Sluchátka a příslušenství.",
  "Hračky a figurky.",
  "Sladěná trička a šortky.",
  "Něco vás zaujalo?",
  "Porovnejte fotky a ceny. Na LoloBuy ověřte velikost, barvu a celkovou cenu.",
  "Zobrazit zboží",
  "Přejít na LoloBuy"
 ],
 "uk": [
  "Усі 11 категорій.",
  "Кеди та бігові кросівки.",
  "Худі та світшоти.",
  "Однотонні й з принтами.",
  "Пуховики та джинсовки.",
  "Джинси, джогери та шорти.",
  "Кепки й в’язані шапки.",
  "Сумки та ремені.",
  "Футбольні та баскетбольні майки.",
  "Навушники й аксесуари.",
  "Іграшки та фігурки.",
  "Комплекти із шортами.",
  "Щось сподобалося?",
  "Порівняйте фото й ціни. Перевірте розмір, колір і суму на LoloBuy.",
  "До товарів",
  "До LoloBuy"
 ]
}
function shopBanner(item){
 const target=item?loloLink(item):'https://www.lolobuy.com/index'
 const [title,desc,browse,go]=shopText[lang].slice(12)
 const paw='<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="5"><ellipse cx="11" cy="26" rx="6" ry="8"/><ellipse cx="24" cy="13" rx="6" ry="8"/><ellipse cx="40" cy="13" rx="6" ry="8"/><ellipse cx="53" cy="26" rx="6" ry="8"/><path d="M14 43Q32 9 50 43C57 56 48 62 38 57Q32 53 26 57C16 62 7 56 14 43Z"/></svg>'
 return '<section class="shopBanner">'+paw.repeat(4)+'<h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p><div><a href="#catalog">'+esc(browse)+'</a><a href="'+esc(target)+'" target="_blank" rel="sponsored noreferrer noopener" >'+esc(go)+' ↗</a></div></section>'
}

// Two-part shopping guide
const fieldCopy={
 en:{
 title:'The <span>LoloBuy Spreadsheet</span> guide',
 intro:'Use the spreadsheet to find a listing and compare photos. Then follow the same item through LoloBuy, from the first payment to delivery.',
 tabs:['Using the spreadsheet','Ordering with LoloBuy','QC checklist'],
 summary:'A listing price covers the item. Check the seller’s domestic delivery fee before paying, then estimate international shipping once you know the packed size and weight.',
 stats:['Catalog listings','Listings with warehouse photos','Warehouse photos'],
 heads:['Find a product and follow it home','How LoloBuy handles your order','Check your warehouse photos','More shopping guides'],
 stages:['Ordering and payment','Warehouse and inspection','Shipping and delivery'],
 flow:[
 ['Search for a hoodie','Type “hoodie” in the search box. For this example, open Embroidered Full Zip Hoodie.','Use the camera to find a similar item.|Try a category or sort by price.|Enter 7869178109 to go straight to this listing.'],
 ['Check the listing','The main photo is only one view. Open the thumbnails to inspect the zip, pockets and label before you choose a size.','Match the Weidian number to the seller’s link.|Check the currency next to the language menu.|Save the item with the heart.'],
 ['Send the link to LoloBuy','Copy the seller link first, then use the orange LoloBuy button. If you want to compare other agents, open the menu below it.','Keep the seller page open for reference.|The other platforms menu scrolls vertically.|Check the destination and delivery options.'],
 ['Confirm the purchase details','If you see a manual form, paste the product name and exact options. A prefilled ¥1 is a placeholder. Check the seller’s price before paying.','Check the color, size and quantity.|Enter the unit price in yuan.|Review domestic delivery and the order total.'],
 ['Follow the domestic shipment','Find the purchase in Orders. The seller sends it to the warehouse first. This part of the journey uses the purchase order number.','Check your account and date filter.|Look for the seller’s dispatch update.|Wait for warehouse intake before packing.'],
 ['Inspect the item that arrived','The sweater shown here is an example from an earlier order. Review the photos for your own order in Warehouse.','Compare the size tag and color.|Check the seams and any loose parts.|Ask for another angle if a detail is hidden.'],
 ['Compare shipping quotes','Choose a destination and enter the packed weight in grams. The 1,000 g shown here is an example. Replace it with your parcel data.','Include the outer box dimensions.|Compare delivery windows and weight rules.|Check restrictions for every item.'],
 ['Build your parcel','Select the items you have inspected in Warehouse. Check whether one combined box costs less than separate parcels.','Review packing options and the final weight.|Check your address and postal code.|Save the international parcel number.'],
 ['Track delivery and check the contents','Open Parcels or My package. Use the parcel number to follow the carrier and compare the delivered contents with your order.','Inspect the box before discarding it.|Photograph damage or missing pieces.|Use the parcel record to ask for help.']
 ],
 checks:['Match the item','Check the color','Read the size tag','Confirm measurements','Inspect the seams','Test visible fasteners','Look for surface damage','Count the pieces','Check included accessories','Match packaging labels'],
 tips:['Compare front and back with the exact seller listing.','Use two angles to account for warehouse lighting.','Compare the printed size with the option you paid for.','Ask for a tape photo if the sleeve or insole length matters.','Zoom in on hems, corners and loose threads.','Check the alignment of zips, buttons and clasps.','Look closely for scratches, stains and glue marks.','Check pairs and multi-item sets against the order.','Look for any straps, laces or spare parts promised.','For a sealed box, compare its model code with the order.'],
 checkIntro:'Tick each line as you inspect one order. Your progress stays in this browser. Reset it for the next item.',
 reset:'Reset checklist',hint:'If something is unclear, ask for a close-up before shipping. Ticking a box here does not approve an order on LoloBuy.'
 },
 'zh-Hans':{
 title:'<span>LoloBuy Spreadsheet</span> 购物指南',
 intro:'先在商品表里搜索、比价、查看实拍图，再跟着同一件商品到 LoloBuy 下单、验货和寄送。',
 tabs:['如何使用商品表','如何在 LoloBuy 下单','验货清单'],
 summary:'商品表展示的是商品价格。下单前核对卖家收取的国内运费，入仓后再根据打包重量和体积估算国际运费。',
 stats:['商品记录','有验货图的商品','仓库验货照片'],
 heads:['从选品到收货的九个步骤','LoloBuy 代购流程','逐项核对仓库验货图','更多购物指南'],
 stages:['下单与付款','入库与验货','国际运输与签收'],
 flow:[
 ['搜索一件连帽衫','搜索框输入 hoodie，打开示例中的刺绣全拉链连帽衫。','点相机可用图片找相似款。|按分类筛选或按价格排序。|输入编号 7869178109 可直接打开商品。'],
 ['核对商品详情','点主图下方的缩略图，查看拉链、口袋和衣标，再选择尺码。','核对微店编号与卖家链接。|检查语言菜单旁的币种。|点爱心保存商品。'],
 ['把商品链接交给 LoloBuy','先复制卖家链接，再点橙色的 LoloBuy 购买按钮。需要比较代购平台时，点下方的其他代购平台。','保留卖家原页面，方便核对。|上下滑动查看其他平台。|确认平台支持你的收货地区。'],
 ['确认下单信息','如果出现手动填单页，按卖家原文填写品名与规格。表格里的 1 元是默认值，付款前请核对真实售价。','核对颜色、尺码和数量。|按人民币填写所选规格的单价。|检查国内运费和付款合计。'],
 ['跟踪国内物流','打开 Orders 查找采购订单。卖家先把商品寄往仓库，这一程使用采购订单号查询。','确认账号和日期筛选范围。|查看卖家是否发货。|等待仓库签收入库。'],
 ['检查入库实物','图中是历史订单的毛衣验货示例。打开 Warehouse 对照自己订单里的实拍图。','比对尺码标签和颜色。|查看接缝与配件是否完好。|看不清的位置请先申请补拍。'],
 ['对比国际运费','选择目的地，按克填写打包重量。截图中的 1,000 克只是演示，请替换成包裹实际数据。','填写外包装长宽高。|比较时效和计费规则。|核对每件商品的线路限制。'],
 ['合并包裹并提交寄送','在仓库勾选已验货商品，分别比较合箱和分箱的费用。','确认包装服务与最终重量。|核对收件人、地址和邮编。|保存国际包裹号。'],
 ['跟踪物流与签收','进入 Parcels 或 My package，用包裹号查看承运商动态。收到后先对照订单清点商品。','拆箱前检查包装状态。|破损或缺件请拍照留证。|从对应包裹记录申请售后。']
 ],
 checks:['商品款式','颜色','尺码标','实际尺寸','缝线与接缝','拉链与扣件','表面瑕疵','商品数量','配件','包装标签'],
 tips:['对照卖家原图检查正面和背面。','查看不同角度的照片，排除灯光造成的色差。','核对衣标或鞋标与所选规格。','袖长或鞋垫长度很重要时，请申请带尺照片。','放大查看下摆、边角和线头。','查看拉链、纽扣、搭扣是否对齐。','查看划痕、污渍和溢胶。','成双或成套的商品要逐件清点。','按商品说明核对背带、鞋带和备用件。','密封包装可先核对外箱型号和条码。'],
 checkIntro:'每次检查一件商品，核对后逐项打勾。进度保存在当前浏览器中，换商品时可以重置。',
 reset:'重置清单',hint:'看不清的地方，请在发货前申请补拍。在这里勾选不会替你向 LoloBuy 确认验货。'
 }}

const qcWords=Object.fromEntries(`es|Lista de control|Reiniciar|Modelo|Color|Talla|Medidas|Costuras|Cierres|Defectos|Cantidad|Accesorios|Embalaje
fr|Liste de contrôle|Réinitialiser|Modèle|Couleur|Taille|Mesures|Coutures|Fermetures|Défauts|Quantité|Accessoires|Emballage
de|Prüfliste|Zurücksetzen|Modell|Farbe|Größe|Maße|Nähte|Verschlüsse|Mängel|Anzahl|Zubehör|Verpackung
it|Lista di controllo|Azzera|Modello|Colore|Taglia|Misure|Cuciture|Chiusure|Difetti|Quantità|Accessori|Imballaggio
pt|Lista de verificação|Reiniciar|Modelo|Cor|Tamanho|Medidas|Costuras|Fechos|Defeitos|Quantidade|Acessórios|Embalagem
ru|Проверка товара|Сбросить|Модель|Цвет|Размер|Замеры|Швы|Застёжки|Дефекты|Количество|Аксессуары|Упаковка
ja|検品リスト|リセット|型番|色|サイズ表示|寸法|縫い目|留め具|傷や汚れ|数量|付属品|包装
ko|검수 목록|초기화|모델|색상|사이즈|실측|봉제선|잠금장치|하자|수량|구성품|포장
ar|قائمة الفحص|إعادة ضبط|الطراز|اللون|المقاس|الأبعاد|الخياطة|الأزرار|العيوب|الكمية|الملحقات|التغليف
tr|Kontrol listesi|Sıfırla|Model|Renk|Beden|Ölçüler|Dikişler|Fermuar|Kusurlar|Adet|Aksesuarlar|Ambalaj
pl|Lista kontrolna|Wyczyść|Model|Kolor|Rozmiar|Wymiary|Szwy|Zapięcia|Wady|Liczba sztuk|Akcesoria|Opakowanie
nl|Controlelijst|Wissen|Model|Kleur|Maat|Afmetingen|Naden|Sluitingen|Gebreken|Aantal|Accessoires|Verpakking
sv|Checklista|Återställ|Modell|Färg|Storlek|Mått|Sömmar|Spännen|Fel|Antal|Tillbehör|Förpackning
da|Tjekliste|Nulstil|Model|Farve|Størrelse|Mål|Sømme|Lukninger|Fejl|Antal|Tilbehør|Emballage
fi|Tarkistuslista|Tyhjennä|Malli|Väri|Koko|Mitat|Saumat|Kiinnikkeet|Virheet|Määrä|Tarvikkeet|Pakkaus
no|Sjekkliste|Nullstill|Modell|Farge|Størrelse|Mål|Sømmer|Spenner|Feil|Antall|Tilbehør|Emballasje
hu|Ellenőrzőlista|Törlés|Modell|Szín|Méret|Méretek|Varratok|Cipzár|Hibák|Mennyiség|Tartozékok|Csomagolás
ro|Listă de verificare|Resetare|Model|Culoare|Mărime|Dimensiuni|Cusături|Fermoare|Defecte|Cantitate|Accesorii|Ambalaj
cs|Kontrolní seznam|Vymazat|Model|Barva|Velikost|Rozměry|Švy|Zapínání|Vady|Počet|Příslušenství|Obal
uk|Перевірка товару|Скинути|Модель|Колір|Розмір|Виміри|Шви|Застібки|Дефекти|Кількість|Аксесуари|Упаковка`.split('\n').map(r=>{const [key,...v]=r.split('|');return [key,v]}))
function fieldLanguage(){
 if(fieldCopy[lang])return fieldCopy[lang]
 const [check,reset,...checks]=qcWords[lang],w=walkLabels[lang],b=copybook[lang],tabs=[t('Spreadsheet'),t('Buy on Pikobuy'),check]
 return {title:'<span>LoloBuy Spreadsheet</span> '+b.guide,intro:guideInvites[lang][1],tabs,summary:reasons[lang][4]+' '+reasons[lang][6],stats:[t('Spreadsheet'),w[7],t('QC photos')],heads:[...tabs,b.guide],stages:[w[5],w[7],w[11]],flow:[0,1,2,3,6,7,8,10,11].map((n,i)=>{
 const [k,j]=sequence[n][0]
 return [i===2?t('Other shopping agents'):w[n],lesson(k)[j+2],'']
 }),checks,reset,checkIntro:reasons[lang][4],hint:b.note,tips:[]}
}
function checkStatus(clear=false){
 const boxes=Array.from(document.querySelectorAll('#qcList input'))
 if(clear)boxes.forEach(el=>el.checked=false)
 const n=boxes.filter(el=>el.checked).length
 $('#qcList progress').value=n
 $('#qcList output').textContent=n+' / '+boxes.length
 try{store.loloGuideQC=boxes.map(el=>Number(el.checked)).join('')}catch{}
}
function renderFieldGuide(){
 const c=fieldLanguage(),w=walkLabels[lang],b=copybook[lang],savedQC=store.loloGuideQC||''
 const routes=['spreadsheet','agent','checklist']
 const pics=[[[0,0],[0,1]],[[1,0]],[[1,1]],[[2,0],[2,1],[3,0]],[[3,1],[4,0]],[[4,1]],[[5,0],[5,1]],[[6,0],[6,1]],[[6,2]]]
 const counts=[a.length,a.filter(x=>x.photos.length).length,a.reduce((n,x)=>n+x.photos.length,0)]
 const progress=c.checks.filter((_,i)=>savedQC[i]==='1').length
 const chapter=(n)=>`<div class="chapterHead"><b>0${n+1}　·　${esc(c.tabs[n])}</b><h2>${esc(c.heads[n])}</h2></div>`
 const order=[0,3,5,6,7,8,9,10,11]
 const stageTexts=[[1,3],[2,2],[3,2],[3,3],[4,3],[5,2],[5,3],[6,2],[6,4]]
 const linkSet=[0,1,2,2,3,4,5,4,6]
 const more=[1,2,3,4,5,0].map(n=>[topics[n],topic(n)[1]])
 document.title=b.guide+' | LoloBuy Spreadsheet Finds'
 return `<article class="fieldGuide">
 <div class="fieldLead"><div class="fieldWrap">
 <div class="fieldCrumb"><a href="#home">${t('Home')}</a>　›　${b.guide}</div>
 <b class="fieldPill">${icon('grid')} ${b.guide}</b>
 <h1>${c.title}</h1><p>${esc(c.intro)}</p>
 <div class="fieldNav">${routes.map((r,i)=>`<a href="#guide/${r}"><b>${i+1}</b>${esc(c.tabs[i])}</a>`).join('')}</div>
 </div></div>
 <div class="fieldWrap">
 <p class="guideNote">${esc(c.summary)}</p>
 <div class="fieldStats">${counts.map((v,i)=>`<a href="${['#catalog','#qc','#product/7528935415'][i]}"><strong>${v.toLocaleString(lang)}</strong>${esc(c.stats[i])}</a>`).join('')}</div>
 <a class="guideHeroPhoto" href="#catalog"><img src="tutorial/catalog20.jpg" width="1365" height="670" alt="LoloBuy Spreadsheet Finds"><span>${t('Browse products')} ↗</span></a>
 <section id="field-spreadsheet">${chapter(0)}
 ${c.flow.map(([title,body,tips],i)=>`<div class="fieldRow">
 <div><b class="fieldNo">${i+1}</b><h3>${esc(title)}</h3><p>${esc(body)}</p>
 ${tips?'<ul>'+tips.split('|').map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>':''}
 <div class="fieldLinks">${pathLink(linkSet[i])}${i===5?'<a href="#guide/checklist">'+c.tabs[2]+' →</a>':''}</div></div>
 <div class="fieldShots">${i===2?'<button class="agentScreen" onclick="zoom(this.firstChild.src)"><img loading="lazy" src="tutorial/agents20.jpg" width="670" height="590" alt="'+t('Other shopping agents')+'"></button>':''}${pics[i].map(([k,j])=>pic(k,j)).join('')}</div></div>`).join('')}
 </section></div>
 <section class="agentProcess" id="field-agent"><div class="fieldWrap">${chapter(1)}
 ${c.stages.map((title,j)=>`<div class="fieldStage"><b>${'ABC'[j]}</b><h3>${esc(title)}</h3></div><div class="agentSteps">${order.map((n,i)=>{
 if((i<4?0:i<6?1:2)!==j)return ''
 const [k,m]=stageTexts[i]
 return `<a href="#guide/${n+1}"><b class="fieldNo">${i+1}</b><h4>${esc(w[n])} ↗</h4><p>${esc(lesson(k)[m])}</p></a>`
 }).join('')}</div>`).join('')}
 <div class="fieldNav"><a href="${officialGuide}" ${out}>LoloBuy.com · ${b.guide} ↗</a><a href="#guide/1">${b.guide} · 01–12 →</a></div></div></section>
 <section id="field-checklist">${chapter(2)}
 <div id="qcList"><div class="meter"><progress max="${c.checks.length}" value="${progress}" aria-label="${c.tabs[2]}"></progress><output aria-live="polite">${progress} / ${c.checks.length}</output></div>
 <p>${esc(c.checkIntro)}</p>
 ${c.checks.map((v,i)=>`<label><input type="checkbox" onchange="checkStatus()" ${savedQC[i]==='1'?'checked':''}><span><strong>${esc(v)}</strong>${c.tips[i]?'<small>'+esc(c.tips[i])+'</small>':''}</span></label>`).join('')}
 <div class="fieldLinks"><a href="#qc">${t('QC photos')} →</a><button type="button" onclick="checkStatus(true)">↺ ${esc(c.reset)}</button></div>
 <p class="guideNote">${esc(c.hint)}</p></div></section>
 <section class="fieldWrap fieldMore"><h2>${esc(c.heads[3])}</h2><div>${more.map(([id,title])=>`<a href="#guide/${id}">${esc(title)} <span>→</span></a>`).join('')}</div><div class="fieldNav"><a href="#faq">${b.faq} →</a><a href="#catalog">${t('Spreadsheet')} →</a></div></section>
 </article>`
}

