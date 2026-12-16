const keys = [
  'Shoes','Hoodies','T-shirts','Jackets','Pants & shorts','Headwear',
  'Accessories','Jerseys','Electronics','Other finds','Short sets',
  'Featured finds','Recently viewed','Search by product name, item ID or Weidian link.',
];
const rows = {
  'zh-Hans':['鞋靴','连帽衫','T 恤','夹克','裤子与短裤','帽饰','配饰','球衣','电子产品','其他商品','短款套装','精选商品','最近浏览','按商品名称、编号或微店链接搜索。'],
  es:['Calzado','Sudaderas con capucha','Camisetas','Chaquetas','Pantalones y shorts','Gorras y sombreros','Accesorios','Camisetas deportivas','Electrónica','Otros productos','Conjuntos cortos','Productos destacados','Vistos recientemente','Busca por nombre, ID o enlace de Weidian.'],
  fr:['Chaussures','Sweats à capuche','T-shirts','Vestes','Pantalons et shorts','Casquettes et chapeaux','Accessoires','Maillots de sport','Électronique','Autres produits','Ensembles courts','Produits à découvrir','Vus récemment','Recherchez par nom, identifiant ou lien Weidian.'],
  de:['Schuhe','Kapuzenpullover','T-Shirts','Jacken','Hosen und Shorts','Kopfbedeckungen','Accessoires','Trikots','Elektronik','Weitere Artikel','Kurze Sets','Ausgewählte Produkte','Kürzlich angesehen','Suche nach Produktname, Artikel-ID oder Weidian-Link.'],
  it:['Scarpe','Felpe con cappuccio','Magliette','Giacche','Pantaloni e shorts','Cappelli e berretti','Accessori','Maglie sportive','Elettronica','Altri prodotti','Completi corti','Prodotti in evidenza','Visti di recente','Cerca per nome, ID o link Weidian.'],
  pt:['Calçado','Moletons com capuz','Camisetas','Jaquetas','Calças e shorts','Bonés e chapéus','Acessórios','Camisas esportivas','Eletrônicos','Outros produtos','Conjuntos curtos','Produtos em destaque','Vistos recentemente','Pesquise por nome, ID ou link do Weidian.'],
  ru:['Обувь','Худи','Футболки','Куртки','Брюки и шорты','Головные уборы','Аксессуары','Спортивные майки','Электроника','Другие товары','Костюмы с шортами','Подборка товаров','Недавно просмотренные','Поиск по названию, ID товара или ссылке Weidian.'],
  ja:['シューズ','パーカー','Tシャツ','ジャケット','パンツ・ショーツ','帽子','アクセサリー','スポーツユニフォーム','電子機器','その他の商品','ショートセット','注目の商品','最近見た商品','商品名、商品ID、Weidianのリンクで検索できます。'],
  ko:['신발','후드티','티셔츠','재킷','바지와 반바지','모자','액세서리','스포츠 유니폼','전자제품','기타 상품','반바지 세트','추천 상품','최근 본 상품','상품명, 상품 ID 또는 Weidian 링크로 검색하세요.'],
  ar:['أحذية','سترات بقلنسوة','قمصان تي شيرت','سترات','سراويل وسراويل قصيرة','قبعات','إكسسوارات','قمصان رياضية','إلكترونيات','منتجات أخرى','أطقم قصيرة','منتجات مختارة','شوهدت مؤخرًا','ابحث باسم المنتج أو رقمه أو رابط Weidian.'],
  tr:['Ayakkabılar','Kapüşonlular','Tişörtler','Ceketler','Pantolon ve şortlar','Şapkalar','Aksesuarlar','Formalar','Elektronik','Diğer ürünler','Şort takımları','Öne çıkan ürünler','Son görüntülenenler','Ürün adı, ürün numarası veya Weidian bağlantısıyla arayın.'],
  pl:['Obuwie','Bluzy z kapturem','Koszulki','Kurtki','Spodnie i szorty','Nakrycia głowy','Akcesoria','Koszulki sportowe','Elektronika','Inne produkty','Krótkie komplety','Polecane produkty','Ostatnio oglądane','Szukaj po nazwie, identyfikatorze lub linku Weidian.'],
  nl:['Schoenen','Hoodies','T-shirts','Jassen','Broeken en shorts','Petten en hoeden','Accessoires','Sportshirts','Elektronica','Overige producten','Korte sets','Uitgelichte producten','Onlangs bekeken','Zoek op productnaam, artikel-ID of Weidian-link.'],
  sv:['Skor','Huvtröjor','T-tröjor','Jackor','Byxor och shorts','Huvudbonader','Accessoarer','Sporttröjor','Elektronik','Övriga produkter','Korta set','Utvalda produkter','Nyligen visade','Sök efter produktnamn, artikel-ID eller Weidian-länk.'],
  da:['Sko','Hættetrøjer','T-shirts','Jakker','Bukser og shorts','Hovedbeklædning','Tilbehør','Sportstrøjer','Elektronik','Andre produkter','Korte sæt','Udvalgte produkter','Senest viste','Søg efter produktnavn, varenummer eller Weidian-link.'],
  fi:['Kengät','Hupparit','T-paidat','Takit','Housut ja shortsit','Päähineet','Asusteet','Pelipaidat','Elektroniikka','Muut tuotteet','Lyhyet asusetit','Valitut tuotteet','Viimeksi katsotut','Hae nimellä, tuotetunnuksella tai Weidian-linkillä.'],
  no:['Sko','Hettegensere','T-skjorter','Jakker','Bukser og shortser','Hodeplagg','Tilbehør','Sportstrøyer','Elektronikk','Andre produkter','Korte sett','Utvalgte produkter','Nylig vist','Søk etter produktnavn, vare-ID eller Weidian-lenke.'],
  hu:['Cipők','Kapucnis pulóverek','Pólók','Dzsekik','Nadrágok és rövidnadrágok','Fejfedők','Kiegészítők','Sportmezek','Elektronika','Egyéb termékek','Rövid szettek','Kiemelt termékek','Legutóbb megtekintett','Keress terméknév, azonosító vagy Weidian-link alapján.'],
  ro:['Încălțăminte','Hanorace','Tricouri','Jachete','Pantaloni și pantaloni scurți','Șepci și pălării','Accesorii','Tricouri sportive','Electronice','Alte produse','Seturi scurte','Produse recomandate','Vizualizate recent','Caută după nume, ID sau link Weidian.'],
  cs:['Obuv','Mikiny s kapucí','Trička','Bundy','Kalhoty a šortky','Pokrývky hlavy','Doplňky','Sportovní dresy','Elektronika','Další produkty','Krátké soupravy','Vybrané produkty','Nedávno zobrazené','Hledejte podle názvu, ID nebo odkazu Weidian.'],
  uk:['Взуття','Худі','Футболки','Куртки','Штани та шорти','Головні убори','Аксесуари','Спортивні футболки','Електроніка','Інші товари','Комплекти із шортами','Вибрані товари','Нещодавно переглянуті','Шукайте за назвою, ID товару або посиланням Weidian.'],
};

export function catalogLabels(code) {
  return rows[code] ? Object.fromEntries(keys.map((key,index)=>[key,rows[code][index]])) : {};
}
