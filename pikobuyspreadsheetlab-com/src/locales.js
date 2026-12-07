import homeSupportCopy from './home-support-copy.json' with { type: 'json' };

const keys = 'home browse image guide faq language currency join search browseAll categories featured all results sort buy agents qc placeholder upload faqLong guideTitle low high name'.split(' ');
const rows = [
 ['en','English','USD','Home|Spreadsheet|Image Search|Buying Guide|FAQ|Language|Currency|Join Pikobuy|Search|Browse finds|Shop by category|Featured finds|All finds|products|Sort by|Buy on Pikobuy|Other shopping agents|QC photos|Try hoodie or a Weidian ID|Choose a photo or drop it here|Frequently asked questions|How to buy on Pikobuy|Price: low to high|Price: high to low|Name A–Z'],
 ['zh-CN','简体中文','CNY','首页|商品表格|图片搜索|购物指南|常见问题|语言|币种|注册 Pikobuy|搜索|浏览商品|按分类浏览|精选商品|全部商品|件商品|排序|前往 Pikobuy 购买|其他代购平台|仓库验货图|试试：卫衣或微店编号|选择图片或拖放到这里|常见问题|如何在 Pikobuy 购买|价格从低到高|价格从高到低|名称 A–Z'],
 ['es','Español','EUR','Inicio|Catálogo|Búsqueda por imagen|Guía de compra|Preguntas frecuentes|Idioma|Moneda|Únete a Pikobuy|Buscar|Ver productos|Explorar categorías|Productos destacados|Todos los productos|productos|Ordenar por|Comprar en Pikobuy|Otros agentes de compra|Fotos de control|Busca zapatillas, sudaderas o un ID de Weidian|Elige una foto o arrástrala aquí|Preguntas frecuentes|Cómo comprar en Pikobuy|Precio ascendente|Precio descendente|Nombre A–Z'],
 ['fr','Français','EUR','Accueil|Catalogue|Recherche par image|Guide d’achat|FAQ|Langue|Devise|Rejoindre Pikobuy|Rechercher|Voir les produits|Explorer les catégories|Produits à découvrir|Tous les produits|produits|Trier par|Acheter sur Pikobuy|Autres agents d’achat|Photos de contrôle|Rechercher des baskets, sweats ou un ID Weidian|Choisissez ou déposez une photo ici|Questions fréquentes|Comment acheter sur Pikobuy|Prix croissant|Prix décroissant|Nom A–Z'],
 ['de','Deutsch','EUR','Startseite|Produktliste|Bildersuche|Kaufanleitung|FAQ|Sprache|Währung|Bei Pikobuy anmelden|Suchen|Produkte ansehen|Nach Kategorie stöbern|Ausgewählte Produkte|Alle Produkte|Produkte|Sortieren nach|Bei Pikobuy kaufen|Weitere Einkaufsagenten|QC-Fotos|Sneaker, Hoodies oder Weidian-ID suchen|Foto auswählen oder hier ablegen|Häufige Fragen|So kaufst du bei Pikobuy ein|Preis aufsteigend|Preis absteigend|Name A–Z'],
 ['it','Italiano','EUR','Home|Catalogo|Ricerca per immagini|Guida agli acquisti|FAQ|Lingua|Valuta|Iscriviti a Pikobuy|Cerca|Sfoglia i prodotti|Esplora le categorie|Prodotti in evidenza|Tutti i prodotti|prodotti|Ordina per|Acquista su Pikobuy|Altri agenti di acquisto|Foto di controllo|Cerca scarpe, felpe o un ID Weidian|Scegli una foto o trascinala qui|Domande frequenti|Come comprare su Pikobuy|Prezzo crescente|Prezzo decrescente|Nome A–Z'],
 ['pt','Português','BRL','Início|Catálogo|Pesquisa por imagem|Guia de compras|Perguntas frequentes|Idioma|Moeda|Cadastre-se no Pikobuy|Pesquisar|Ver produtos|Explorar categorias|Produtos em destaque|Todos os produtos|produtos|Ordenar por|Comprar no Pikobuy|Outros agentes de compras|Fotos de controle|Pesquise tênis, moletons ou um ID do Weidian|Escolha uma foto ou arraste-a para cá|Perguntas frequentes|Como comprar no Pikobuy|Menor preço|Maior preço|Nome A–Z'],
 ['nl','Nederlands','EUR','Home|Catalogus|Zoeken op afbeelding|Koopgids|FAQ|Taal|Valuta|Registreer bij Pikobuy|Zoeken|Bekijk producten|Bekijk categorieën|Uitgelichte producten|Alle producten|producten|Sorteren op|Koop op Pikobuy|Andere aankoopagenten|QC-foto’s|Zoek sneakers, hoodies of een Weidian-ID|Kies een foto of sleep deze hierheen|Veelgestelde vragen|Kopen bij Pikobuy|Prijs oplopend|Prijs aflopend|Naam A–Z'],
 ['pl','Polski','PLN','Start|Katalog|Wyszukiwanie obrazem|Poradnik zakupowy|FAQ|Język|Waluta|Dołącz do Pikobuy|Szukaj|Przeglądaj produkty|Przeglądaj kategorie|Polecane produkty|Wszystkie produkty|produkty|Sortuj według|Kup na Pikobuy|Inni agenci zakupowi|Zdjęcia QC|Wpisz sneakersy, bluzy lub ID Weidian|Wybierz lub przeciągnij zdjęcie|Często zadawane pytania|Jak kupować na Pikobuy|Cena rosnąco|Cena malejąco|Nazwa A–Z'],
 ['sv','Svenska','SEK','Start|Katalog|Bildsökning|Köpguide|Vanliga frågor|Språk|Valuta|Gå med i Pikobuy|Sök|Visa produkter|Bläddra bland kategorier|Utvalda produkter|Alla produkter|produkter|Sortera efter|Köp via Pikobuy|Andra inköpsagenter|QC-bilder|Sök efter sneakers, hoodies eller ett Weidian-ID|Välj en bild eller släpp den här|Vanliga frågor|Så handlar du på Pikobuy|Lägsta pris|Högsta pris|Namn A–Z'],
 ['da','Dansk','DKK','Forside|Katalog|Billedsøgning|Købsvejledning|FAQ|Sprog|Valuta|Tilmeld dig Pikobuy|Søg|Se produkter|Se kategorier|Udvalgte produkter|Alle produkter|produkter|Sortér efter|Køb via Pikobuy|Andre indkøbsagenter|QC-billeder|Søg efter sneakers, hættetrøjer eller et Weidian-ID|Vælg et billede eller træk det hertil|Ofte stillede spørgsmål|Sådan køber du på Pikobuy|Laveste pris|Højeste pris|Navn A–Z'],
 ['nb','Norsk','NOK','Hjem|Katalog|Bildesøk|Kjøpsguide|Vanlige spørsmål|Språk|Valuta|Bli med i Pikobuy|Søk|Se produkter|Se kategorier|Utvalgte produkter|Alle produkter|produkter|Sorter etter|Kjøp via Pikobuy|Andre innkjøpsagenter|QC-bilder|Søk etter joggesko, hettegensere eller en Weidian-ID|Velg et bilde eller slipp det her|Vanlige spørsmål|Slik kjøper du på Pikobuy|Laveste pris|Høyeste pris|Navn A–Z'],
 ['fi','Suomi','EUR','Etusivu|Tuoteluettelo|Kuvahaku|Osto-opas|UKK|Kieli|Valuutta|Liity Pikobuyhin|Hae|Selaa tuotteita|Selaa kategorioita|Poimintoja|Kaikki tuotteet|tuotetta|Lajitteluperuste|Osta Pikobuyn kautta|Muut ostoagentit|QC-kuvat|Hae tennareita, huppareita tai Weidian-tunnusta|Valitse kuva tai pudota se tähän|Usein kysytyt kysymykset|Näin ostat Pikobuyssa|Halvin ensin|Kallein ensin|Nimi A–Z'],
 ['cs','Čeština','CZK','Úvod|Katalog|Hledání obrázkem|Nákupní průvodce|FAQ|Jazyk|Měna|Přidejte se k Pikobuy|Hledat|Procházet produkty|Procházet kategorie|Vybrané produkty|Všechny produkty|produktů|Řadit podle|Koupit přes Pikobuy|Další nákupní zprostředkovatelé|Fotky kontroly kvality|Zkuste tenisky, mikiny nebo ID Weidian|Vyberte fotografii nebo ji sem přetáhněte|Časté dotazy|Jak nakupovat na Pikobuy|Cena vzestupně|Cena sestupně|Název A–Z'],
 ['tr','Türkçe','USD','Ana sayfa|Katalog|Görselle arama|Alışveriş rehberi|SSS|Dil|Para birimi|Pikobuy’a katıl|Ara|Ürünlere göz at|Kategorilere göz at|Öne çıkan ürünler|Tüm ürünler|ürün|Sıralama|Pikobuy’dan satın al|Diğer alışveriş aracıları|QC fotoğrafları|Spor ayakkabı, kapüşonlu veya Weidian kimliği arayın|Fotoğraf seçin veya buraya bırakın|Sıkça sorulan sorular|Pikobuy’dan nasıl alışveriş yapılır|En düşük fiyat|En yüksek fiyat|Ad A–Z'],
 ['ar','العربية','USD','الرئيسية|دليل المنتجات|البحث بالصور|دليل الشراء|الأسئلة الشائعة|اللغة|العملة|انضم إلى Pikobuy|بحث|تصفح المنتجات|تصفح الفئات|منتجات مختارة|كل المنتجات|منتجات|ترتيب حسب|اشتر عبر Pikobuy|وكلاء الشراء الآخرون|صور فحص الجودة|ابحث عن حذاء أو سترة أو رقم Weidian|اختر صورة أو اسحبها إلى هنا|الأسئلة الشائعة|كيفية الشراء عبر Pikobuy|السعر تصاعديًا|السعر تنازليًا|الاسم'],
 ['ja','日本語','JPY','ホーム|商品一覧|画像検索|購入ガイド|よくある質問|言語|通貨|Pikobuy に登録|検索|商品を見る|カテゴリから探す|注目の商品|すべての商品|件|並べ替え|Pikobuy で購入|その他の購入代行|検品写真|スニーカー、パーカー、Weidian の商品 ID で検索|写真を選ぶか、ここにドロップ|よくある質問|Pikobuy での購入方法|価格の安い順|価格の高い順|商品名順'],
 ['ko','한국어','KRW','홈|상품 목록|이미지 검색|구매 가이드|자주 묻는 질문|언어|통화|Pikobuy 가입|검색|상품 둘러보기|카테고리별 보기|추천 상품|모든 상품|상품|정렬|Pikobuy에서 구매|다른 구매대행 업체|검수 사진|운동화, 후드티 또는 Weidian 상품 ID로 검색|사진을 선택하거나 여기에 놓으세요|자주 묻는 질문|Pikobuy 구매 방법|낮은 가격순|높은 가격순|이름순'],
 ['th','ไทย','THB','หน้าหลัก|รายการสินค้า|ค้นหาด้วยรูปภาพ|คู่มือการซื้อ|คำถามที่พบบ่อย|ภาษา|สกุลเงิน|สมัคร Pikobuy|ค้นหา|ดูสินค้า|ดูตามหมวดหมู่|สินค้าแนะนำ|สินค้าทั้งหมด|สินค้า|เรียงตาม|ซื้อผ่าน Pikobuy|ตัวแทนซื้อรายอื่น|ภาพตรวจคุณภาพ|ค้นหารองเท้า เสื้อฮู้ด หรือรหัส Weidian|เลือกรูปหรือลากมาวางที่นี่|คำถามที่พบบ่อย|วิธีซื้อผ่าน Pikobuy|ราคาต่ำไปสูง|ราคาสูงไปต่ำ|เรียงตามชื่อ'],
 ['vi','Tiếng Việt','USD','Trang chủ|Danh mục|Tìm bằng ảnh|Hướng dẫn mua|Câu hỏi thường gặp|Ngôn ngữ|Tiền tệ|Đăng ký Pikobuy|Tìm kiếm|Xem sản phẩm|Xem theo danh mục|Sản phẩm nổi bật|Mọi sản phẩm|sản phẩm|Sắp xếp|Mua qua Pikobuy|Đại lý mua hộ khác|Ảnh kiểm hàng|Tìm giày, áo hoodie hoặc mã Weidian|Chọn ảnh hoặc kéo thả tại đây|Câu hỏi thường gặp|Cách mua qua Pikobuy|Giá tăng dần|Giá giảm dần|Tên A–Z'],
 ['id','Bahasa Indonesia','USD','Beranda|Katalog|Pencarian gambar|Panduan belanja|FAQ|Bahasa|Mata uang|Daftar Pikobuy|Cari|Lihat produk|Jelajahi kategori|Produk pilihan|Semua produk|produk|Urutkan|Beli melalui Pikobuy|Agen belanja lainnya|Foto QC|Cari sepatu, hoodie, atau ID Weidian|Pilih atau seret foto ke sini|Pertanyaan umum|Cara belanja di Pikobuy|Harga terendah|Harga tertinggi|Nama A–Z'],
 ['ms','Bahasa Melayu','MYR','Utama|Katalog|Carian imej|Panduan pembelian|Soalan lazim|Bahasa|Mata wang|Daftar Pikobuy|Cari|Lihat produk|Lihat kategori|Produk pilihan|Semua produk|produk|Isih mengikut|Beli melalui Pikobuy|Ejen pembelian lain|Foto QC|Cari kasut, hoodie atau ID Weidian|Pilih atau seret foto ke sini|Soalan lazim|Cara membeli melalui Pikobuy|Harga menaik|Harga menurun|Nama A–Z'],
];
export const locales = Object.fromEntries(rows.map(([code,label,currency,str]) => [code,{label,currency,strings:Object.fromEntries(str.split('|').map((value,i)=>[keys[i],value]))}]));
for (const [code, copy] of Object.entries(homeSupportCopy)) {
  Object.assign(locales[code].strings, copy);
}
const zh = locales['zh-CN'].strings;
Object.assign(zh,{
  illustratedGuideIntro:'按本站操作截图查找商品、核对详情，再到 Pikobuy 完成订单。',
  weidianItem:'微店商品',
  copyProduct:'复制商品链接',
  productCopied:'已复制商品链接。',
  copyUnavailable:'请从浏览器地址栏复制商品链接。',
  styleAndSize:'款式与尺码',
  checkVariants:'下单前请在 Pikobuy 商品页核对可选款式与尺码。',
  openWeidian:'打开微店商品页',
  productPhotos:'商品图片',
  deskIntro:'按商品名称或微店 ID 查找商品，比较价格，并打开对应的商品页面。',
  intro:'从 FindSpreadsheet 浏览商品，对比图片、价格和已有仓库验货图，再打开对应的 Pikobuy 商品页面。',
  independent:'由 FindSpreadsheet 提供数据的独立商品目录。', featuredBody:'来自 FindSpreadsheet 商品目录的精选商品。',
  imageBody:'上传商品照片，查找视觉上相似的商品。', openImage:'打开图片搜索', qcIntro:'输入微店链接或编号，或上传照片搜索全站商品图。仓库验货照片与商品图分别标注。', openQC:'打开 QC 查询', fullGuide:'查看完整指南',
  catalogIntro:'在子站搜索并对比 FindSpreadsheet 公开目录商品。', previousPage:'上一页', nextPage:'下一页', indexLoading:'正在加载完整商品目录…', indexError:'完整目录暂时无法加载，当前展示已加载商品。', itemUnavailable:'目录里暂未找到该商品。', catalogOther:'其他商品', empty:'没有匹配的商品。', reference:'目录价格来自 FindSpreadsheet。',
  source:'在 FindSpreadsheet 查看',noQc:'本次预览暂未收录此商品的仓库验货照片。',
  imageScope:'搜索全站商品主图、详情图、款式图和已有验货图。',qcPlaceholder:'微店商品链接或 ID',guideIntro:'从挑选商品到在 Pikobuy 账户中核对订单。',
  officialGuide:'Pikobuy 官方指南',faqIntro:'了解如何使用 Pikobuy 商品表格，核对微店款式和尺码，查看验货图，并估算运费。',
  qcMissing:'没有找到对应的商品。',qcMatch:'下方列出了已有的仓库验货图和商品图片。',qcProductFallback:'这件商品暂无仓库验货图。下方列出商品图和款式图。',matchedVariant:'款式图',matchedVariants:'款式图',imageIndexError:'暂时无法加载图片索引，请重试。',imageBusy:'正在比较图片…',imageInvalid:'请选择不超过 10 MB 的 JPG、PNG 或 WebP 图片。',imageMatches:'相似商品',imageError:'未能读取该图片，请换一张再试。',
});

const catalogLabelKeys = 'shoes slides shirts hoodies jackets pants underwear accessories electronics jerseys productDetailsPhotos productPhotos styleAndSize copyProduct'.split(' ');
const catalogLabels = {
  en: 'Sneakers|Slides & Clogs|T-Shirts|Hoodies|Jackets|Pants|Underwear|Accessories|Electronics|Jerseys|Detail photos|Product photos|Style and size|Copy product link',
  'zh-CN': '运动鞋|拖鞋与洞洞鞋|T 恤|卫衣|夹克|裤子|内衣|配饰|电子产品|球衣|商品详情图|商品图片|款式与尺码|复制商品链接',
  es: 'Zapatillas|Chanclas y zuecos|Camisetas|Sudaderas|Chaquetas|Pantalones|Ropa interior|Accesorios|Electrónica|Camisetas deportivas|Fotos de detalle|Fotos del producto|Estilo y talla|Copiar enlace',
  fr: 'Baskets|Claquettes et sabots|T-shirts|Sweats à capuche|Vestes|Pantalons|Sous-vêtements|Accessoires|Électronique|Maillots|Photos de détail|Photos du produit|Style et taille|Copier le lien',
  de: 'Sneaker|Badeschuhe und Clogs|T-Shirts|Kapuzenpullover|Jacken|Hosen|Unterwäsche|Accessoires|Elektronik|Trikots|Detailfotos|Produktfotos|Stil und Größe|Produktlink kopieren',
  it: 'Sneakers|Ciabatte e zoccoli|T-shirt|Felpe con cappuccio|Giacche|Pantaloni|Intimo|Accessori|Elettronica|Maglie sportive|Foto dei dettagli|Foto del prodotto|Stile e taglia|Copia il link',
  pt: 'Tênis|Chinelos e tamancos|Camisetas|Moletons|Jaquetas|Calças|Roupas íntimas|Acessórios|Eletrônicos|Camisas esportivas|Fotos de detalhes|Fotos do produto|Estilo e tamanho|Copiar link',
  nl: 'Sneakers|Slippers en klompen|T-shirts|Hoodies|Jassen|Broeken|Ondergoed|Accessoires|Elektronica|Sportshirts|Detailfoto’s|Productfoto’s|Stijl en maat|Productlink kopiëren',
  pl: 'Buty sportowe|Klapki i chodaki|Koszulki|Bluzy z kapturem|Kurtki|Spodnie|Bielizna|Akcesoria|Elektronika|Koszulki sportowe|Zdjęcia detali|Zdjęcia produktu|Fason i rozmiar|Kopiuj link',
  sv: 'Sneakers|Tofflor och träskor|T-shirts|Huvtröjor|Jackor|Byxor|Underkläder|Accessoarer|Elektronik|Matchtröjor|Detaljbilder|Produktbilder|Stil och storlek|Kopiera produktlänk',
  da: 'Sneakers|Sandaler og træsko|T-shirts|Hættetrøjer|Jakker|Bukser|Undertøj|Tilbehør|Elektronik|Spillertrøjer|Detaljebilleder|Produktbilleder|Stil og størrelse|Kopiér produktlink',
  nb: 'Joggesko|Sandaler og tresko|T-skjorter|Hettegensere|Jakker|Bukser|Undertøy|Tilbehør|Elektronikk|Spillertrøyer|Detaljbilder|Produktbilder|Stil og størrelse|Kopier produktlenke',
  fi: 'Tennarit|Sandaalit ja pistokkaat|T-paidat|Hupparit|Takit|Housut|Alusvaatteet|Asusteet|Elektroniikka|Pelipaidat|Yksityiskohtakuvat|Tuotekuvat|Tyyli ja koko|Kopioi tuotelinkki',
  cs: 'Tenisky|Pantofle a nazouváky|Trička|Mikiny s kapucí|Bundy|Kalhoty|Spodní prádlo|Doplňky|Elektronika|Dresy|Detailní fotografie|Fotografie produktu|Styl a velikost|Kopírovat odkaz',
  tr: 'Spor ayakkabılar|Terlik ve sabolar|Tişörtler|Kapüşonlular|Ceketler|Pantolonlar|İç giyim|Aksesuarlar|Elektronik|Formalar|Detay fotoğrafları|Ürün fotoğrafları|Model ve beden|Ürün bağlantısını kopyala',
  ar: 'أحذية رياضية|نعال وأحذية قبقاب|قمصان قصيرة|كنزات بغطاء رأس|سترات|بناطيل|ملابس داخلية|إكسسوارات|إلكترونيات|قمصان رياضية|صور التفاصيل|صور المنتج|الطراز والمقاس|نسخ رابط المنتج',
  ja: 'スニーカー|サンダル・クロッグ|Tシャツ|パーカー|ジャケット|パンツ|下着|アクセサリー|電子機器|ユニフォーム|詳細写真|商品写真|スタイルとサイズ|商品リンクをコピー',
  ko: '운동화|슬라이드와 클로그|티셔츠|후드티|재킷|바지|속옷|액세서리|전자기기|유니폼|상세 사진|상품 사진|스타일과 사이즈|상품 링크 복사',
  th: 'รองเท้าผ้าใบ|รองเท้าแตะและรองเท้าหัวปิด|เสื้อยืด|เสื้อฮู้ด|เสื้อแจ็กเก็ต|กางเกง|ชุดชั้นใน|เครื่องประดับ|อุปกรณ์อิเล็กทรอนิกส์|เสื้อกีฬา|ภาพรายละเอียด|ภาพสินค้า|แบบและขนาด|คัดลอกลิงก์สินค้า',
  vi: 'Giày thể thao|Dép và guốc|Áo thun|Áo hoodie|Áo khoác|Quần|Đồ lót|Phụ kiện|Đồ điện tử|Áo đấu|Ảnh chi tiết|Ảnh sản phẩm|Kiểu và kích cỡ|Sao chép liên kết',
  id: 'Sepatu kets|Sandal dan selop|Kaus|Hoodie|Jaket|Celana|Pakaian dalam|Aksesori|Elektronik|Jersi|Foto detail|Foto produk|Model dan ukuran|Salin tautan produk',
  ms: 'Kasut sukan|Selipar dan terompah|Baju-T|Hoodie|Jaket|Seluar|Pakaian dalam|Aksesori|Elektronik|Jersi|Foto perincian|Foto produk|Gaya dan saiz|Salin pautan produk',
};
for (const [locale, labels] of Object.entries(catalogLabels)) {
  labels.split('|').forEach((label, index) => {
    locales[locale].strings[catalogLabelKeys[index]] = label;
  });
}
