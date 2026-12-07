const translations = {
  en: 'Search results|Category|Sort|Latest|Popular|Price: low to high|Price: high to low|With warehouse QC|Previous|Next',
  'zh-CN': '搜索结果|类别|排序|最新|热门|价格从低到高|价格从高到低|有仓库验货图|上一页|下一页',
  es: 'Resultados de búsqueda|Categoría|Ordenar|Más recientes|Más populares|Precio: menor a mayor|Precio: mayor a menor|Con fotos de inspección|Anterior|Siguiente',
  fr: 'Résultats de recherche|Catégorie|Trier|Plus récents|Populaires|Prix croissant|Prix décroissant|Avec photos de contrôle|Précédent|Suivant',
  de: 'Suchergebnisse|Kategorie|Sortieren|Neueste zuerst|Beliebt|Preis aufsteigend|Preis absteigend|Mit Prüffotos|Zurück|Weiter',
  it: 'Risultati di ricerca|Categoria|Ordina|Più recenti|Popolari|Prezzo crescente|Prezzo decrescente|Con foto di controllo|Precedente|Successivo',
  pt: 'Resultados da pesquisa|Categoria|Ordenar|Mais recentes|Populares|Menor preço|Maior preço|Com fotos de inspeção|Anterior|Próxima',
  nl: 'Zoekresultaten|Categorie|Sorteren|Nieuwste|Populair|Prijs laag naar hoog|Prijs hoog naar laag|Met controlefoto’s|Vorige|Volgende',
  pl: 'Wyniki wyszukiwania|Kategoria|Sortuj|Najnowsze|Popularne|Cena rosnąco|Cena malejąco|Ze zdjęciami kontroli|Poprzednia|Następna',
  sv: 'Sökresultat|Kategori|Sortera|Senaste|Populära|Pris stigande|Pris fallande|Med kontrollbilder|Föregående|Nästa',
  da: 'Søgeresultater|Kategori|Sortér|Nyeste|Populære|Pris stigende|Pris faldende|Med kontrolbilleder|Forrige|Næste',
  no: 'Søkeresultater|Kategori|Sorter|Nyeste|Populære|Pris stigende|Pris synkende|Med kontrollbilder|Forrige|Neste',
  fi: 'Hakutulokset|Luokka|Lajittele|Uusimmat|Suositut|Hinta nousevasti|Hinta laskevasti|Sisältää tarkastuskuvia|Edellinen|Seuraava',
  cs: 'Výsledky hledání|Kategorie|Seřadit|Nejnovější|Oblíbené|Cena vzestupně|Cena sestupně|S fotkami z kontroly|Předchozí|Další',
  ro: 'Rezultatele căutării|Categorie|Sortează|Cele mai recente|Populare|Preț crescător|Preț descrescător|Cu fotografii de control|Înapoi|Înainte',
  tr: 'Arama sonuçları|Kategori|Sırala|En yeni|Popüler|Fiyat artan|Fiyat azalan|Kontrol fotoğrafı olanlar|Önceki|Sonraki',
  ru: 'Результаты поиска|Категория|Сортировка|Сначала новые|Популярные|По возрастанию цены|По убыванию цены|С фото проверки|Назад|Далее',
  uk: 'Результати пошуку|Категорія|Сортування|Спочатку нові|Популярні|За зростанням ціни|За спаданням ціни|З фото перевірки|Назад|Далі',
  ar: 'نتائج البحث|الفئة|الترتيب|الأحدث|الأكثر رواجًا|السعر من الأقل إلى الأعلى|السعر من الأعلى إلى الأقل|مع صور فحص المستودع|السابق|التالي',
  ja: '検索結果|カテゴリー|並べ替え|新着順|人気順|価格の安い順|価格の高い順|倉庫検品画像あり|前へ|次へ',
  ko: '검색 결과|분류|정렬|최신순|인기순|낮은 가격순|높은 가격순|검수 사진 있음|이전|다음',
  vi: 'Kết quả tìm kiếm|Danh mục|Sắp xếp|Mới nhất|Phổ biến|Giá thấp đến cao|Giá cao đến thấp|Có ảnh kiểm tra kho|Trước|Tiếp',
};
const keys = ['searchResults','categoryFilter','sort','latest','popular','priceLow','priceHigh','withQc','previous','next'];

export function catalogLabels(locale) {
  return Object.fromEntries((translations[locale] || translations.en).split('|').map((value,i) => [keys[i],value]));
}
