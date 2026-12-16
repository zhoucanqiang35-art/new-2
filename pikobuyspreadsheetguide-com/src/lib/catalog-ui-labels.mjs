const keys = [
  'Browse all products','Products with item IDs','Brand filters','Popular product types','Price ranges',
  'All collections','Browse by brand','All brands','All categories','Budget','Any price','Sort by',
  'Catalog order','Newest','Most viewed','Price low to high','Price high to low','Shopping tools',
  'Join PikoBuy','Link converter','Official shipping estimate','Sizing guide','Saved products',
  'Other shopping agents','Warehouse QC photos',
];

const rows = {
  'zh-Hans':'浏览所有商品|有编号商品|品牌筛选|热门款型|价格区间|所有集合|按品牌浏览|全部品牌|全部分类|预算|不限价格|排序|目录顺序|最新|浏览最多|价格从低到高|价格从高到低|购物工具|注册 PikoBuy|链接转换|官方运费估算|尺码指南|已收藏商品|其他代购平台|仓库验货图',
  es:'Ver todos los productos|Productos con ID|Filtros de marca|Tipos de producto populares|Rangos de precios|Todas las colecciones|Explorar por marca|Todas las marcas|Todas las categorías|Presupuesto|Cualquier precio|Ordenar por|Orden del catálogo|Más recientes|Más vistos|Precio de menor a mayor|Precio de mayor a menor|Herramientas de compra|Registrarse en PikoBuy|Conversor de enlaces|Estimación oficial de envío|Guía de tallas|Productos guardados|Otros agentes de compra|Fotos de control de calidad',
  fr:'Voir tous les produits|Produits avec identifiant|Filtres de marque|Types de produits populaires|Tranches de prix|Toutes les collections|Parcourir par marque|Toutes les marques|Toutes les catégories|Budget|Tous les prix|Trier par|Ordre du catalogue|Les plus récents|Les plus consultés|Prix croissant|Prix décroissant|Outils d’achat|S’inscrire sur PikoBuy|Convertisseur de liens|Estimation officielle de livraison|Guide des tailles|Produits enregistrés|Autres agents d’achat|Photos de contrôle en entrepôt',
  de:'Alle Produkte ansehen|Produkte mit Artikel-ID|Markenfilter|Beliebte Produkttypen|Preisspannen|Alle Kollektionen|Nach Marke durchsuchen|Alle Marken|Alle Kategorien|Budget|Alle Preise|Sortieren nach|Katalogreihenfolge|Neueste|Meistgesehen|Niedrigster Preis zuerst|Höchster Preis zuerst|Einkaufshilfen|Bei PikoBuy registrieren|Link-Konverter|Offizielle Versandkostenschätzung|Größenratgeber|Gespeicherte Produkte|Andere Einkaufsagenten|QC-Fotos aus dem Lager',
  it:'Sfoglia tutti i prodotti|Prodotti con ID|Filtri per marchio|Tipi di prodotto popolari|Fasce di prezzo|Tutte le collezioni|Sfoglia per marchio|Tutti i marchi|Tutte le categorie|Budget|Qualsiasi prezzo|Ordina per|Ordine del catalogo|Più recenti|Più visti|Prezzo crescente|Prezzo decrescente|Strumenti per gli acquisti|Iscriviti a PikoBuy|Convertitore di link|Stima ufficiale di spedizione|Guida alle taglie|Prodotti salvati|Altri agenti di acquisto|Foto di controllo in magazzino',
  pt:'Ver todos os produtos|Produtos com ID|Filtros de marca|Tipos de produto populares|Faixas de preço|Todas as coleções|Navegar por marca|Todas as marcas|Todas as categorias|Orçamento|Qualquer preço|Ordenar por|Ordem do catálogo|Mais recentes|Mais vistos|Preço do menor ao maior|Preço do maior ao menor|Ferramentas de compra|Cadastrar-se no PikoBuy|Conversor de links|Estimativa oficial de frete|Guia de tamanhos|Produtos salvos|Outros agentes de compra|Fotos de inspeção do armazém',
  ru:'Смотреть все товары|Товары с ID|Фильтры по брендам|Популярные типы товаров|Ценовые диапазоны|Все подборки|Просмотр по бренду|Все бренды|Все категории|Бюджет|Любая цена|Сортировка|Порядок в каталоге|Сначала новые|Самые просматриваемые|По возрастанию цены|По убыванию цены|Инструменты для покупок|Регистрация в PikoBuy|Конвертер ссылок|Официальный расчёт доставки|Таблица размеров|Сохранённые товары|Другие посредники|Фото проверки на складе',
  ja:'すべての商品を見る|商品ID付き商品|ブランドフィルター|人気の商品タイプ|価格帯|すべてのコレクション|ブランド別に見る|すべてのブランド|すべてのカテゴリ|予算|価格指定なし|並べ替え|掲載順|新着順|閲覧数順|価格の安い順|価格の高い順|購入ツール|PikoBuyに登録|リンク変換|公式送料見積もり|サイズガイド|保存した商品|他の購入代行サービス|倉庫の検品写真',
  ko:'모든 상품 보기|상품 ID가 있는 상품|브랜드 필터|인기 상품 유형|가격대|모든 컬렉션|브랜드별로 보기|모든 브랜드|모든 카테고리|예산|모든 가격|정렬 기준|카탈로그 순서|최신순|조회수순|낮은 가격순|높은 가격순|쇼핑 도구|PikoBuy 가입|링크 변환기|공식 배송비 견적|사이즈 가이드|저장한 상품|기타 구매대행 업체|창고 검수 사진',
  ar:'تصفح جميع المنتجات|منتجات بأرقام تعريفية|فلاتر العلامات التجارية|أنواع المنتجات الشائعة|نطاقات الأسعار|جميع المجموعات|تصفح حسب العلامة التجارية|جميع العلامات التجارية|جميع الفئات|الميزانية|أي سعر|الترتيب حسب|ترتيب الكتالوج|الأحدث|الأكثر مشاهدة|السعر من الأقل إلى الأعلى|السعر من الأعلى إلى الأقل|أدوات التسوق|التسجيل في PikoBuy|محول الروابط|تقدير الشحن الرسمي|دليل المقاسات|المنتجات المحفوظة|وكلاء شراء آخرون|صور فحص المستودع',
  tr:'Tüm ürünleri göster|Ürün numaralı ürünler|Marka filtreleri|Popüler ürün türleri|Fiyat aralıkları|Tüm koleksiyonlar|Markaya göre göz at|Tüm markalar|Tüm kategoriler|Bütçe|Tüm fiyatlar|Sırala|Katalog sırası|En yeni|En çok görüntülenenler|En düşük fiyat|En yüksek fiyat|Alışveriş araçları|PikoBuy’a kaydol|Bağlantı dönüştürücü|Resmî kargo tahmini|Beden rehberi|Kaydedilen ürünler|Diğer alışveriş aracıları|Depo kontrol fotoğrafları',
  pl:'Przeglądaj wszystkie produkty|Produkty z identyfikatorem|Filtry marek|Popularne rodzaje produktów|Przedziały cenowe|Wszystkie kolekcje|Przeglądaj według marki|Wszystkie marki|Wszystkie kategorie|Budżet|Dowolna cena|Sortuj według|Kolejność katalogowa|Najnowsze|Najczęściej oglądane|Cena rosnąco|Cena malejąco|Narzędzia zakupowe|Zarejestruj się w PikoBuy|Konwerter linków|Oficjalne oszacowanie wysyłki|Poradnik rozmiarów|Zapisane produkty|Inni pośrednicy zakupowi|Zdjęcia kontroli w magazynie',
  nl:'Alle producten bekijken|Producten met artikel-ID|Merkfilters|Populaire producttypen|Prijsklassen|Alle collecties|Bladeren per merk|Alle merken|Alle categorieën|Budget|Elke prijs|Sorteren op|Catalogusvolgorde|Nieuwste|Meest bekeken|Prijs laag naar hoog|Prijs hoog naar laag|Winkelhulpmiddelen|Registreren bij PikoBuy|Linkconverter|Officiële verzendschatting|Maatgids|Opgeslagen producten|Andere aankoopagenten|Magazijnfoto’s voor kwaliteitscontrole',
  sv:'Visa alla produkter|Produkter med artikel-ID|Varumärkesfilter|Populära produkttyper|Prisintervall|Alla kollektioner|Bläddra efter varumärke|Alla varumärken|Alla kategorier|Budget|Alla priser|Sortera efter|Katalogordning|Senaste|Mest visade|Pris stigande|Pris fallande|Shoppingverktyg|Registrera dig hos PikoBuy|Länkomvandlare|Officiell fraktuppskattning|Storleksguide|Sparade produkter|Andra inköpsagenter|Kontrollbilder från lagret',
  da:'Se alle produkter|Produkter med varenummer|Mærkefiltre|Populære produkttyper|Prisintervaller|Alle kollektioner|Gennemse efter mærke|Alle mærker|Alle kategorier|Budget|Alle priser|Sortér efter|Katalogrækkefølge|Nyeste|Mest viste|Pris stigende|Pris faldende|Shoppingværktøjer|Tilmeld dig PikoBuy|Linkkonverter|Officielt fragtoverslag|Størrelsesguide|Gemte produkter|Andre indkøbsagenter|Kontrolfotos fra lageret',
  fi:'Selaa kaikkia tuotteita|Tuotteet, joilla on tuotetunnus|Merkkisuodattimet|Suositut tuotetyypit|Hintahaarukat|Kaikki kokoelmat|Selaa merkin mukaan|Kaikki merkit|Kaikki kategoriat|Budjetti|Kaikki hinnat|Lajittele|Luettelon järjestys|Uusimmat|Katsotuimmat|Halvin ensin|Kallein ensin|Ostostyökalut|Rekisteröidy PikoBuyhin|Linkkimuunnin|Virallinen toimitusarvio|Koko-opas|Tallennetut tuotteet|Muut ostovälittäjät|Varaston tarkastuskuvat',
  no:'Se alle produkter|Produkter med vare-ID|Merkefiltre|Populære produkttyper|Prisintervaller|Alle samlinger|Bla etter merke|Alle merker|Alle kategorier|Budsjett|Alle priser|Sorter etter|Katalogrekkefølge|Nyeste|Mest vist|Laveste pris først|Høyeste pris først|Handleverktøy|Registrer deg hos PikoBuy|Lenkekonverter|Offisielt fraktoverslag|Størrelsesguide|Lagrede produkter|Andre innkjøpsagenter|Kontrollbilder fra lageret',
  hu:'Összes termék megtekintése|Azonosítóval rendelkező termékek|Márkaszűrők|Népszerű terméktípusok|Ártartományok|Összes gyűjtemény|Böngészés márka szerint|Összes márka|Összes kategória|Költségkeret|Bármilyen ár|Rendezés|Katalógussorrend|Legújabb|Legnézettebb|Ár szerint növekvő|Ár szerint csökkenő|Vásárlási eszközök|Regisztráció a PikoBuy oldalán|Linkátalakító|Hivatalos szállítási becslés|Méretútmutató|Mentett termékek|Egyéb vásárlási közvetítők|Raktári ellenőrzési fotók',
  ro:'Vezi toate produsele|Produse cu ID|Filtre de marcă|Tipuri de produse populare|Intervale de preț|Toate colecțiile|Navighează după marcă|Toate mărcile|Toate categoriile|Buget|Orice preț|Sortează după|Ordinea din catalog|Cele mai noi|Cele mai vizualizate|Preț crescător|Preț descrescător|Instrumente de cumpărături|Înregistrează-te pe PikoBuy|Convertor de linkuri|Estimare oficială de livrare|Ghid de mărimi|Produse salvate|Alți agenți de cumpărături|Fotografii de verificare din depozit',
  cs:'Prohlédnout všechny produkty|Produkty s identifikátorem|Filtry značek|Oblíbené typy produktů|Cenová rozpětí|Všechny kolekce|Procházet podle značky|Všechny značky|Všechny kategorie|Rozpočet|Libovolná cena|Seřadit podle|Pořadí v katalogu|Nejnovější|Nejsledovanější|Od nejnižší ceny|Od nejvyšší ceny|Nástroje pro nákup|Registrace u PikoBuy|Převodník odkazů|Oficiální odhad dopravy|Průvodce velikostmi|Uložené produkty|Jiní nákupní zprostředkovatelé|Fotografie kontroly ve skladu',
  uk:'Переглянути всі товари|Товари з ідентифікатором|Фільтри за брендом|Популярні типи товарів|Цінові діапазони|Усі добірки|Переглянути за брендом|Усі бренди|Усі категорії|Бюджет|Будь-яка ціна|Сортувати за|Порядок у каталозі|Найновіші|Найпопулярніші|Від найнижчої ціни|Від найвищої ціни|Інструменти для покупок|Зареєструватися в PikoBuy|Конвертер посилань|Офіційна оцінка доставки|Посібник із розмірів|Збережені товари|Інші посередники|Фото перевірки на складі',
};

const resultLabels = {
  'zh-Hans':['件商品 · FindSpreadsheet','没有匹配商品。请更换名称、链接或分类。'],
  es:['productos de FindSpreadsheet','No hay coincidencias. Prueba con otro nombre, enlace o categoría.'],
  fr:['produits de FindSpreadsheet','Aucun résultat. Essayez un autre nom, lien ou catégorie.'],
  de:['Produkte von FindSpreadsheet','Keine Treffer. Versuche es mit einem anderen Namen, Link oder einer anderen Kategorie.'],
  it:['prodotti da FindSpreadsheet','Nessun risultato. Prova un altro nome, link o categoria.'],
  pt:['produtos do FindSpreadsheet','Nenhum resultado. Tente outro nome, link ou categoria.'],
  ru:['товаров из FindSpreadsheet','Ничего не найдено. Попробуйте другое название, ссылку или категорию.'],
  ja:['件の商品 · FindSpreadsheet','一致する商品がありません。別の商品名、リンク、カテゴリをお試しください。'],
  ko:['개 상품 · FindSpreadsheet','일치하는 상품이 없습니다. 다른 이름, 링크 또는 카테고리를 사용하세요.'],
  ar:['منتج من FindSpreadsheet','لا توجد نتائج. جرّب اسمًا أو رابطًا أو فئة أخرى.'],
  tr:['ürün · FindSpreadsheet','Sonuç bulunamadı. Başka bir ad, bağlantı veya kategori deneyin.'],
  pl:['produktów z FindSpreadsheet','Brak wyników. Spróbuj innej nazwy, linku lub kategorii.'],
  nl:['producten van FindSpreadsheet','Geen resultaten. Probeer een andere naam, link of categorie.'],
  sv:['produkter från FindSpreadsheet','Inga träffar. Prova ett annat namn, en annan länk eller kategori.'],
  da:['produkter fra FindSpreadsheet','Ingen resultater. Prøv et andet navn, link eller en anden kategori.'],
  fi:['tuotetta FindSpreadsheetista','Ei tuloksia. Kokeile toista nimeä, linkkiä tai kategoriaa.'],
  no:['produkter fra FindSpreadsheet','Ingen treff. Prøv et annet navn, en annen lenke eller kategori.'],
  hu:['termék a FindSpreadsheet kínálatából','Nincs találat. Próbálj más nevet, linket vagy kategóriát.'],
  ro:['produse din FindSpreadsheet','Niciun rezultat. Încearcă alt nume, link sau categorie.'],
  cs:['produktů z FindSpreadsheet','Žádné výsledky. Zkuste jiný název, odkaz nebo kategorii.'],
  uk:['товарів із FindSpreadsheet','Збігів немає. Спробуйте іншу назву, посилання або категорію.'],
};

const guideKeys = [
  'Your first PikoBuy order',
  'Six illustrated steps from finding an item to tracking your parcel.',
  'Read the guide',
  'Explore the spreadsheet',
];

const guideRows = {
  'zh-Hans':'你的第一笔 PikoBuy 订单|从查找商品到追踪包裹，六步配图指南。|阅读指南|浏览商品目录',
  es:'Tu primer pedido en PikoBuy|Seis pasos ilustrados, desde buscar un producto hasta seguir tu paquete.|Leer la guía|Explorar el catálogo',
  fr:'Votre première commande sur PikoBuy|Six étapes illustrées, de la recherche d’un produit au suivi de votre colis.|Lire le guide|Explorer le catalogue',
  de:'Deine erste Bestellung bei PikoBuy|Sechs bebilderte Schritte von der Produktsuche bis zur Sendungsverfolgung.|Anleitung lesen|Katalog ansehen',
  it:'Il tuo primo ordine su PikoBuy|Sei passaggi illustrati, dalla ricerca del prodotto al tracciamento del pacco.|Leggi la guida|Esplora il catalogo',
  pt:'Seu primeiro pedido no PikoBuy|Seis passos ilustrados, da busca do produto ao rastreamento do pacote.|Ler o guia|Explorar o catálogo',
  ru:'Ваш первый заказ на PikoBuy|Шесть шагов с иллюстрациями, от поиска товара до отслеживания посылки.|Читать руководство|Смотреть каталог',
  ja:'PikoBuyではじめての注文|商品探しから荷物の追跡まで、画像付きの6ステップで案内します。|ガイドを読む|商品一覧を見る',
  ko:'PikoBuy 첫 주문|상품 찾기부터 배송 조회까지, 이미지로 보는 여섯 단계입니다.|가이드 읽기|상품 목록 보기',
  ar:'طلبك الأول على PikoBuy|ست خطوات مصورة، من البحث عن المنتج إلى تتبع طردك.|اقرأ الدليل|تصفح الكتالوج',
  tr:'PikoBuy’daki ilk siparişiniz|Ürün aramadan paket takibine kadar görsellerle anlatılan altı adım.|Rehberi oku|Kataloğa göz at',
  pl:'Twoje pierwsze zamówienie w PikoBuy|Sześć kroków z ilustracjami, od wyszukania produktu po śledzenie przesyłki.|Przeczytaj poradnik|Przeglądaj katalog',
  nl:'Je eerste bestelling bij PikoBuy|Zes stappen met afbeeldingen, van een artikel zoeken tot je pakket volgen.|Lees de gids|Bekijk de catalogus',
  sv:'Din första beställning hos PikoBuy|Sex illustrerade steg, från att hitta en vara till att spåra ditt paket.|Läs guiden|Utforska katalogen',
  da:'Din første bestilling hos PikoBuy|Seks trin med billeder, fra varesøgning til sporing af pakken.|Læs guiden|Se kataloget',
  fi:'Ensimmäinen tilauksesi PikoBuyssa|Kuusi kuvitettua vaihetta tuotteen etsimisestä paketin seurantaan.|Lue opas|Selaa luetteloa',
  no:'Din første bestilling hos PikoBuy|Seks trinn med bilder, fra å finne en vare til å spore pakken.|Les guiden|Se katalogen',
  hu:'Az első rendelésed a PikoBuynál|Hat illusztrált lépés a termék keresésétől a csomag nyomon követéséig.|Olvasd el az útmutatót|Katalógus böngészése',
  ro:'Prima ta comandă pe PikoBuy|Șase pași ilustrați, de la căutarea unui produs până la urmărirea coletului.|Citește ghidul|Explorează catalogul',
  cs:'Vaše první objednávka na PikoBuy|Šest kroků s obrázky od hledání zboží až po sledování zásilky.|Přečíst průvodce|Procházet katalog',
  uk:'Ваше перше замовлення на PikoBuy|Шість кроків з ілюстраціями від пошуку товару до відстеження посилки.|Читати посібник|Переглянути каталог',
};

const searchExamples = {
  'zh-Hans':'试搜球鞋或 7872749666',
  es:'Ej. zapatillas o 7872749666',
  fr:'Ex. baskets ou 7872749666',
  de:'Z. B. Sneaker oder 7872749666',
  it:'Es. sneaker o 7872749666',
  pt:'Ex. tênis ou 7872749666',
  ru:'Например, кроссовки или 7872749666',
  ja:'例：スニーカー、7872749666',
  ko:'예: 운동화 또는 7872749666',
  ar:'مثل أحذية رياضية أو 7872749666',
  tr:'Ör. spor ayakkabı veya 7872749666',
  pl:'Np. adidasy lub 7872749666',
  nl:'Bijv. sneakers of 7872749666',
  sv:'T.ex. sneakers eller 7872749666',
  da:'F.eks. sneakers eller 7872749666',
  fi:'Esim. lenkkarit tai 7872749666',
  no:'F.eks. joggesko eller 7872749666',
  hu:'Pl. sportcipő vagy 7872749666',
  ro:'Ex. adidași sau 7872749666',
  cs:'Např. tenisky nebo 7872749666',
  uk:'Напр. кросівки або 7872749666',
};

const detailKeys = [
  'Copy product link','Product link copied.','Select and copy the product link.','Listing previews',
  'Confirm the available color, size, stock and final price on PikoBuy.',
  'Drop a product photo here or choose a file','Guide topics','Previous photo','Next photo',
];
const detailRows = {
  'zh-Hans':'复制商品链接|已复制商品链接。|请选择并复制商品链接。|商品预览|请到 PikoBuy 确认可选颜色、尺码、库存和最终价格。|拖放商品照片到这里，或选择文件|文章主题|上一张|下一张',
  es:'Copiar enlace del producto|Enlace copiado.|Selecciona y copia el enlace del producto.|Imágenes del anuncio|Confirma el color, la talla, las existencias y el precio final en PikoBuy.|Suelta una foto del producto aquí o elige un archivo|Temas de las guías|Foto anterior|Foto siguiente',
  fr:'Copier le lien du produit|Lien du produit copié.|Sélectionnez et copiez le lien du produit.|Aperçus de l’annonce|Vérifiez la couleur, la taille, le stock et le prix final sur PikoBuy.|Déposez une photo du produit ici ou choisissez un fichier|Sujets des guides|Photo précédente|Photo suivante',
  de:'Produktlink kopieren|Produktlink kopiert.|Produktlink auswählen und kopieren.|Artikelbilder|Prüfe Farbe, Größe, Verfügbarkeit und Endpreis auf PikoBuy.|Produktfotos hierher ziehen oder eine Datei auswählen|Themen der Ratgeber|Vorheriges Foto|Nächstes Foto',
  it:'Copia il link del prodotto|Link del prodotto copiato.|Seleziona e copia il link del prodotto.|Immagini dell’inserzione|Verifica colore, taglia, disponibilità e prezzo finale su PikoBuy.|Trascina qui una foto del prodotto o scegli un file|Argomenti delle guide|Foto precedente|Foto successiva',
  pt:'Copiar link do produto|Link do produto copiado.|Selecione e copie o link do produto.|Imagens do anúncio|Confirme cor, tamanho, estoque e preço final no PikoBuy.|Solte uma foto do produto aqui ou escolha um arquivo|Temas dos guias|Foto anterior|Próxima foto',
  ru:'Скопировать ссылку на товар|Ссылка на товар скопирована.|Выделите и скопируйте ссылку на товар.|Фото продавца|Проверьте цвет, размер, наличие и итоговую цену на PikoBuy.|Перетащите сюда фото товара или выберите файл|Темы руководств|Предыдущее фото|Следующее фото',
  ja:'商品リンクをコピー|商品リンクをコピーしました。|商品リンクを選択してコピーしてください。|商品画像のプレビュー|色、サイズ、在庫、最終価格はPikoBuyでご確認ください。|商品写真をここにドロップするかファイルを選択|ガイドのトピック|前の写真|次の写真',
  ko:'상품 링크 복사|상품 링크를 복사했습니다.|상품 링크를 선택해 복사하세요.|상품 이미지 미리보기|PikoBuy에서 색상, 사이즈, 재고, 최종 가격을 확인하세요.|상품 사진을 여기에 끌어다 놓거나 파일을 선택하세요|가이드 주제|이전 사진|다음 사진',
  ar:'نسخ رابط المنتج|تم نسخ رابط المنتج.|حدد رابط المنتج وانسخه.|معاينة صور المنتج|تحقق من اللون والمقاس والمخزون والسعر النهائي على PikoBuy.|أفلت صورة المنتج هنا أو اختر ملفًا|موضوعات الأدلة|الصورة السابقة|الصورة التالية',
  tr:'Ürün bağlantısını kopyala|Ürün bağlantısı kopyalandı.|Ürün bağlantısını seçip kopyalayın.|Ürün görselleri|Renk, beden, stok ve son fiyatı PikoBuy’da kontrol edin.|Ürün fotoğrafını buraya bırakın veya dosya seçin|Rehber konuları|Önceki fotoğraf|Sonraki fotoğraf',
  pl:'Kopiuj link do produktu|Link do produktu skopiowany.|Zaznacz i skopiuj link do produktu.|Zdjęcia oferty|Sprawdź kolor, rozmiar, dostępność i ostateczną cenę w PikoBuy.|Upuść tutaj zdjęcie produktu lub wybierz plik|Tematy poradników|Poprzednie zdjęcie|Następne zdjęcie',
  nl:'Productlink kopiëren|Productlink gekopieerd.|Selecteer en kopieer de productlink.|Afbeeldingen van de advertentie|Controleer kleur, maat, voorraad en eindprijs op PikoBuy.|Sleep een productfoto hierheen of kies een bestand|Gidsonderwerpen|Vorige foto|Volgende foto',
  sv:'Kopiera produktlänk|Produktlänken kopierades.|Markera och kopiera produktlänken.|Annonsbilder|Kontrollera färg, storlek, lager och slutpris hos PikoBuy.|Släpp ett produktfoto här eller välj en fil|Ämnen i guiderna|Föregående foto|Nästa foto',
  da:'Kopiér produktlink|Produktlink kopieret.|Markér og kopiér produktlinket.|Annoncebilleder|Tjek farve, størrelse, lager og slutpris hos PikoBuy.|Slip et produktfoto her, eller vælg en fil|Emner i guiderne|Forrige billede|Næste billede',
  fi:'Kopioi tuotelinkki|Tuotelinkki kopioitu.|Valitse ja kopioi tuotelinkki.|Ilmoituksen kuvat|Tarkista väri, koko, saatavuus ja lopullinen hinta PikoBuysta.|Pudota tuotekuva tähän tai valitse tiedosto|Oppaiden aiheet|Edellinen kuva|Seuraava kuva',
  no:'Kopier produktlenke|Produktlenken er kopiert.|Merk og kopier produktlenken.|Annonsebilder|Sjekk farge, størrelse, lagerstatus og sluttpris hos PikoBuy.|Slipp et produktbilde her eller velg en fil|Emner i guidene|Forrige bilde|Neste bilde',
  hu:'Terméklink másolása|A terméklinket kimásoltuk.|Jelöld ki és másold a terméklinket.|Hirdetési képek|Ellenőrizd a színt, méretet, készletet és végső árat a PikoBuynál.|Húzd ide a termékfotót, vagy válassz fájlt|Útmutatók témái|Előző kép|Következő kép',
  ro:'Copiază linkul produsului|Linkul produsului a fost copiat.|Selectează și copiază linkul produsului.|Imaginile anunțului|Verifică pe PikoBuy culoarea, mărimea, stocul și prețul final.|Trage aici o poză a produsului sau alege un fișier|Temele ghidurilor|Fotografia anterioară|Fotografia următoare',
  cs:'Zkopírovat odkaz na produkt|Odkaz na produkt byl zkopírován.|Vyberte a zkopírujte odkaz na produkt.|Fotky nabídky|Ověřte barvu, velikost, dostupnost a konečnou cenu na PikoBuy.|Přetáhněte sem fotku produktu nebo vyberte soubor|Témata průvodců|Předchozí fotka|Další fotka',
  uk:'Копіювати посилання на товар|Посилання на товар скопійовано.|Виділіть і скопіюйте посилання на товар.|Фото оголошення|Перевірте колір, розмір, наявність і кінцеву ціну на PikoBuy.|Перетягніть сюди фото товару або виберіть файл|Теми посібників|Попереднє фото|Наступне фото',
};

const homeKeys = [
  'Check the seller’s options, price and warehouse photos before shipping.',
  'Convert links, estimate shipping and check sizes before ordering.',
  'Warehouse photo guide','SEO Articles','QC Finder','Brand filters match names in listing titles.',
  'Jeans','Football jerseys','Puffer jackets','Sweaters & knitwear','Shorts','Sneakers','Under USD ZZ1ZZ',
];

const homeRows = {
  'zh-Hans':'发货前确认卖家的规格选项、价格和仓库实拍图。|下单前转换商品链接、估算运费和核对尺码。|仓库验货图指南|SEO 文章|验货图查询|品牌筛选按商品标题中的名称匹配。|牛仔裤|足球球衣|羽绒夹克|毛衣与针织衫|短裤|运动鞋|低于 ZZ1ZZ 美元',
  es:'Comprueba las opciones y el precio del vendedor y revisa las fotos del almacén antes del envío.|Convierte enlaces, estima el envío y consulta las tallas antes de pedir.|Guía de fotos del almacén|Artículos SEO|Buscador de fotos de control|El filtro usa las marcas que aparecen en los títulos.|Vaqueros|Camisetas de fútbol|Chaquetas acolchadas|Jerséis y prendas de punto|Pantalones cortos|Zapatillas|Menos de ZZ1ZZ USD',
  fr:'Vérifiez les options et le prix du vendeur, puis les photos de l’entrepôt avant l’expédition.|Convertissez les liens, estimez la livraison et vérifiez les tailles avant de commander.|Guide des photos d’entrepôt|Articles SEO|Recherche de photos de contrôle|Le filtre reconnaît les marques citées dans les titres.|Jeans|Maillots de football|Doudounes|Pulls et mailles|Shorts|Baskets|Moins de ZZ1ZZ USD',
  de:'Prüfe die Optionen und den Preis des Verkäufers sowie die Lagerfotos vor dem Versand.|Wandle Links um, schätze die Versandkosten und prüfe die Größen vor der Bestellung.|Ratgeber zu Lagerfotos|SEO-Artikel|Lagerfotos finden|Der Filter erkennt Markennamen in den Angebotstiteln.|Jeans|Fußballtrikots|Steppjacken|Pullover und Strickware|Kurze Hosen|Sneaker|Unter ZZ1ZZ USD',
  it:'Prima della spedizione, controlla le opzioni del venditore, il prezzo e le foto dal magazzino.|Converti i link, stima la spedizione e controlla le taglie prima di ordinare.|Guida alle foto del magazzino|Articoli SEO|Cerca foto di controllo|I filtri riconoscono i marchi nei titoli delle inserzioni.|Jeans|Maglie da calcio|Piumini|Maglioni e maglieria|Pantaloncini|Sneaker|Meno di ZZ1ZZ USD',
  pt:'Confira as opções e o preço do vendedor e as fotos do armazém antes do envio.|Converta links, estime o frete e confira os tamanhos antes de pedir.|Guia de fotos do armazém|Artigos de SEO|Busca de fotos de inspeção|O filtro usa marcas presentes nos títulos dos anúncios.|Calças jeans|Camisas de futebol|Jaquetas acolchoadas|Suéteres e tricôs|Bermudas|Tênis|Até ZZ1ZZ USD',
  ru:'Перед отправкой проверьте варианты товара, цену и фотографии со склада.|Преобразуйте ссылки, оцените доставку и проверьте размеры перед заказом.|Руководство по фото со склада|SEO-статьи|Поиск фото проверки|Фильтр ищет названия брендов в заголовках объявлений.|Джинсы|Футбольные майки|Пуховики|Свитеры и трикотаж|Шорты|Кроссовки|До ZZ1ZZ USD',
  ja:'発送前に販売元の選択肢と価格、倉庫の写真を確認しましょう。|注文前にリンクを変換し、送料を見積もり、サイズを確認できます。|倉庫写真のガイド|SEO記事|検品写真を検索|商品タイトルにあるブランド名で絞り込みます。|ジーンズ|サッカーユニフォーム|ダウンジャケット|セーター・ニット|ショートパンツ|スニーカー|ZZ1ZZ 米ドル未満',
  ko:'배송 전에 판매자 옵션과 가격, 창고 검수 사진을 확인하세요.|주문 전에 링크 변환, 배송비 견적, 사이즈 확인을 할 수 있습니다.|창고 사진 가이드|SEO 글|검수 사진 검색|상품 제목에 있는 브랜드 이름으로 필터링합니다.|청바지|축구 유니폼|패딩 재킷|스웨터와 니트웨어|반바지|운동화|ZZ1ZZ달러 미만',
  ar:'تحقق من خيارات البائع والسعر وصور المستودع قبل الشحن.|حوّل الروابط وقدّر الشحن وتحقق من المقاسات قبل الطلب.|دليل صور المستودع|مقالات تحسين محركات البحث|البحث عن صور الفحص|تعتمد التصفية على أسماء العلامات الواردة في عناوين المنتجات.|جينز|قمصان كرة القدم|سترات مبطنة|كنزات وملابس محبوكة|سراويل قصيرة|أحذية رياضية|أقل من ZZ1ZZ دولارًا',
  tr:'Gönderimden önce satıcı seçeneklerini, fiyatı ve depo fotoğraflarını kontrol edin.|Siparişten önce bağlantıları dönüştürün, kargoyu hesaplayın ve bedeni kontrol edin.|Depo fotoğrafları rehberi|SEO makaleleri|Kontrol fotoğraflarını bul|Filtre, ilan başlıklarındaki marka adlarını eşleştirir.|Kot pantolon|Futbol formaları|Şişme montlar|Kazak ve trikolar|Şortlar|Spor ayakkabılar|ZZ1ZZ USD altında',
  pl:'Przed wysyłką sprawdź opcje sprzedawcy, cenę i zdjęcia z magazynu.|Przed zamówieniem konwertuj linki, oszacuj wysyłkę i sprawdź rozmiary.|Poradnik zdjęć magazynowych|Artykuły SEO|Szukaj zdjęć kontroli|Filtr dopasowuje marki z tytułów ofert.|Dżinsy|Koszulki piłkarskie|Kurtki puchowe|Swetry i dzianiny|Krótkie spodenki|Buty sportowe|Poniżej ZZ1ZZ USD',
  nl:'Controleer vóór verzending de opties van de verkoper, de prijs en de magazijnfoto’s.|Zet links om, schat verzendkosten en controleer maten voordat je bestelt.|Gids voor magazijnfoto’s|SEO-artikelen|Zoek controlefoto’s|Het filter zoekt naar merknamen in advertentietitels.|Spijkerbroeken|Voetbalshirts|Gewatteerde jassen|Truien en breiwerk|Korte broeken|Sneakers|Minder dan ZZ1ZZ USD',
  sv:'Kontrollera säljarens alternativ, priset och lagerbilderna före frakt.|Konvertera länkar, uppskatta fraktkostnaden och kontrollera storlekar före beställning.|Guide till lagerbilder|SEO-artiklar|Sök kontrollbilder|Filtret matchar varumärken som nämns i annonsernas titlar.|Jeans|Fotbollströjor|Dunjackor|Tröjor och stickat|Shorts|Sneakers|Under ZZ1ZZ USD',
  da:'Tjek sælgerens valgmuligheder, prisen og lagerbillederne før afsendelse.|Konvertér links, beregn fragt, og tjek størrelser før bestilling.|Guide til lagerfotos|SEO-artikler|Find kontrolfotos|Filteret matcher mærkenavne i annoncernes titler.|Jeans|Fodboldtrøjer|Dynejakker|Trøjer og strik|Shorts|Sneakers|Under ZZ1ZZ USD',
  fi:'Tarkista myyjän vaihtoehdot, hinta ja varastokuvat ennen lähetystä.|Muunna linkit, arvioi toimituskulut ja tarkista koot ennen tilaamista.|Opas varastokuviin|SEO-artikkelit|Hae tarkastuskuvia|Suodatin etsii liikkeiden ilmoitusotsikoissa mainittuja merkkejä.|Farkut|Jalkapallopaidat|Toppatakit|Villapaidat ja neuleet|Shortsit|Lenkkarit|Alle ZZ1ZZ USD',
  no:'Sjekk selgerens alternativer, prisen og lagerbildene før forsendelse.|Konverter lenker, beregn frakt og sjekk størrelser før bestilling.|Veiledning til lagerbilder|SEO-artikler|Finn kontrollbilder|Filteret ser etter merkenavn i annonsetitlene.|Dongeribukser|Fotballdrakter|Dunjakker|Gensere og strikk|Shortser|Joggesko|Under ZZ1ZZ USD',
  hu:'Szállítás előtt ellenőrizd az eladó lehetőségeit, az árat és a raktári fotókat.|Rendelés előtt alakítsd át a linkeket, becsüld meg a szállítási díjat és ellenőrizd a méreteket.|Útmutató a raktári fotókhoz|SEO-cikkek|Ellenőrzési fotók keresése|A szűrő a hirdetések címében szereplő márkákat keresi.|Farmerek|Futballmezek|Pufidzsekik|Pulóverek és kötött ruhák|Rövidnadrágok|Sportcipők|ZZ1ZZ USD alatt',
  ro:'Verifică opțiunile vânzătorului, prețul și fotografiile din depozit înainte de expediere.|Convertește linkuri, estimează livrarea și verifică mărimile înainte de comandă.|Ghid pentru fotografiile din depozit|Articole SEO|Caută fotografii de verificare|Filtrul caută mărcile menționate în titlurile anunțurilor.|Blugi|Tricouri de fotbal|Jachete matlasate|Pulovere și tricotaje|Pantaloni scurți|Pantofi sport|Sub ZZ1ZZ USD',
  cs:'Před odesláním zkontrolujte možnosti prodejce, cenu a fotografie ze skladu.|Před objednáním převeďte odkazy, odhadněte dopravu a zkontrolujte velikosti.|Průvodce fotografiemi ze skladu|Články o SEO|Vyhledat kontrolní fotografie|Filtr hledá značky v názvech nabídek.|Džíny|Fotbalové dresy|Prošívané bundy|Svetry a pletené oděvy|Kraťasy|Tenisky|Pod ZZ1ZZ USD',
  uk:'Перед відправленням перевірте варіанти продавця, ціну та фото зі складу.|Конвертуйте посилання, оцініть вартість доставки й перевірте розміри перед замовленням.|Посібник із фото зі складу|SEO-статті|Пошук фото перевірки|Фільтр шукає назви брендів у заголовках оголошень.|Джинси|Футбольні футболки|Пуховики|Светри й трикотаж|Шорти|Кросівки|Менше ніж ZZ1ZZ USD',
};

export function catalogUiLabels(code) {
  const values = rows[code]?.split('|');
  if (!values) return {};
  const [results,empty] = resultLabels[code];
  const guide = guideRows[code].split('|');
  const detail = detailRows[code].split('|');
  const home = homeRows[code].split('|');
  return {
    ...Object.fromEntries(keys.map((key,index)=>[key,values[index]])),
    ...Object.fromEntries(guideKeys.map((key,index)=>[key,guide[index]])),
    ...Object.fromEntries(detailKeys.map((key,index)=>[key,detail[index]])),
    ...Object.fromEntries(homeKeys.map((key,index)=>[key,home[index]])),
    'Try sneakers or 7872749666':searchExamples[code],
    'ZZ1ZZ product from FindSpreadsheet':'ZZ1ZZ '+results,
    'ZZ1ZZ products from FindSpreadsheet':'ZZ1ZZ '+results,
    'No matches. Try a different name, link or category.':empty,
  };
}
