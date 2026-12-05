import { readFile,writeFile } from 'node:fs/promises';

const labels = {
  'zh-CN': ['在 USFans 搜索','缺少商品直达链接时，可在所选平台按名称搜索。'],
  es:['Buscar en USFans','Si falta el enlace directo, busca por el nombre del producto en la plataforma.'],
  fr:['Chercher sur USFans','Sans lien direct, recherchez le nom du produit sur la plateforme choisie.'],
  de:['Auf USFans suchen','Wenn kein Direktlink vorliegt, suche auf der gewählten Plattform nach dem Produktnamen.'],
  it:['Cerca su USFans','Se manca il link diretto, cerca il nome del prodotto sulla piattaforma scelta.'],
  pt:['Pesquisar no USFans','Se faltar o link direto, pesquise pelo nome do produto na plataforma escolhida.'],
  nl:['Zoeken op USFans','Zoek op de gekozen site naar de productnaam als er geen directe link beschikbaar is.'],
  pl:['Szukaj w USFans','Gdy brakuje bezpośredniego linku, wyszukaj nazwę produktu na wybranej platformie.'],
  ru:['Искать на USFans','Если прямой ссылки нет, поищите товар по названию на выбранной площадке.'],
  uk:['Шукати на USFans','Якщо прямого посилання немає, шукайте товар за назвою на обраній платформі.'],
  tr:['USFans’ta ara','Doğrudan bağlantı yoksa seçtiğiniz platformda ürün adını arayın.'],
  ar:['ابحث على USFans','عند غياب الرابط المباشر، ابحث باسم المنتج على المنصة التي تختارها.'],
  ja:['USFansで検索','直接リンクがない場合は、選んだプラットフォームで商品名を検索してください。'],
  ko:['USFans에서 검색','직접 링크가 없으면 선택한 플랫폼에서 상품명으로 검색하세요.'],
  vi:['Tìm trên USFans','Nếu không có liên kết trực tiếp, hãy tìm tên sản phẩm trên nền tảng đã chọn.'],
  th:['ค้นหาบน USFans','หากไม่มีลิงก์ตรง ให้ค้นหาชื่อสินค้าบนแพลตฟอร์มที่เลือก'],
  id:['Cari di USFans','Jika tautan langsung tidak tersedia, cari nama produk di platform pilihan.'],
  ms:['Cari di USFans','Jika pautan terus tiada, cari nama produk di platform pilihan.'],
  hi:['USFans पर खोजें','सीधा लिंक न मिलने पर चुने गए प्लेटफ़ॉर्म पर उत्पाद का नाम खोजें।'],
  sv:['Sök på USFans','Sök efter produktnamnet på vald plattform om en direktlänk saknas.'],
  ro:['Caută pe USFans','Dacă lipsește linkul direct, caută numele produsului pe platforma aleasă.'],
};
for (const [code,[title,note]] of Object.entries(labels)) {
  const path='public/data/locales/'+code+'.json';
  const dictionary=JSON.parse(await readFile(path,'utf8'));
  dictionary['Search on USFans']=title;
  dictionary['Search by the product name on your chosen platform when a direct item link is unavailable.']=note;
  await writeFile(path,JSON.stringify(dictionary)+'\n');
}
