"""Normalize generated translations, including copied catalog terminology."""
import argparse
import json
import re
import unicodedata
from pathlib import Path

TERMS = ['crew socks','socks','baseball cap','cap','beanie','sneakers','t-shirt','shirt','hoodie','jacket','jeans','shorts','bag','watch','bracelet','earbuds','headphones','football jersey','collection','styles']
# Product terms are localized only when the model copied a title instead of translating it.
GLOSSARY = {
 'de':'Wadensocken|Socken|Baseballkappe|Kappe|Strickmütze|Sneaker|T-Shirt|Hemd|Kapuzenpullover|Jacke|Jeans|kurze Hose|Tasche|Uhr|Armband|kabellose Ohrhörer|Kopfhörer|Fußballtrikot|Kollektion|Varianten',
 'fr':'Chaussettes mi-mollet|chaussettes|casquette de baseball|casquette|bonnet|baskets|t-shirt|chemise|sweat à capuche|veste|jean|short|sac|montre|bracelet|écouteurs|casque audio|maillot de football|collection|modèles',
 'es':'Calcetines de media caña|calcetines|gorra de béisbol|gorra|gorro|zapatillas|camiseta|camisa|sudadera con capucha|chaqueta|vaqueros|pantalones cortos|bolso|reloj|pulsera|auriculares internos|auriculares|camiseta de fútbol|colección|modelos',
 'it':'Calzini medi|calzini|cappellino da baseball|cappellino|berretto|scarpe da ginnastica|maglietta|camicia|felpa con cappuccio|giacca|jeans|pantaloncini|borsa|orologio|bracciale|auricolari|cuffie|maglia da calcio|collezione|modelli',
 'nl':'Halfhoge sokken|sokken|baseballpet|pet|muts|sportschoenen|T-shirt|overhemd|capuchontrui|jas|spijkerbroek|korte broek|tas|horloge|armband|oordopjes|koptelefoon|voetbalshirt|collectie|uitvoeringen',
 'pt':'Meias de cano médio|meias|boné de beisebol|boné|gorro|tênis|camiseta|camisa|moletom com capuz|jaqueta|calça jeans|bermuda|bolsa|relógio|pulseira|fones intra-auriculares|fones de ouvido|camisa de futebol|coleção|modelos',
 'pl':'Skarpety do połowy łydki|skarpetki|czapka bejsbolowa|czapka z daszkiem|czapka dzianinowa|buty sportowe|koszulka|koszula|bluza z kapturem|kurtka|dżinsy|szorty|torba|zegarek|bransoletka|słuchawki douszne|słuchawki|koszulka piłkarska|kolekcja|wersje',
 'sv':'Halvhöga strumpor|strumpor|baseballkeps|keps|stickad mössa|gympaskor|T-tröja|skjorta|huvtröja|jacka|jeans|kortbyxor|väska|armbandsur|armband|öronsnäckor|hörlurar|fotbollströja|kollektion|varianter',
 'zh-CN':'中筒袜|袜子|棒球帽|帽子|针织帽|运动鞋|T 恤|衬衫|连帽衫|夹克|牛仔裤|短裤|包袋|手表|手链|入耳式耳机|头戴式耳机|足球球衣|系列|款式',
 'da':'Halvhøje strømper|strømper|baseballkasket|kasket|strikhue|sportssko|T-shirt|skjorte|hættetrøje|jakke|cowboybukser|korte bukser|taske|armbåndsur|armbånd|øretelefoner|hovedtelefoner|fodboldtrøje|kollektion|varianter',
 'fi':'Puolipitkät sukat|sukat|baseball-lippis|lippis|pipo|lenkkarit|T-paita|kauluspaita|huppari|takki|farkut|shortsit|laukku|rannekello|rannekoru|nappikuulokkeet|kuulokkeet|jalkapallopaita|mallisto|mallit',
 'ru':'Носки средней высоты|носки|бейсболка|кепка|вязаная шапка|кроссовки|футболка|рубашка|толстовка с капюшоном|куртка|джинсы|шорты|сумка|часы|браслет|внутриканальные наушники|наушники|футбольная майка|коллекция|варианты',
 'uk':'Шкарпетки середньої висоти|шкарпетки|бейсболка|кепка|в’язана шапка|кросівки|футболка|сорочка|толстовка з капюшоном|куртка|джинси|шорти|сумка|годинник|браслет|внутрішньоканальні навушники|навушники|футбольна футболка|колекція|варіанти',
 'tr':'Orta boy çorap|çorap|beyzbol şapkası|şapka|örgü bere|spor ayakkabı|tişört|gömlek|kapüşonlu üst|ceket|kot pantolon|şort|çanta|kol saati|bileklik|kulak içi kulaklık|kulaklık|futbol forması|koleksiyon|modeller',
 'ar':'جوارب متوسطة الطول|جوارب|قبعة بيسبول|قبعة|قبعة محبوكة|أحذية رياضية|قميص قصير الأكمام|قميص|سترة بغطاء رأس|سترة|بنطال جينز|سروال قصير|حقيبة|ساعة|سوار|سماعات أذن|سماعات رأس|قميص كرة قدم|مجموعة|تصاميم',
 'hi':'मध्यम लंबाई के मोज़े|मोज़े|बेसबॉल टोपी|टोपी|बुनी हुई टोपी|स्पोर्ट्स जूते|टी-शर्ट|कमीज़|टोपी वाली स्वेटशर्ट|जैकेट|जीन्स|छोटी पैंट|बैग|घड़ी|कंगन|कान में लगने वाले ईयरबड|हेडफ़ोन|फ़ुटबॉल जर्सी|संग्रह|मॉडल',
 'id':'Kaus kaki pertengahan betis|kaus kaki|topi bisbol|topi|kupluk|sepatu olahraga|kaus|kemeja|jaket bertudung|jaket|celana jins|celana pendek|tas|jam tangan|gelang|earbud|headphone|seragam sepak bola|koleksi|model',
 'vi':'Tất cổ vừa|tất|mũ bóng chày|mũ lưỡi trai|mũ len|giày thể thao|áo thun|áo sơ mi|áo có mũ|áo khoác|quần bò|quần đùi|túi|đồng hồ|vòng tay|tai nghe nhét tai|tai nghe chụp tai|áo đấu bóng đá|bộ sưu tập|kiểu',
 'th':'ถุงเท้าครึ่งแข้ง|ถุงเท้า|หมวกเบสบอล|หมวกแก๊ป|หมวกไหมพรม|รองเท้าผ้าใบ|เสื้อยืด|เสื้อเชิ้ต|เสื้อมีฮู้ด|เสื้อแจ็กเก็ต|กางเกงยีนส์|กางเกงขาสั้น|กระเป๋า|นาฬิกา|สร้อยข้อมือ|หูฟังอินเอียร์|หูฟังครอบหู|เสื้อฟุตบอล|คอลเลกชัน|รูปแบบ',
 'ja':'クルーソックス|靴下|ベースボールキャップ|キャップ|ニット帽|スニーカー|Tシャツ|シャツ|パーカー|ジャケット|ジーンズ|ショートパンツ|バッグ|腕時計|ブレスレット|イヤホン|ヘッドホン|サッカーユニフォーム|コレクション|バリエーション',
 'ko':'중목 양말|양말|야구 모자|모자|니트 비니|운동화|티셔츠|셔츠|후드티|재킷|청바지|반바지|가방|손목시계|팔찌|이어폰|헤드폰|축구 유니폼|컬렉션|스타일',
}
REVIEWED_CREW_SOCKS = {
 'de':'Orb-Grafik – halbhohe Socken', 'fr':'Chaussettes mi-mollet à motif Orb',
 'es':'Calcetines de media caña con motivo Orb', 'it':'Calzini medi con motivo Orb',
 'nl':'Halfhoge sokken met Orb-motief', 'pt':'Meias de cano médio com estampa Orb',
 'pl':'Skarpetki do połowy łydki z motywem Orb', 'sv':'Halvhöga strumpor med Orb-motiv',
 'zh-CN':'球形图案中筒袜', 'da':'Halvhøje strømper med Orb-motiv',
 'fi':'Puolipitkät sukat Orb-kuviolla', 'ru':'Носки средней высоты с рисунком Orb',
 'uk':'Шкарпетки середньої висоти з малюнком Orb', 'tr':'Orb desenli orta boy çorap',
 'ar':'جوارب متوسطة الطول بنقشة Orb', 'hi':'Orb डिज़ाइन वाले मध्यम लंबाई के मोज़े',
 'id':'Kaus kaki pertengahan betis bermotif Orb', 'vi':'Tất cổ vừa họa tiết Orb',
 'th':'ถุงเท้าครึ่งแข้งลาย Orb', 'ja':'Orb柄のクルーソックス', 'ko':'Orb 그래픽 중목 양말',
}
PATTERN = re.compile(r'(?<!\w)(?:'+ '|'.join(re.escape(term) for term in sorted(TERMS,key=len,reverse=True)) +r')(?!\w)',re.I)
BRAND_SPELLINGS = {
    'iTaoBuy': re.compile(r'(?i)i\s*tao\s*(?:buy|acheter|kaufen|comprar|comprare|kopen|kup|köp|køb|beli|satın al|покупать|покупка)'),
    'Weidian': re.compile(r'(?i)\bwei\s*di[ae]n\b'),
    'Findspreadsheet': re.compile(r'(?i)\bfind\s*spreadsheet\b'),
}
EAST_ASIAN_SPACING = re.compile(r'(?<=[\u3400-\u9fff\u3040-\u30ff\u0e00-\u0e7f]) (?=[\u3400-\u9fff\u3040-\u30ff\u0e00-\u0e7f])')

def normalized(text):
    text=unicodedata.normalize('NFKC',text).casefold()
    return ''.join(char for char in text if char.isalnum())

def clean(text, locale, source=''):
    text=' '.join(text.replace('▁',' ').replace('@@ ','').split())
    text=''.join(str(unicodedata.decimal(char)) if char.isdecimal() else char for char in text)
    text=re.sub(r'112[,.\s]233','112233',text)
    text=re.sub(r'445[,.\s]566','445566',text)
    if locale in ('zh-CN','ja','th'):
        text=EAST_ASIAN_SPACING.sub('',text)
    for brand, variants in BRAND_SPELLINGS.items():
        if brand.casefold() in source.casefold():
            text=variants.sub(brand,text)
    return text

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('--repo',type=Path,default=Path.cwd())
    args=cli.parse_args()
    catalog=json.loads((args.repo/'public/data/catalog.json').read_text())
    source={row['id']:row['name'] for row in catalog}
    categories={row['id']:row['category'] for row in catalog}
    rows=(args.repo/'src/lib/catalog-language.js').read_text()
    category_names=re.search(r'const categoryIds = \[(.*?)\];',rows,re.S).group(1)
    category_ids=re.findall(r"'([^']+)'",category_names)
    for file in (args.repo/'public/locales').glob('*.json'):
        locale=file.stem
        row=re.search(r"(?m)^  (?:"+re.escape(locale)+"|'"+re.escape(locale)+r"'): '([^']+)'", rows)
        assert row,locale
        names=dict(zip(category_ids,row.group(1).split('|'),strict=True))
        words=dict(zip(TERMS,GLOSSARY[locale].split('|'),strict=True))
        pack=json.loads(file.read_text())
        count=0
        for id,value in pack['titles'].items():
            translated=clean(value,locale,source[id])
            if not translated or normalized(translated)==normalized(source[id]):
                repaired=PATTERN.sub(lambda match: words[match.group(0).lower()],translated or source[id])
                if normalized(repaired)==normalized(source[id]):
                    repaired=names[categories[id]]+' · '+source[id]
                translated=repaired
                count+=1
            pack['titles'][id]=translated
        pack['titles']['7869696051']=REVIEWED_CREW_SOCKS[locale]
        pack['ui']={key:clean(value,locale,key) for key,value in pack['ui'].items()}
        for title,id in {'Backpack':'7680131926','Graphic T-Shirt Collection':'7871821866'}.items():
            pack['ui'][title]=pack['titles'][id]
        if locale=='fr':
            pack['ui']['and crop to the item you want before comparing the results.'] = 'et recadrez la photo autour du produit avant de comparer les résultats.'
        file.write_text(json.dumps(pack,ensure_ascii=False,separators=(',',':'))+'\n')
        print(locale,'copied titles normalized:',count)

if __name__=='__main__': main()
