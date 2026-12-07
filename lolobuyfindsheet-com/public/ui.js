import { searchLabels } from './search-locales.js';
import { contentLabels } from './content-labels.js';
import { resultLabels } from './result-labels.js';
import { catalogLabels } from './catalog-labels.js';
import { productLocales } from './product-locales.js';

export const languages = [
 ['en','English','Home|Spreadsheet|Image search|Buying guide|FAQ|Join LoloBuy|Other shopping agents|Search|All categories|Buy on LoloBuy|Warehouse QC|Detail photos|Language|Currency'],
 ['zh-CN','简体中文','首页|商品表|图片搜索|购物指南|常见问题|注册 LoloBuy|其他代购平台|搜索|全部分类|在 LoloBuy 购买|仓库验货|商品详情图|语言|币种'],
 ['es','Español','Inicio|Catálogo|Búsqueda por imagen|Guía de compra|Preguntas frecuentes|Únete a LoloBuy|Otros agentes de compra|Buscar|Todas las categorías|Comprar en LoloBuy|Control en almacén|Fotos del producto|Idioma|Moneda'],
 ['fr','Français','Accueil|Catalogue|Recherche par image|Guide d’achat|Questions fréquentes|Rejoindre LoloBuy|Autres agents d’achat|Rechercher|Toutes les catégories|Acheter sur LoloBuy|Contrôle en entrepôt|Photos du produit|Langue|Devise'],
 ['de','Deutsch','Startseite|Katalog|Bildersuche|Kaufanleitung|Häufige Fragen|Bei LoloBuy anmelden|Weitere Einkaufsagenten|Suchen|Alle Kategorien|Bei LoloBuy kaufen|Lagerprüfung|Produktbilder|Sprache|Währung'],
 ['it','Italiano','Home|Catalogo|Ricerca per immagini|Guida all’acquisto|Domande frequenti|Iscriviti a LoloBuy|Altri agenti di acquisto|Cerca|Tutte le categorie|Acquista su LoloBuy|Controllo in magazzino|Foto del prodotto|Lingua|Valuta'],
 ['pt','Português','Início|Catálogo|Pesquisa por imagem|Guia de compra|Perguntas frequentes|Cadastre-se na LoloBuy|Outros agentes de compra|Pesquisar|Todas as categorias|Comprar na LoloBuy|Inspeção no armazém|Fotos do produto|Idioma|Moeda'],
 ['nl','Nederlands','Start|Catalogus|Zoeken op afbeelding|Koopgids|Veelgestelde vragen|Meld je aan bij LoloBuy|Andere aankoopagenten|Zoeken|Alle categorieën|Kopen bij LoloBuy|Magazijncontrole|Productfoto’s|Taal|Valuta'],
 ['pl','Polski','Strona główna|Katalog|Wyszukiwanie obrazem|Poradnik zakupowy|Częste pytania|Dołącz do LoloBuy|Inni pośrednicy|Szukaj|Wszystkie kategorie|Kup w LoloBuy|Kontrola w magazynie|Zdjęcia produktu|Język|Waluta'],
 ['sv','Svenska','Hem|Katalog|Bildsökning|Köpguide|Vanliga frågor|Gå med i LoloBuy|Andra inköpsagenter|Sök|Alla kategorier|Köp på LoloBuy|Lagerkontroll|Produktbilder|Språk|Valuta'],
 ['da','Dansk','Forside|Katalog|Billedsøgning|Købsguide|Spørgsmål og svar|Tilmeld dig LoloBuy|Andre indkøbsagenter|Søg|Alle kategorier|Køb på LoloBuy|Lagerkontrol|Produktbilleder|Sprog|Valuta'],
 ['no','Norsk','Hjem|Katalog|Bildesøk|Kjøpsguide|Vanlige spørsmål|Bli med i LoloBuy|Andre innkjøpsagenter|Søk|Alle kategorier|Kjøp på LoloBuy|Lagerkontroll|Produktbilder|Språk|Valuta'],
 ['fi','Suomi','Etusivu|Tuoteluettelo|Kuvahaku|Osto-opas|Usein kysytyt|Liity LoloBuyhin|Muut ostoagentit|Hae|Kaikki kategoriat|Osta LoloBuysta|Varastotarkastus|Tuotekuvat|Kieli|Valuutta'],
 ['cs','Čeština','Úvod|Katalog|Vyhledávání obrázkem|Nákupní průvodce|Časté dotazy|Přidejte se k LoloBuy|Další nákupní agenti|Hledat|Všechny kategorie|Koupit na LoloBuy|Kontrola ve skladu|Fotky produktu|Jazyk|Měna'],
 ['ro','Română','Acasă|Catalog|Căutare după imagine|Ghid de cumpărare|Întrebări frecvente|Înscrie-te pe LoloBuy|Alți agenți de cumpărături|Caută|Toate categoriile|Cumpără pe LoloBuy|Verificare în depozit|Fotografii produs|Limbă|Monedă'],
 ['tr','Türkçe','Ana sayfa|Katalog|Görselle ara|Alışveriş rehberi|Sık sorulan sorular|LoloBuy’a katıl|Diğer alışveriş aracıları|Ara|Tüm kategoriler|LoloBuy’da satın al|Depo kontrolü|Ürün fotoğrafları|Dil|Para birimi'],
 ['ru','Русский','Главная|Каталог|Поиск по фото|Руководство по покупкам|Частые вопросы|Регистрация в LoloBuy|Другие посредники|Поиск|Все категории|Купить на LoloBuy|Проверка на складе|Фото товара|Язык|Валюта'],
 ['uk','Українська','Головна|Каталог|Пошук за фото|Посібник з купівлі|Поширені запитання|Приєднатися до LoloBuy|Інші посередники|Шукати|Усі категорії|Купити на LoloBuy|Перевірка на складі|Фото товару|Мова|Валюта'],
 ['ar','العربية','الرئيسية|الكتالوج|البحث بالصورة|دليل الشراء|الأسئلة الشائعة|انضم إلى LoloBuy|وكلاء شراء آخرون|بحث|كل الفئات|اشترِ عبر LoloBuy|فحص المستودع|صور المنتج|اللغة|العملة'],
 ['ja','日本語','ホーム|商品一覧|画像検索|購入ガイド|よくある質問|LoloBuy に登録|その他の購入代行|検索|すべてのカテゴリー|LoloBuy で購入|倉庫検品|商品画像|言語|通貨'],
 ['ko','한국어','홈|상품 목록|이미지 검색|구매 가이드|자주 묻는 질문|LoloBuy 가입|다른 구매대행|검색|모든 카테고리|LoloBuy에서 구매|창고 검수|상품 사진|언어|통화'],
 ['vi','Tiếng Việt','Trang chủ|Danh mục|Tìm bằng hình ảnh|Hướng dẫn mua hàng|Câu hỏi thường gặp|Tham gia LoloBuy|Đại lý mua hộ khác|Tìm kiếm|Tất cả danh mục|Mua qua LoloBuy|Kiểm tra tại kho|Ảnh sản phẩm|Ngôn ngữ|Tiền tệ'],
];

const keys = ['home','catalog','image','guide','faq','join','agents','search','categories','buy','qc','details','language','currency'];
const read = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key,value); } catch {} };

export function init() {
 const currency = document.querySelector('[data-currency-menu]');
 const rates = JSON.parse(currency.dataset.rates);
 const urlLanguage = new URL(location.href).searchParams.get('lang');
 const savedLanguage = read('lf-language', 'en');
 const knownLanguage = value => languages.some(([code]) => code === value);
 let lang = knownLanguage(urlLanguage) ? urlLanguage : knownLanguage(savedLanguage) ? savedLanguage : 'en';
 if (knownLanguage(urlLanguage)) save('lf-language', lang);
 let money = read('lf-currency','USD');
 const translate = () => {
   const [code,label,line] = languages.find(([id]) => id === lang) || languages[0];
   const dictionary = { ...Object.fromEntries(line.split('|').map((value,i) => [keys[i],value])), ...searchLabels(code), ...contentLabels(code), ...resultLabels(code), ...catalogLabels(code), ...productLocales[code]?.labels };
   document.documentElement.lang = code;
   document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
   document.querySelectorAll('[data-search-language]').forEach(field => {
     field.value = code;
     field.disabled = code === 'en';
   });
   document.querySelectorAll('[data-i]').forEach(el => { if (dictionary[el.dataset.i]) el.textContent = dictionary[el.dataset.i]; });
   document.querySelectorAll('[data-i-placeholder]').forEach(el => { el.placeholder = dictionary[el.dataset.iPlaceholder]; });
   document.querySelectorAll('[data-i-aria]').forEach(el => { el.setAttribute('aria-label', dictionary[el.dataset.iAria]); });
   const productTitles = productLocales[code]?.titles;
   document.querySelectorAll('[data-product-title]').forEach(el => {
     el.dataset.originalTitle ??= el.textContent;
     el.textContent = productTitles?.[el.dataset.productTitle] || el.dataset.originalTitle;
     if (el.tagName === 'H1') document.title = el.textContent + ' | LoloBuy Findsheet';
   });
   document.querySelectorAll('[data-product-alt]').forEach(el => {
     el.dataset.originalAlt ??= el.alt;
     el.alt = productTitles?.[el.dataset.productAlt] || el.dataset.originalAlt;
   });
   document.querySelectorAll('[data-option-label]').forEach(el => {
     const option = dictionary[el.dataset.optionLabel];
     if (option) {
       el.setAttribute('aria-label', option);
       el.title = option;
     }
   });
   document.querySelector('[data-lang-label]').textContent = label;
   document.querySelectorAll('[data-lang]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.lang === code)));
   document.dispatchEvent(new Event('lf:language'));
 };
 const price = () => {
   if (!(money in rates)) money = 'USD';
   document.querySelector('[data-money-label]').textContent = money;
   const format = new Intl.NumberFormat(lang, { style:'currency', currency:money, currencyDisplay:'code' });
   document.querySelectorAll('[data-usd]').forEach(el => {
     const value = money === 'CNY' && el.dataset.cny !== undefined ? Number(el.dataset.cny) : Number(el.dataset.usd) * rates[money];
     el.textContent = format.format(value);
   });
   document.querySelectorAll('[data-money]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.money === money)));
 };
 document.querySelectorAll('[data-lang]').forEach(el => el.addEventListener('click', () => {
   lang = el.dataset.lang;
   save('lf-language', lang);
   const url = new URL(location.href);
   if (lang === 'en') url.searchParams.delete('lang');
   else url.searchParams.set('lang', lang);
   if (url.href !== location.href) history.replaceState(history.state, '', url);
   translate();
   price();
   const menu = el.closest('details');
   menu.open = false;
   menu.querySelector('summary').focus();
 }));
 document.querySelectorAll('[data-money]').forEach(el => el.addEventListener('click', () => {
   money = el.dataset.money; save('lf-currency',money); price(); el.closest('details').open = false;
 }));
 document.querySelectorAll('.picker').forEach(menu => menu.addEventListener('toggle', () => {
   if (menu.open) document.querySelectorAll('.picker[open]').forEach(other => { if (other !== menu) other.open = false; });
 }));
 document.addEventListener('click', event => document.querySelectorAll('.picker[open]').forEach(menu => {
   if (!menu.contains(event.target)) menu.open = false;
 }));
 document.addEventListener('keydown', event => {
   if (event.key === 'Escape') document.querySelectorAll('.picker[open]').forEach(menu => { menu.open = false; menu.querySelector('summary').focus(); });
 });
 translate(); price();
}
if (typeof document !== 'undefined') init();
