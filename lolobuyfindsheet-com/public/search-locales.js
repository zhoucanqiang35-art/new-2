const labels = {
  en: 'Search products|Try sneakers, a Weidian link, or item 7857789312|Sneakers|Hoodies|T-Shirts|Jackets|Pants|Accessories|Jerseys|Electronics|Shop by category|Featured finds|Try|Main navigation',
  'zh-CN': '搜索商品|试试运动鞋、微店链接或商品编号 7857789312|运动鞋|连帽衫|T 恤|夹克|裤子|配饰|球衣|电子产品|按类别选购|精选商品|试试|主导航',
  es: 'Buscar productos|Prueba zapatillas, un enlace de Weidian o el artículo 7857789312|Zapatillas|Sudaderas|Camisetas|Chaquetas|Pantalones|Accesorios|Camisetas deportivas|Electrónica|Comprar por categoría|Selección destacada|Prueba|Navegación principal',
  fr: 'Rechercher des produits|Essayez baskets, un lien Weidian ou l’article 7857789312|Baskets|Sweats|T-shirts|Vestes|Pantalons|Accessoires|Maillots|Électronique|Voir par catégorie|Sélection du moment|Essayez|Navigation principale',
  de: 'Produkte suchen|Versuche Sneaker, einen Weidian-Link oder Artikel 7857789312|Sneaker|Hoodies|T-Shirts|Jacken|Hosen|Accessoires|Trikots|Elektronik|Nach Kategorie stöbern|Ausgewählte Produkte|Zum Beispiel|Hauptnavigation',
  it: 'Cerca prodotti|Prova sneakers, un link Weidian o l’articolo 7857789312|Sneakers|Felpe|Magliette|Giacche|Pantaloni|Accessori|Maglie sportive|Elettronica|Sfoglia per categoria|Prodotti in evidenza|Prova|Navigazione principale',
  pt: 'Pesquisar produtos|Teste tênis, um link da Weidian ou o item 7857789312|Tênis|Moletons|Camisetas|Jaquetas|Calças|Acessórios|Camisas esportivas|Eletrônicos|Explorar por categoria|Produtos em destaque|Teste|Navegação principal',
  nl: 'Producten zoeken|Probeer sneakers, een Weidian-link of artikel 7857789312|Sneakers|Hoodies|T-shirts|Jassen|Broeken|Accessoires|Sportshirts|Elektronica|Bekijk per categorie|Uitgelichte producten|Probeer|Hoofdnavigatie',
  pl: 'Szukaj produktów|Wpisz sneakersy, link Weidian lub numer 7857789312|Sneakersy|Bluzy|Koszulki|Kurtki|Spodnie|Akcesoria|Koszulki sportowe|Elektronika|Przeglądaj według kategorii|Polecane produkty|Wypróbuj|Menu główne',
  sv: 'Sök produkter|Prova sneakers, en Weidian-länk eller artikel 7857789312|Sneakers|Huvtröjor|T-shirts|Jackor|Byxor|Accessoarer|Matchtröjor|Elektronik|Bläddra per kategori|Utvalda produkter|Prova|Huvudmeny',
  da: 'Søg efter produkter|Prøv sneakers, et Weidian-link eller vare 7857789312|Sneakers|Hættetrøjer|T-shirts|Jakker|Bukser|Tilbehør|Sportstrøjer|Elektronik|Gennemse kategorier|Udvalgte produkter|Prøv|Hovedmenu',
  no: 'Søk etter produkter|Prøv joggesko, en Weidian-lenke eller vare 7857789312|Joggesko|Hettegensere|T-skjorter|Jakker|Bukser|Tilbehør|Drakter|Elektronikk|Bla etter kategori|Utvalgte produkter|Prøv|Hovedmeny',
  fi: 'Hae tuotteita|Kokeile lenkkareita, Weidian-linkkiä tai tuotetta 7857789312|Lenkkarit|Hupparit|T-paidat|Takit|Housut|Asusteet|Pelipaidat|Elektroniikka|Selaa kategorioita|Poimitut tuotteet|Kokeile|Päävalikko',
  cs: 'Hledat produkty|Zkuste tenisky, odkaz Weidian nebo položku 7857789312|Tenisky|Mikiny|Trička|Bundy|Kalhoty|Doplňky|Dresy|Elektronika|Procházet podle kategorie|Doporučené produkty|Zkuste|Hlavní navigace',
  ro: 'Caută produse|Încearcă adidași, un link Weidian sau articolul 7857789312|Adidași|Hanorace|Tricouri|Geci|Pantaloni|Accesorii|Tricouri sportive|Electronice|Explorează pe categorii|Produse recomandate|Încearcă|Navigare principală',
  tr: 'Ürün ara|Spor ayakkabı, Weidian bağlantısı veya 7857789312 ile ara|Spor ayakkabı|Kapüşonlular|Tişörtler|Ceketler|Pantolonlar|Aksesuarlar|Formalar|Elektronik|Kategoriye göre göz at|Öne çıkan ürünler|Dene|Ana menü',
  ru: 'Поиск товаров|Попробуйте «кроссовки», ссылку Weidian или номер 7857789312|Кроссовки|Худи|Футболки|Куртки|Брюки|Аксессуары|Спортивная форма|Электроника|Просмотр по категориям|Подборка товаров|Попробуйте|Главное меню',
  uk: 'Пошук товарів|Спробуйте «кросівки», посилання Weidian або номер 7857789312|Кросівки|Худі|Футболки|Куртки|Штани|Аксесуари|Спортивна форма|Електроніка|Перегляд за категоріями|Добірка товарів|Спробуйте|Головне меню',
  ar: 'البحث عن منتجات|جرّب أحذية رياضية أو رابط Weidian أو المنتج 7857789312|أحذية رياضية|كنزات بقبعة|قمصان قصيرة|سترات|سراويل|إكسسوارات|قمصان رياضية|إلكترونيات|تصفّح حسب الفئة|منتجات مختارة|جرّب|القائمة الرئيسية',
  ja: '商品を検索|スニーカー、Weidian のリンク、商品番号 7857789312 など|スニーカー|パーカー|Tシャツ|ジャケット|パンツ|アクセサリー|ユニフォーム|電子機器|カテゴリーから探す|注目の商品|検索例|メインナビゲーション',
  ko: '상품 검색|운동화, 웨이디엔 링크 또는 상품 번호 7857789312|운동화|후드티|티셔츠|재킷|바지|액세서리|스포츠 유니폼|전자제품|카테고리별 둘러보기|추천 상품|검색 예시|주 메뉴',
  vi: 'Tìm sản phẩm|Thử giày thể thao, liên kết Weidian hoặc mã 7857789312|Giày thể thao|Áo hoodie|Áo thun|Áo khoác|Quần|Phụ kiện|Áo thể thao|Đồ điện tử|Xem theo danh mục|Sản phẩm nổi bật|Thử|Điều hướng chính',
};
const keys = ['searchProducts','placeholder','shoes','hoodies','t-shirts','jackets','pants','bags','jerseys','electronics','browseCategories','featured','try','navigation'];

export const searchLocaleCodes = Object.keys(labels);

export function searchLabels(locale) {
  return Object.fromEntries((labels[locale] || labels.en).split('|').map((value, i) => [keys[i], value]));
}
