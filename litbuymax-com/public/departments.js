// Silhouette, colour panel and stitching on a shared 32-unit grid.
const drawings=[
 [
  "M3 3h10v10H3z M19 3h10v10H19z M3 19h10v10H3z M19 19h10v10H19z",
  "M19 3h10v10H19z M3 19h10v10H3z"
 ],
 [
  "M2 22l2-10q5 4 9-2l6 6q2 2 8 3 3 1 3 5v1H3z",
  "M3 19q6-2 9 3h17v3H3z",
  "M13 15l3-2m0 5 3-2"
 ],
 [
  "M10 10C8 0 24 0 22 10l5 3 3 13-5 1-3-9v11H10V18l-3 9-5-1 3-13z",
  "M10 10q6-4 12 0l-6 5z M11 26l2-5h6l2 5z",
  "M14 14v4m4-4v4"
 ],
 [
  "M10 7l1-4h10l1 4 5 3 3 17-5 1-3-12v13H10V16L7 28l-5-1 3-17z",
  "M10 7l1-4h10l1 4-6 4z M10 19h12v5H10z",
  "M16 11v18M10 14h12"
 ],
 [
  "M11 5q5 6 10 0l9 5-4 7-4-2v13H10V15l-4 2-4-7z",
  "M18 13h4v4l-2 1-2-1z M10 25h12v3H10z"
 ],
 [
  "M10 6l2-3h8l2 3 8 5-4 6-4-2v13H10V15l-4 2-4-6z",
  "M10 6l2-3 4 6-4 3z M22 6l-2-3-4 6 4 3z",
  "M16 9v7"
 ],
 [
  "M11 4q5 5 10 0l6 5 3 17-5 1-3-11v12H10V16L7 27l-5-1L5 9z",
  "M10 13h12v4H10z M10 21h12v3H10z",
  "M10 26h12M4 22l4 1m16 0 4-1"
 ],
 [
  "M8 3h16l2 26h-8l-2-16-2 16H6z",
  "M8 3h16v4H8z M6 25h8v4H6z M18 25h8v4h-8z",
  "M8 12q5 0 5-5m6 0q0 5 5 5m-8-5v5"
 ],
 [
  "M6 7h20l3 18H18l-2-8-2 8H3z",
  "M6 7h20v4H6z",
  "M6 18l5-5m10 0 5 5m-10-7-2 4m2-4 2 4"
 ],
 [
  "M11 3q5 8 10 0l4 2q-3 9 2 11v13H5V16q5-2 2-11z",
  "M5 18h22v5H5z",
  "M16 7v22M8 13h16"
 ],
 [
  "M6 19Q6 6 18 6q11 1 11 15l-11 1-10 4q-5 1-6-2z",
  "M6 19q9-2 17 2L8 26q-5 1-6-2z",
  "M18 6q-6 4-5 12m4-14h2"
 ],
 [
  "M3 11C3 1 13 1 13 11v13c0 7-10 7-10 0z M19 11c0-10 10-10 10 0v13c0 7-10 7-10 0z",
  "M3 12l10-2v7L3 19z M19 10l10 2v7l-10-2z"
 ],
 [
  "M3 8h26l-1 16-10 1-2-5-2 5-10-1z",
  "M3 8h26v5H3z",
  "M10 13l6 7 6-7"
 ],
 [
  "M11 3h12v15l-10 10q-6 3-9-3-1-3 2-6l5-4z",
  "M11 3h12v5H11z M5 20l7 8q-6 2-8-4z M18 22q-4-6 5-8v4z"
 ],
 [
  "M6 11h20l3 17H3z",
  "M8 16h16v8H8z",
  "M11 13V9a5 5 0 0 1 10 0v4M8 19h16"
 ],
 [
  "M3 10q0-2 3-3l17-4 2 7h4v17H5q-2 0-2-3z",
  "M29 15H19a4 4 0 0 0 0 8h10z",
  "M4 10h21m-5 9h1"
 ],
 [
  "M2 11h28v10H2z",
  "M6 8h12v16H6z",
  "M9 12h6v8H9zM13 16h4m5 0h.4m4 0h.4"
 ],
 [
  "M2 11q6-3 12 0v6c0 9-11 8-11 0z M18 11q6-3 12 0l-1 6c0 8-11 9-11 0z",
  "M2 11q6-3 12 0v6c0 9-11 8-11 0z M18 11q6-3 12 0l-1 6c0 8-11 9-11 0z",
  "M14 13q2-2 4 0M6 15l2-2m14 2 2-2"
 ],
 [
  "M4 5q12-3 24 0-1 11-12 16Q5 16 4 5z",
  "M16 18l5 5-5 6-5-6z",
  "M7 11l3-2m12 0 3 2"
 ],
 [
  "M11 2h10l1 7q8 7 0 14l-1 7H11l-1-7q-8-7 0-14z",
  "M11 2h10l1 6H10z M10 24h12l-1 6H11z",
  "M25 16a9 9 0 1 1-18 0 9 9 0 0 1 18 0M16 11v5l4 2"
 ],
 [
  "M11 3h10v5h-3v4h8v17H6V12h8V8h-3z",
  "M6 17h20v8H6z M11 3h10v5H11z",
  "M13 21h6"
 ],
 [
  "M29 15a13 10 0 1 1-26 0 13 10 0 1 1 26 0 M24 15a8 6 0 1 1-16 0 8 6 0 1 1 16 0",
  "M11 20h10v8H11z",
  "M14 24h4M6 9l4 3m12 0 4-3"
 ],
 [
  "M10 4q6 5 12 0l8 6-4 6-4-3v16H10V13l-4 3-4-6z",
  "M10 4L2 10l4 6 4-3z M22 4l8 6-4 6-4-3z",
  "M13 13h6l-4 10"
 ],
 [
  "M5 6h22v16H5z M5 22l-3 4h28l-3-4z",
  "M9 10h14v8H9z",
  "M14 16l4-4"
 ],
 [
  "M3 18V15a13 13 0 1 1 26 0v8h-4v-8a9 9 0 1 0-18 0v8H3z",
  "M3 16h7v12H5q-2 0-2-3z M29 16h-7v12h5q2 0 2-3z"
 ],
 [
  "M7 4q4 5 8 0l6 4-3 6-2-1v8H6v-8l-2 1-3-6z",
  "M15 16h13l2 13h-7l-2-5-1 5h-7z",
  "M15 19h13"
 ],
 [
  "M8 3h16l3 26h-8l-3-15-3 15H5z",
  "M6 13h6v7H6z M20 13h6v7h-6z",
  "M8 7h16m-8 0v6"
 ],
 [
  "M16 9L2 17h28z",
  "M9 14l7 4 7-4 6 5-4 4-3-2v8H10v-8l-3 2-4-4z",
  "M13 5a3 3 0 1 1 3 3v2m0 8v11"
 ]
]
export const labels='All Shoes Hoodies Jackets T-Shirts Polos Sweaters Jeans Shorts Vests Hats Slides Underwear Socks Bags Wallets Belts Glasses Necklaces Watches Perfume Bracelets Jerseys Tech Headphones Sets Pants Outfits'.split(' ')
const zh='全部 鞋子 连帽衫 夹克 T恤 Polo衫 毛衣 牛仔裤 短裤 马甲 帽子 拖鞋 内衣 袜子 包袋 钱包 腰带 眼镜 项链 手表 香水 手链 球衣 数码 耳机 套装 长裤 穿搭'.split(' ')
export const rules=[null,null,/hoodie|hooded sweatshirt/i,null,/t[- ]?shirt|\btee\b/i,/polo[ -]?(shirt|collar)|collar(ed)? polo|polo$/i,/sweater|pullover|cardigan|knitwear/i,/jeans/i,/^(?!.*(?:boxer|brief)).*shorts/i,/\bvests?\b/i,null,/slide|slipper/i,/underwear|brief|boxer|lingerie|\bbra\b/i,/sock/i,/bags?\b|backpack|tote|duffel/i,/wallet|card holder/i,/\bbelt/i,/glasses|eyewear|sunglass/i,/necklace|pendant/i,/watch/i,/perfume|fragrance|parfum/i,/bracelet|bangle/i,null,null,/headphone|earbud|earphone|airpods/i,null,/pants|trousers|jogger/i,/outfit|tracksuit|matching set|two.piece set/i]
const direct={0:'spreadsheet',1:'shoes',3:'jackets',10:'headwear',22:'jerseys',23:'electronics',25:'sets'}
export const destination=i=>direct[i]?'/'+direct[i]+'/':'/spreadsheet/?group='+labels[i].toLowerCase()
const localized={
"de": [
"Alle","Schuhe","Hoodies","Jacken","T-Shirts","Polos","Pullover","Jeans","Shorts","Westen","Mützen","Slides","Unterwäsche","Socken","Taschen","Geldbörsen","Gürtel","Brillen","Ketten","Uhren","Parfum","Armbänder","Trikots","Technik","Kopfhörer","Sets","Hosen","Outfits"
],"fr": [
"Tout","Chaussures","Sweats","Vestes","T-shirts","Polos","Pulls","Jeans","Shorts","Gilets","Casquettes","Claquettes","Sous-vêtements","Chaussettes","Sacs","Portefeuilles","Ceintures","Lunettes","Colliers","Montres","Parfums","Bracelets","Maillots","Tech","Casques","Ensembles","Pantalons","Tenues"
],"es": [
"Todo","Calzado","Sudaderas","Chaquetas","Camisetas","Polos","Jerséis","Vaqueros","Shorts","Chalecos","Gorras","Chanclas","Ropa interior","Calcetines","Bolsos","Carteras","Cinturones","Gafas","Collares","Relojes","Perfumes","Pulseras","Camisetas deportivas","Tecnología","Auriculares","Conjuntos","Pantalones","Atuendos"
],"it": [
"Tutto","Scarpe","Felpe","Giacche","T-shirt","Polo","Maglioni","Jeans","Shorts","Gilet","Cappelli","Ciabatte","Intimo","Calze","Borse","Portafogli","Cinture","Occhiali","Collane","Orologi","Profumi","Bracciali","Maglie","Tech","Cuffie","Completi","Pantaloni","Outfit"
],"pt": [
"Tudo","Calçados","Moletons","Jaquetas","Camisetas","Polos","Suéteres","Jeans","Shorts","Coletes","Bonés","Chinelos","Roupa íntima","Meias","Bolsas","Carteiras","Cintos","Óculos","Colares","Relógios","Perfumes","Pulseiras","Camisas","Tech","Fones","Conjuntos","Calças","Looks"
],"nl": [
"Alles","Schoenen","Hoodies","Jassen","T-shirts","Polo’s","Truien","Jeans","Shorts","Vesten","Petten","Slippers","Ondergoed","Sokken","Tassen","Portemonnees","Riemen","Brillen","Kettingen","Horloges","Parfum","Armbanden","Shirts","Tech","Koptelefoons","Sets","Broeken","Outfits"
],"pl": [
"Wszystko","Buty","Bluzy","Kurtki","Koszulki","Polo","Swetry","Jeansy","Szorty","Kamizelki","Czapki","Klapki","Bielizna","Skarpety","Torby","Portfele","Paski","Okulary","Naszyjniki","Zegarki","Perfumy","Bransoletki","Koszulki sportowe","Elektronika","Słuchawki","Zestawy","Spodnie","Stroje"
],"sv": [
"Alla","Skor","Huvtröjor","Jackor","T-shirts","Pikéer","Tröjor","Jeans","Shorts","Västar","Kepsar","Tofflor","Underkläder","Strumpor","Väskor","Plånböcker","Bälten","Glasögon","Halsband","Klockor","Parfym","Armband","Matchtröjor","Teknik","Hörlurar","Set","Byxor","Outfits"
],"fi": [
"Kaikki","Kengät","Hupparit","Takit","T-paidat","Pikeet","Neuleet","Farkut","Shortsit","Liivit","Lippikset","Sandaalit","Alusasut","Sukat","Laukut","Lompakot","Vyöt","Lasit","Kaulakorut","Kellot","Hajuvedet","Rannekorut","Pelipaidat","Tekniikka","Kuulokkeet","Setit","Housut","Asut"
],"da": [
"Alle","Sko","Hættetrøjer","Jakker","T-shirts","Poloer","Trøjer","Jeans","Shorts","Veste","Kasketter","Sandaler","Undertøj","Sokker","Tasker","Punge","Bælter","Briller","Halskæder","Ure","Parfume","Armbånd","Spilletrøjer","Teknik","Høretelefoner","Sæt","Bukser","Outfits"
],"no": [
"Alle","Sko","Hettegensere","Jakker","T-skjorter","Poloer","Gensere","Jeans","Shorts","Vester","Capser","Sandaler","Undertøy","Sokker","Vesker","Lommebøker","Belter","Briller","Halskjeder","Klokker","Parfyme","Armbånd","Drakter","Teknologi","Hodetelefoner","Sett","Bukser","Antrekk"
],"ro": [
"Toate","Pantofi","Hanorace","Geci","Tricouri","Polo","Pulovere","Blugi","Șorturi","Veste","Șepci","Papuci","Lenjerie","Șosete","Genți","Portofele","Curele","Ochelari","Coliere","Ceasuri","Parfumuri","Brățări","Tricouri sport","Tech","Căști","Seturi","Pantaloni","Ținute"
],"cs": [
"Vše","Boty","Mikiny","Bundy","Trička","Pola","Svetry","Džíny","Kraťasy","Vesty","Čepice","Pantofle","Prádlo","Ponožky","Tašky","Peněženky","Pásky","Brýle","Náhrdelníky","Hodinky","Parfémy","Náramky","Dresy","Technika","Sluchátka","Sady","Kalhoty","Outfity"
],"hu": [
"Mind","Cipők","Kapucnisok","Dzsekik","Pólók","Gallérosak","Pulóverek","Farmerek","Rövidnadrág","Mellények","Sapkák","Papucsok","Fehérnemű","Zoknik","Táskák","Pénztárcák","Övek","Szemüvegek","Nyakláncok","Órák","Parfümök","Karkötők","Mezek","Technika","Fejhallgatók","Szettek","Nadrágok","Öltözékek"
],"el": [
"Όλα","Παπούτσια","Φούτερ","Μπουφάν","Μπλουζάκια","Πόλο","Πουλόβερ","Τζιν","Σορτς","Γιλέκα","Καπέλα","Παντόφλες","Εσώρουχα","Κάλτσες","Τσάντες","Πορτοφόλια","Ζώνες","Γυαλιά","Κολιέ","Ρολόγια","Αρώματα","Βραχιόλια","Φανέλες","Τεχνολογία","Ακουστικά","Σετ","Παντελόνια","Σύνολα"
],"tr": [
"Tümü","Ayakkabı","Kapüşonlu","Ceket","Tişört","Polo","Kazak","Kot","Şort","Yelek","Şapka","Terlik","İç giyim","Çorap","Çanta","Cüzdan","Kemer","Gözlük","Kolye","Saat","Parfüm","Bileklik","Forma","Teknoloji","Kulaklık","Takım","Pantolon","Kombin"
],"uk": [
"Усе","Взуття","Худі","Куртки","Футболки","Поло","Светри","Джинси","Шорти","Жилети","Кепки","Шльопанці","Білизна","Шкарпетки","Сумки","Гаманці","Ремені","Окуляри","Намиста","Годинники","Парфуми","Браслети","Джерсі","Техніка","Навушники","Комплекти","Штани","Образи"
],"ja": [
"すべて","靴","パーカー","ジャケット","Tシャツ","ポロシャツ","セーター","ジーンズ","ショーツ","ベスト","帽子","サンダル","下着","靴下","バッグ","財布","ベルト","眼鏡","ネックレス","腕時計","香水","ブレスレット","ユニフォーム","家電","ヘッドホン","セット","パンツ","コーデ"
],"ko": [
"전체","신발","후드","재킷","티셔츠","폴로","니트","청바지","반바지","조끼","모자","슬리퍼","속옷","양말","가방","지갑","벨트","안경","목걸이","시계","향수","팔찌","유니폼","전자제품","헤드폰","세트","바지","코디"
],"ar": [
"الكل","أحذية","هوديز","سترات","تيشيرتات","بولو","كنزات","جينز","شورتات","صديريات","قبعات","شباشب","ملابس داخلية","جوارب","حقائب","محافظ","أحزمة","نظارات","قلائد","ساعات","عطور","أساور","قمصان رياضية","تقنية","سماعات","أطقم","بناطيل","إطلالات"
]
}
export const groupName=(i,lang)=>lang==='zh'?zh[i]:(localized[lang]||labels)[i]
export function badge(i){
 const [shape,panel,detail]=drawings[i]
 return `<svg aria-hidden="true" viewBox="0 0 32 32"><path d="${shape}" fill="var(--fabric)" fill-rule="evenodd"/><path d="${panel}" fill="var(--accent)"/>${detail?`<path d="${detail}"/>`:''}</svg>`
}
export function groupTile(i,lang){
 return '<a href="'+destination(i)+'"><i class="deptIcon">'+badge(i)+'</i><span>'+groupName(i,lang)+'</span></a>'
}
