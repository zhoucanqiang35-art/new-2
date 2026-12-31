// Keep stable brand keys for URLs, catalog membership and logo files.
import {norm} from './search-tools.js?v=36'
const labels={
 en:'Nike|Adidas|New Balance|ASICS|Carhartt|Moncler|UGG|Jordan|Puma|Stussy|Supreme|Lacoste|Salomon|Stone Island|Timberland|Birkenstock|Arc’teryx|Vans|Converse|Burberry|Bape|North Face|Yeezy|Chrome Hearts|Corteiz|Ralph Lauren|Trapstar|Louis Vuitton|Gucci|Balenciaga|Dior|Prada|Hoka|Onitsuka Tiger|Bottega Veneta|Comme des Garçons|Oakley',
 zh:'耐克|阿迪达斯|新百伦|亚瑟士|卡哈特|盟可睐|UGG|乔丹|彪马|斯图西|Supreme|拉科斯特|萨洛蒙|石头岛|添柏岚|勃肯|始祖鸟|范斯|匡威|博柏利|猿人头|北面|椰子|克罗心|Corteiz|拉夫劳伦|Trapstar|路易威登|古驰|巴黎世家|迪奥|普拉达|霍卡|鬼塚虎|葆蝶家|川久保玲|欧克利',
 ja:'ナイキ|アディダス|ニューバランス|アシックス|カーハート|モンクレール|アグ|ジョーダン|プーマ|ステューシー|シュプリーム|ラコステ|サロモン|ストーンアイランド|ティンバーランド|ビルケンシュトック|アークテリクス|ヴァンズ|コンバース|バーバリー|ベイプ|ノースフェイス|イージー|クロムハーツ|コーテイズ|ラルフローレン|トラップスター|ルイ・ヴィトン|グッチ|バレンシアガ|ディオール|プラダ|ホカ|オニツカタイガー|ボッテガ・ヴェネタ|コム デ ギャルソン|オークリー',
 ko:'나이키|아디다스|뉴발란스|아식스|칼하트|몽클레르|어그|조던|푸마|스투시|슈프림|라코스테|살로몬|스톤 아일랜드|팀버랜드|버켄스탁|아크테릭스|반스|컨버스|버버리|베이프|노스페이스|이지|크롬하츠|코르테이즈|랄프 로렌|트랩스타|루이 비통|구찌|발렌시아가|디올|프라다|호카|오니츠카 타이거|보테가 베네타|꼼데가르송|오클리',
 ar:'نايكي|أديداس|نيو بالانس|أسيكس|كارهارت|مونكلير|أغ|جوردن|بوما|ستوسي|سوبريم|لاكوست|سالومون|ستون آيلاند|تمبلاند|بيركنستوك|أركتيريكس|فانس|كونفرس|بربري|بيب|ذا نورث فيس|ييزي|كروم هارتس|كورتيز|رالف لورين|ترابستار|لوي فيتون|غوتشي|بالنسياغا|ديور|برادا|هوكا|أونيتسوكا تايغر|بوتيغا فينيتا|كوم دي غارسون|أوكلي',
 ru:'Найк|Адидас|Нью Баланс|Асикс|Кархартт|Монклер|Угг|Джордан|Пума|Стусси|Суприм|Лакост|Саломон|Стоун Айленд|Тимберленд|Биркеншток|Арктерикс|Ванс|Конверс|Барберри|Бейп|Норт Фейс|Изи|Кром Хартс|Кортез|Ральф Лорен|Трапстар|Луи Виттон|Гуччи|Баленсиага|Диор|Прада|Хока|Оницука Тайгер|Боттега Венета|Ком де Гарсон|Окли',
 uk:'Найк|Адідас|Нью Беленс|Асікс|Кархартт|Монклер|Угг|Джордан|Пума|Стуссі|Супрім|Лакост|Саломон|Стоун Айленд|Тімберленд|Біркеншток|Арктерікс|Ванс|Конверс|Барберрі|Бейп|Норт Фейс|Ізі|Кром Хартс|Кортез|Ральф Лорен|Трапстар|Луї Віттон|Гуччі|Баленсіага|Діор|Прада|Хока|Оніцука Тайгер|Боттега Венета|Ком де Гарсон|Оклі',
 el:'Νάικι|Αντίντας|Νιου Μπάλανς|Άσικς|Κάρχαρτ|Μονκλέρ|Αγκ|Τζόρνταν|Πούμα|Στούσι|Σουπρίμ|Λακόστ|Σάλομον|Στόουν Άιλαντ|Τίμπερλαντ|Μπίρκενστοκ|Αρκτέρυξ|Βανς|Κόνβερς|Μπέρμπερι|Μπέιπ|Νορθ Φέις|Γίζι|Κρομ Χαρτς|Κορτέιζ|Ραλφ Λόρεν|Τραπστάρ|Λουί Βιτόν|Γκούτσι|Μπαλενσιάγκα|Ντιόρ|Πράντα|Χόκα|Ονιτσούκα Τάιγκερ|Μποτέγκα Βενέτα|Κομ ντε Γκαρσόν|Όκλεϊ'
}
const keys=labels.en.split('|')
const aliases=new Map(),tables=new Map()
for(const [lang,line] of Object.entries(labels)){
 const names=line.split('|')
 tables.set(lang,new Map(keys.map((key,i)=>[key,names[i]])))
 names.forEach((name,i)=>aliases.set(norm(name),norm(keys[i])))
}
export const brandLabel=(key,lang)=>tables.get(lang)?.get(key)||key
export const brandTerm=value=>aliases.get(norm(value))
export function localTitle(value,lang){
 if(!tables.has(lang)||lang==='en')return value
 return value.replace(pattern,word=>brandLabel(spellings.get(norm(word)),lang))
}
const spellings=new Map(keys.map(key=>[norm(key),key]))
const pattern=new RegExp('(?<![a-zA-Z])('+keys.join('|').replace('Arc’teryx',"Arc[’']?teryx")+')(?![a-zA-Z])','gi')
