import {usdLabel} from './price.js'
import {walk} from './walk.js'
import {articles} from './config.js'
import {groupTile,labels as departments} from './departments.js'
import {register,buy,slugs,cats,icons} from './config.js'
import {copy} from './locales.js'
export const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const launch=(label,cls='')=>`<a class="${cls}" href="${register}" target="_blank" rel="sponsored noopener">${label}</a>`
export const settings=['en','zh','de','fr','es','it','pt','nl','pl','sv','fi','da','no','ro','cs','hu','el','tr','uk','ja','ko','ar']
export function mast(lang='en',t=x=>x){
const join='Join litbuy'
const links=`<a href="/spreadsheet/">LitBuy Spreadsheet</a><a href="/image-search/">${t("Image search")}</a><a href="/blog/">${lang==='en'?'Guides':t('Buying guides')}</a>`
return `<div class="mast"><a href="/" class="word"><img src="/favicon.ico" alt="">LitBuy<span>MAX</span></a><nav>${links}<a href="/how-to-buy/">${t('How to buy')}</a><button data-open="tools" aria-expanded="false">${lang==='zh'?'工具':t('Tools')}</button></nav><div class="maxActions"><div id="preferences"><button>EN</button><button>USD</button></div>${launch(join,'ink desktopJoin')}<button class="burger" data-open="tools" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 5h18M3 12h18M3 19h18"/></svg></button></div>
<div class="drawer" hidden><div>${links}<a href="/qc-photos/">${t('QC photos')}</a><a href="/how-to-buy/">${t('How to buy')}</a><a href="/faq/">${t("FAQ")}</a><a href="/saved/">${t('Saved finds')} <b id="count"></b></a><a href="/compare/">${t('Compare')}</a></div>${launch(join,'ink')}</div></div>`
}
// Curated shelves only affect the homepage. The catalog retains its full ranking.
const previous=new Set(["1034", "1490", "15", "1542", "1565", "1569", "1609", "1618", "1625", "1636", "1641", "1642", "1677", "1722", "1807", "1863", "1870", "2", "2003", "2087", "2095", "2146", "2233", "2236", "2321", "2345", "2352", "2356", "2386", "24", "2405", "2419", "2426", "2429", "2434", "2435", "2436", "2517", "2626", "2654", "2858", "2902", "2929", "2931", "3156", "3159", "3273", "3317", "3404", "3427", "3834", "3950", "3964", "4105", "4158", "4166", "4283", "4294", "4595", "4597", "4703", "4741", "4764", "4787", "4806", "4811", "4888", "4905", "4908", "5", "513", "542", "5457", "555", "5572", "5835", "5851", "5892", "5909", "5942", "5944", "5945", "5963", "5979", "5982", "6284", "6297", "6590", "6696", "6767", "6814", "7004", "7041", "7042", "7043", "7073", "7075", "7076", "7078", "7084", "7089", "7091", "7096", "7107", "7113", "7370", "739", "7431", "7487", "7608", "7660", "7686", "7689", "7698", "7702", "7773", "7778", "7799", "8344", "8352", "8389", "8395", "8548", "8601", "8640", "8643", "8648", "8649", "8656", "8779", "8802", "8820", "8829", "8841", "8874", "8895", "8898", "8906", "8925", "8928", "908"])
export const freshPool=all=>all.filter(x=>!previous.has(x.i))
const featuredIds=["3740", "7069", "7508", "7064", "5962", "8287", "8175", "7047", "5915", "7050", "6250", "2270", "8397", "5964", "7079", "8381", "7065", "5967", "7110", "8174", "7090", "3750", "7095", "7049", "4937", "7053", "7052", "8358"]
export const featuredName=lang=>['Featured Photos','精选图片','Bildauswahl','Photos à la une','Fotos destacadas','Foto in evidenza','Fotos em destaque','Uitgelichte foto’s','Wybrane zdjęcia','Utvalda bilder','Valitut kuvat','Udvalgte billeder','Utvalgte bilder','Fotografii alese','Vybrané fotky','Kiemelt képek','Επιλεγμένες εικόνες','Seçili fotoğraflar','Вибрані фото','おすすめ写真','추천 사진','صور مختارة'][settings.indexOf(lang)]||'Featured Photos'
const costGuide=['How to estimate the delivered price','如何估算到手价','Gesamtkosten berechnen','Estimer le coût total','Calcula el coste total','Stima del costo totale','Calcular o custo total','Totale kosten berekenen','Jak obliczyć łączny koszt','Beräkna totalkostnaden','Laske kokonaishinta','Beregn den samlede pris','Beregn totalprisen','Estimarea costului total','Jak spočítat celkovou cenu','A teljes költség kiszámítása','Υπολογισμός συνολικού κόστους','Toplam maliyeti hesaplama','Розрахунок повної вартості','送料込みの総額を計算する','배송비 포함 총액 계산','تقدير التكلفة الإجمالية']
export function picks(all){
 const pool=all.filter(x=>x.n>0&&!x.ref&&!qcSpotlight.some(([id])=>id===x.i))
 const byId=new Map(pool.map(x=>[x.i,x]))
 return [...new Set([...featuredIds.map(id=>byId.get(id)).filter(Boolean),...freshPool(pool),...pool])].slice(0,28)
}
export function tile(x,n,price,title,lang){
return `<article class="listing"><a href="/product/${x.i}/" class="productLink"><div class="cover"><img src="${x.cover||x.img}" ${x.cover&&x.cover!==x.img?`data-listing="${x.img}"`:''} data-img="${x.i}" alt="" ${n>8?'loading="lazy"':''}>${n?'<b>'+n+'</b>':''}${x.n?'':'<small>Weidian</small>'}</div><span>${title(x)}</span></a>${x.n?`<a href="/product/${x.i}/?qc=1" class="qcLink" aria-label="QC · ${title(x)}">${icons('camera')} QC · ${x.n}</a>`:''}<div class="cost"><strong data-quote="${x.i}">${price(x)}</strong><a href="${buy(x.w)}" rel="sponsored noopener" target="_blank" class="ink" aria-label="${copy[lang][4]} · ${title(x)}">${copy[lang][4]}</a></div></article>`
}
const categoryLabels=Object.fromEntries(settings.map((key,i)=>[key,['Categories','商品类别','Kategorien','Catégories','Categorías','Categorie','Categorias','Categorieën','Kategorie','Kategorier','Kategoriat','Kategorier','Kategorier','Categorii','Kategorie','Kategóriák','Κατηγορίες','Kategoriler','Категорії','カテゴリー','카테고리','الفئات'][i]]))
const qcSpotlight=[["3286", "/history/83/8320a2fe2ad8bb185c69345e.webp"], ["639", "/history/1e/1eddbdcd657582c4fa015362.webp"], ["3665", "/history/8a/8a85dda4dcaf5ab2eed2f044.webp"], ["1964", "/history/ea/ea46373dca8f53156f5edcf1.webp"], ["7738", "/history/31/317773d940fa5587a55d206a.webp"], ["3164", "/history/54/542038357c4b70c36a5ab9bb.webp"], ["6754", "/history/2c/2c5cdc5eceb9d05b6c3d68b9.webp"], ["2319", "/history/a0/a01c373024d043901baa1c96.webp"], ["8889", "/history/57/57c6ba28ea4c8d153367af64.webp"], ["1627", "/history/7c/7c7751bda504879373369965.webp"], ["2819", "/history/f8/f8f39d8ce34be57343e6d3f5.webp"], ["7108", "/p/q7108.webp"], ["4027", "/history/a8/a88e5ff60dc6000e36355dcf.webp"], ["8850", "/history/62/628813ac4ea4071bbb8dc184.webp"], ["7844", "/history/7b/7bd8819acbf7ad8c2ee5728b.webp"], ["5843", "/history/d9/d9afb4288e834090b1e33071.webp"], ["8651", "/history/55/55798ff37d6a70a194021bd1.webp"], ["2276", "/history/92/92c28dbb2e2b622a3a31a983.webp"]]
export function paper(all,L,lang='en',price=usdLabel,title=x=>safe(x.t),t=x=>x,category=i=>cats[i],tutorials=walk){
const [,account,coupon,join,shop,lead,offer,disclose]=copy[lang],en=lang==='en',zh=lang==='zh'
const featured=featuredName(lang)
const count=all.length.toLocaleString(lang)
const tiles=(list,start)=>list.map((x,i)=>tile(x,start+i,price,title,lang)).join('')
const catsIndex=[0,1,4,2,3,7,6,5,8,9,10],num=c=>all.filter(x=>x.c===c).length.toLocaleString(lang)
const note=disclose||t('Independent guide. We may earn a commission from referral links. USD estimates exclude international shipping. Confirm prices on LitBuy.')
const ticket=`<aside class="coupon"><div class="ticket"><div class="ticketTop"><b class="ticketBrand">LITBUY MAX <i> / </i> ${en?"INVITE":coupon}</b><small>${account}</small></div><div class="ticketMid"><strong>${en?'Shipping perks':safe(coupon)}</strong><b>${en?'New account coupons':account}</b><p>${offer||t('Join LitBuy')}</p></div><div class="stubline"><div class="barcode" aria-hidden="true"></div><span>LITBUYMAX.COM</span></div>${launch('<b>'+join+'</b><small>'+(en?'View your offers after registration':t('Join LitBuy'))+'</small>','tear')}</div><p>${note}</p></aside>`
const headline='LitBuy <em>MAX</em><br>Spreadsheet'
const intro=en?'Browse '+count+' Weidian finds. Compare prices, check warehouse photos and open each listing directly on LitBuy.':zh?'浏览 '+count+' 件微店商品，比较价格、查看仓库实拍，直接前往 LitBuy 选购。':lead||t('Search products, brands or Weidian ID')
const modes=[['picks','MAX Picks'],['qc',t('With QC')]]
const qcCount=all.filter(x=>x.n>0).length.toLocaleString(lang)
const stats=`<nav class="stats"><a href="/spreadsheet/"><b>${count}</b> ${t('All finds')}</a><a href="/qc-photos/"><b>${qcCount}</b> ${t('With QC')}</a><a href="#leaders" data-do="featured">${featured} ↗</a></nav>`
return `<div class="intro"><div><h1 aria-label="LitBuy Spreadsheet by LitBuy Max">${headline}</h1><p class="wide">${intro}</p><form class="heroFind" action="/spreadsheet/"><input name="q" type="search" autocomplete="off" aria-haspopup="dialog" aria-label="${t('Search')}" placeholder="${en?'Search items, brands, categories…':zh?'搜索商品、品牌、类别…':t('Search products, brands or Weidian ID')}"><button type="button" class="snap" aria-label="${t('Image search')}">${icons('camera')}</button><button class="go" aria-label="${t('Search')}">${icons('search')}</button></form>${stats}<p class="narrow">${en||zh?'<a href="#leaders" data-do="featured">'+featured+' ↗</a> · '+t('With QC'):intro}</p>${launch('<b>'+join+'</b><span>'+coupon+'</span>','strip')}<small class="narrow">${note}</small></div>${ticket}</div>
<section class="homeBand categoryBand" id="categories"><div><h2>${categoryLabels[lang]}</h2><a href="/spreadsheet/">${t('View all')} →</a></div>
<nav>${departments.map((_,i)=>groupTile(i,lang)).join('')}</nav></section>
<section class="homeBand photoBand" id="qc-photos"><div><h2>${en?'QC Photos':t('QC photos')}</h2><a href="/qc-photos/">${t('View all')} →</a></div>
<nav>${qcSpotlight.map(([id,src])=>{
 const x=all.find(d=>d.i===id)
 if(!x?.n||x.ref)return ''
 return `<a href="/product/${id}/?qc=1"><img src="${src}" width="200" height="200" loading="lazy" alt=""><b>${icons('camera')} ${x.n}</b><span>${title(x)}</span></a>`
}).join('')}</nav></section>
<section class="workbook"><div class="bookTitle"><div class="modes">${modes.map(([k,v])=>`<button data-mode="${k}" aria-pressed="${k==='picks'}">${v}</button>`).join('')}</div><a href="#leaders" id="tabTitle" data-do="featured">${featured} ↗</a></div>

<div class="tiles picksGrid" id="leaders">${tiles(picks(all),1)}</div>
<div class="tabs"><button aria-pressed="true" data-index="-1">${t("All finds")}</button>${catsIndex.slice(0,5).map(i=>`<button data-index="${i}" aria-pressed="false">${category(i)} <small>${num(i)}</small></button>`).join('')}<a href="/spreadsheet/">${t('All finds')} ${count} →</a></div></section>
<div class="phoneCoupon">${ticket}</div>
<div class="jump"><a class="outline" href="/spreadsheet/">${en?'Open the full LitBuy Spreadsheet':t('Spreadsheet')} · ${count}</a><a class="outline" href="/image-search/">${t('Image search')}</a></div>
<section class="chapter" id="how-to-buy"><h2>${en?'How to buy on LitBuy':t('How to buy')}</h2>${guide(tutorials,lang,t,L)}<div class="jump"><a href="/how-to-buy/" class="outline">${t('How to buy')} ↗</a>${launch('Join litbuy','ink')}</div></section>
<section class="chapter" id="guides"><h2><a href="/blog/">${t('Buying guides')} →</a></h2>${library14(L,lang,t,true)}</section>
<section class="chapter about"><h2>${en?'What is a LitBuy Spreadsheet?':'LitBuy Spreadsheet'}</h2><p>${safe(L.faq[0][1])}</p></section>
<section class="chapter explain"><h2>${en?'Frequently asked questions':t('FAQ')}</h2>${[2,3,7,9,10,12,14,17].map(i=>`<details><summary>${safe(L.faq[i][0])}</summary><p>${safe(L.faq[i][1])}</p></details>`).join('')}<div class="jump"><a class="outline" href="/faq/">${t('FAQ')} · ${L.faq.length}</a>${launch(join,'ink')}</div></section>`
}
export function guide(rows=walk,lang='en',t=x=>x,L={}){
 const zh=lang==='zh'
 return `<p class="guideCaption">${zh?'前两张为本站实拍，第 3–9 张为 LitBuy 历史操作示例。商品和金额会变化，点击图片可放大。':lang==='en'?'Steps 1–2 show LitBuy MAX. Steps 3–9 use archived LitBuy screens with different example items and prices. Tap a screenshot to enlarge it.':safe(L.caption)}</p>
 <div class="lesson walkthrough14">
 <div class="steps9">${rows.map(([,h,p],i)=>`<div id="step-${i+1}"><button data-do="jump:${i}" aria-controls="guidePhoto" aria-current="${i?'false':'step'}"><b>0${i+1}</b><span><strong>${safe(h)}</strong><span class="steptext">${safe(p)}</span></span></button></div>`).join('')}</div>
 <div class="photoWrap"><div class="stage" id="guidePhoto">${rows.map(([file,h],i)=>`<article class="frame ${i?'':'current'}" ${i?'inert':''}><button data-do="tutorial:${i}"><img loading="lazy" src="/guide/${file}" alt="${safe(h)}"><small>${i<2?'LitBuy MAX':'LitBuy'} · 0${i+1}　⤢</small></button></article>`).join('')}</div>
 <div class="switches"><button data-do="earlier" aria-label="${t('Previous')}">←</button><button data-do="toggleGuide" aria-label="Play">▶</button><button data-do="later" aria-label="${t('Next')}">→</button><b class="pos">1 / 9</b></div></div></div>
 <p class="fastNote"><a href="https://litbuy.com/static/no-redirect/guides/rapidship.html">RapidShip ↗</a>　${zh?'以上演示普通下单。若选择 RapidShip，商品和预估国际运费一起付。剩余商品全部通过验货后，请在五天倒计时内检查包裹并确认寄送。':lang==='en'?'The pictures show standard checkout. With RapidShip, you pay estimated international freight upfront. When all remaining items pass QC, check your parcel during the five-day confirmation window.':safe(L.rapid)}</p>`
}
export const heading14=(path,L,fallback)=>L.headings?.[path]||L.features?.[Number(path.split('/')[1])-1]?.[0]||fallback
export function library14(L,lang='en',t=x=>x,compact=false){
 return '<div class="library14">'+articles.map((a,i)=>`<a href="/blog/${i+1}/"><b>${String(i+1).padStart(2,'0')}</b><div><strong>${safe(compact&&i===3?costGuide[settings.indexOf(lang)]:(L.features?.[i]?.[0]||t(a)))}</strong>${compact?'':'<p>'+safe(L.posts[i][0])+'</p>'}</div>↗</a>`).join('')+'</div>'
}
export function story(L,i,lang='en',t=x=>x){
 const feature=L.features?.[i],post=L.posts[i],j=[5,6,7,9,0,1,3,2,6,2][i]
 const para=s=>'<p>'+safe(s)+'</p>'
 const path=['spreadsheet','how-to-buy','qc-photos','under-30','image-search','spreadsheet','how-to-buy/#step-8','how-to-buy/#step-3','how-to-buy/#step-9','compare'][i]
 const action=['Spreadsheet','How to buy','QC photos','Under $30','Image search','Spreadsheet','How to buy','How to buy','How to buy','Compare'][i]
 return '<div class="story14">'+para(post[0])+(feature?'<h2>'+safe(feature[1])+'</h2>':'')+post.slice(1,3).map(para).join('')+(feature?'<h2>'+safe(feature[2])+'</h2>'+para(feature[3]):'')+post.slice(3).map(para).join('')+(feature?'<aside>'+safe(feature[4])+'</aside>':'')+`<nav><a href="/${path}${path.includes('#')?'':'/'}">${t(action)} →</a><a href="/blog/${j+1}/">${safe(L.features?.[j]?.[0]||t(articles[j]))} →</a><a href="/faq/">${t('FAQ')} →</a></nav></div>`
}
