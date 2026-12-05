const keys = ['home','catalog','image','guide','language','currency','search','browse','allShort','product','buy','agents','qc','categories','featured','upload'];
const labels = {
  en:'Home|Browse|Image Search|How to Buy|Language|Currency|Search|Browse all products|All categories|Product details|Buy on Joyagoo|Other agents|Warehouse QC|Shop by category|Featured finds|Choose a photo or drag it here',
  zh:'首页|浏览商品|图片搜索|购物指南|语言|币种|搜索|浏览所有商品|所有类别|商品详情|在 Joyagoo 购买|其他代购平台|仓库验货图|按类别选购|精选商品|选择图片或拖到这里',
  de:'Startseite|Produkte|Bildersuche|Kaufanleitung|Sprache|Währung|Suchen|Alle Produkte|Alle Kategorien|Produktdetails|Bei Joyagoo kaufen|Andere Einkaufsdienste|Lagerprüfung|Nach Kategorie|Empfehlungen|Bild wählen oder hierher ziehen',
  fr:'Accueil|Catalogue|Recherche par image|Guide d’achat|Langue|Devise|Rechercher|Tous les produits|Toutes les catégories|Détails du produit|Acheter sur Joyagoo|Autres agents|Contrôle en entrepôt|Par catégorie|Notre sélection|Choisissez ou déposez une photo',
  es:'Inicio|Catálogo|Búsqueda por imagen|Cómo comprar|Idioma|Moneda|Buscar|Todos los productos|Todas las categorías|Detalles del producto|Comprar en Joyagoo|Otros agentes|Control en almacén|Comprar por categoría|Selección destacada|Elige o arrastra una foto',
  it:'Home|Catalogo|Ricerca per immagine|Come acquistare|Lingua|Valuta|Cerca|Tutti i prodotti|Tutte le categorie|Dettagli prodotto|Compra su Joyagoo|Altri agenti|Controllo in magazzino|Acquista per categoria|Prodotti in evidenza|Scegli o trascina una foto',
  pt:'Início|Catálogo|Pesquisa por imagem|Como comprar|Idioma|Moeda|Pesquisar|Todos os produtos|Todas as categorias|Detalhes do produto|Comprar na Joyagoo|Outros agentes|Controlo no armazém|Compre por categoria|Seleção em destaque|Escolha ou arraste uma foto',
  nl:'Home|Catalogus|Zoeken op afbeelding|Koopgids|Taal|Valuta|Zoeken|Alle producten|Alle categorieën|Productdetails|Koop via Joyagoo|Andere agenten|Magazijncontrole|Winkelen per categorie|Uitgelichte vondsten|Kies of sleep een foto',
  pl:'Strona główna|Katalog|Szukaj obrazem|Jak kupować|Język|Waluta|Szukaj|Wszystkie produkty|Wszystkie kategorie|Szczegóły produktu|Kup przez Joyagoo|Inni pośrednicy|Kontrola w magazynie|Zakupy według kategorii|Polecane produkty|Wybierz lub przeciągnij zdjęcie',
  sv:'Hem|Katalog|Bildsökning|Köpguide|Språk|Valuta|Sök|Alla produkter|Alla kategorier|Produktinformation|Köp via Joyagoo|Andra ombud|Lagerkontroll|Handla per kategori|Utvalda fynd|Välj eller dra hit ett foto',
  fi:'Etusivu|Tuotteet|Kuvahaku|Osto-opas|Kieli|Valuutta|Hae|Kaikki tuotteet|Kaikki kategoriat|Tuotetiedot|Osta Joyagoosta|Muut välittäjät|Varastotarkastus|Osta kategorioittain|Poiminnat|Valitse tai vedä tänne kuva',
  da:'Forside|Katalog|Billedsøgning|Købsvejledning|Sprog|Valuta|Søg|Alle produkter|Alle kategorier|Produktdetaljer|Køb hos Joyagoo|Andre agenter|Lagerkontrol|Handl efter kategori|Udvalgte fund|Vælg eller træk et billede hertil',
  nb:'Hjem|Katalog|Bildesøk|Kjøpsguide|Språk|Valuta|Søk|Alle produkter|Alle kategorier|Produktdetaljer|Kjøp via Joyagoo|Andre agenter|Lagerkontroll|Handle etter kategori|Utvalgte funn|Velg eller dra et bilde hit',
  cs:'Domů|Katalog|Vyhledávání obrázkem|Jak nakupovat|Jazyk|Měna|Hledat|Všechny produkty|Všechny kategorie|Podrobnosti produktu|Koupit přes Joyagoo|Další zprostředkovatelé|Skladová kontrola|Nakupujte podle kategorie|Vybrané produkty|Vyberte nebo přetáhněte fotku',
  hu:'Kezdőlap|Katalógus|Képkeresés|Vásárlási útmutató|Nyelv|Pénznem|Keresés|Összes termék|Minden kategória|Termékadatok|Vásárlás a Joyagoon|Más közvetítők|Raktári ellenőrzés|Vásárlás kategóriák szerint|Kiemelt ajánlatok|Válasszon vagy húzzon ide egy fotót',
  ro:'Acasă|Catalog|Căutare după imagine|Cum să cumperi|Limbă|Monedă|Caută|Toate produsele|Toate categoriile|Detalii produs|Cumpără prin Joyagoo|Alți agenți|Verificare în depozit|Cumpără după categorie|Produse recomandate|Alege sau trage o fotografie aici',
  el:'Αρχική|Κατάλογος|Αναζήτηση εικόνας|Οδηγός αγοράς|Γλώσσα|Νόμισμα|Αναζήτηση|Όλα τα προϊόντα|Όλες οι κατηγορίες|Λεπτομέρειες προϊόντος|Αγορά μέσω Joyagoo|Άλλοι αντιπρόσωποι|Έλεγχος αποθήκης|Αγορές ανά κατηγορία|Επιλεγμένα προϊόντα|Επιλέξτε ή σύρετε μια φωτογραφία',
  tr:'Ana sayfa|Katalog|Görselle arama|Satın alma rehberi|Dil|Para birimi|Ara|Tüm ürünler|Tüm kategoriler|Ürün ayrıntıları|Joyagoo üzerinden satın al|Diğer aracılar|Depo kontrolü|Kategoriye göre alışveriş|Öne çıkan ürünler|Fotoğraf seçin veya buraya sürükleyin',
  uk:'Головна|Каталог|Пошук за зображенням|Як купувати|Мова|Валюта|Пошук|Усі товари|Усі категорії|Деталі товару|Купити через Joyagoo|Інші посередники|Перевірка на складі|Покупки за категоріями|Вибрані товари|Виберіть або перетягніть фото',
  ar:'الرئيسية|الكتالوج|البحث بالصور|طريقة الشراء|اللغة|العملة|بحث|جميع المنتجات|جميع الفئات|تفاصيل المنتج|الشراء عبر Joyagoo|وكلاء آخرون|فحص المستودع|تسوق حسب الفئة|منتجات مختارة|اختر صورة أو اسحبها إلى هنا',
  ja:'ホーム|商品一覧|画像検索|購入ガイド|言語|通貨|検索|すべての商品|すべてのカテゴリ|商品詳細|Joyagooで購入|その他の購入代行|倉庫検品|カテゴリから探す|おすすめ商品|写真を選ぶかここにドラッグ',
  ko:'홈|상품 목록|이미지 검색|구매 방법|언어|통화|검색|모든 상품|모든 카테고리|상품 상세|Joyagoo에서 구매|다른 구매대행|창고 검수|카테고리별 쇼핑|추천 상품|사진을 선택하거나 여기로 끌어오세요'
};
const extra = {
  zh:{hero:'浏览鞋履、服饰及配件。打开 Joyagoo 商品前先查看价格和可用的验货图。',placeholder:'试试运动鞋、卫衣或微店商品 ID',popular:'热门',all:'查看全部商品',sort:'排序',recent:'最新',low:'价格从低到高',high:'价格从高到低',name:'名称 A–Z',previous:'上一页',next:'下一页',imageTitle:'按图片搜索',catalogDeck:'浏览 Findspreadsheet 商品，并在 Joyagoo 查看对应购买链接。',join:'注册 Joyagoo'},
  es:{placeholder:'Busca zapatillas, sudaderas o un ID de Weidian',popular:'Popular',all:'Ver todos los productos',sort:'Ordenar',recent:'Recientes',low:'Precio ascendente',high:'Precio descendente',previous:'Anterior',next:'Siguiente',imageTitle:'Buscar por imagen',join:'Únete a Joyagoo'},
  fr:{placeholder:'Baskets, sweats à capuche ou identifiant Weidian',popular:'Populaire',all:'Voir tous les produits',sort:'Trier',recent:'Récents',low:'Prix croissant',high:'Prix décroissant',previous:'Précédent',next:'Suivant',imageTitle:'Rechercher par image',join:'Rejoindre Joyagoo'}
};
export const copy = Object.fromEntries(Object.entries(labels).map(([language, row]) => [language,{
  ...Object.fromEntries(row.split('|').map((value,index) => [keys[index],value])), ...extra[language]
}]));
