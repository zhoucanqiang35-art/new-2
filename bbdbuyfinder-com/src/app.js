const $=s=>document.querySelector(s), put=(id,s)=>$('#'+id).innerHTML=s
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const I=(k,w=19)=>`<svg width="${w}" height="${w}" aria-hidden="true"><use href="#i${k}"/></svg>`
const t=s=>safe(translate(s)), label=x=>safe(localizedName(x.name,x.category,x))
const reg='https://www.bbdbuy.com/register?inviteCode=aslyp4'
const ext=(url,txt,cls='')=>`<a class="${cls}" href="${safe(url)}" target="_blank" rel="noopener noreferrer nofollow sponsored">${txt} ${I('ArrowUpRight',16)}</a>`
const btn=(cmd,txt,hint='',cls='')=>`<button type="button" data-cmd="${safe(cmd)}" class="${cls}" ${hint?'aria-label="'+t(hint)+'" title="'+t(hint)+'"':''}>${txt}</button>`
const fmt=()=>new Intl.NumberFormat(lang,{style:'currency',currency,currencyDisplay:'narrowSymbol'}),amount=x=>currency==='USD'?Number((x.detailPrice/rates.CNY).toFixed(2)):x.detailPrice*rates[currency]/rates.CNY,money=x=>fmt().format(amount(x))
const photo=p=>window.embedded?.media[p]||p
const img=(p,alt,lazy=true)=>`<img ${lazy?'loading="lazy"':''} src="${safe(photo(p))}" alt="${alt}" referrerpolicy="no-referrer">`
const cats=[['','All','LayoutGrid'],['shoes','Shoes','Shoe'],['hoodies-sweaters','Hoodies','Hood'],['t-shirts','T-Shirts','Shirt'],['pants-shorts','Pants','Pant'],['jackets','Jackets','Layers'],['bags','Bags','ShoppingBag'],['electronics','Electronics','Headphones'],['accessories','Accessories','Watch'],['jersey','Jerseys','Volleyball'],['headwear','Headwear','Bookmark'],['other','Other','Plus']]
const navs=[['home','Home'],['all','Spreadsheet'],['qc','QC Finder'],['guide','How to Buy'],['faq','FAQ']]
let sellerMode=false,photoSource=''
let brandFilter='',data=[],saved=new Set(JSON.parse(storage.getItem('finder-saved')||'[]')),section='home',key='',category='',order='',limit=0,qcOnly=false,pageNo=1,sim=null,backPos=0,previous='',matchSeq=0
const dialog=$('#modal'),byID=id=>data.find(x=>x.id===id)
const isHome=()=>section==='home'&&!key&&!category&&!limit&&!qcOnly&&!order
function openPanel(html,small=false){
 dialog.className=small?'small':'';dialog.innerHTML=btn('close',I('X'),'Close','close')+html
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function updateTitle(){
 const index=topicsData.findIndex(r=>r[0]===section)
 const title=index>=0?topicCopy(index).title:translate(({home:'Spreadsheet',guide:'How to Buy on BBDBuy',faq:'Frequently Asked Questions',all:'All products',qc:'QC photos',saved:'Saved Finds',visual:'Similar Finds','image-search':'Image Search'})[section]||'Spreadsheet')
 const specific=brandFilter?brandLabel(brandFilter):category?translate(cats.find(row=>row[0]===category)?.[1]||'All'):null
 document.title=(specific||title)+' | BBDBuy Finder'
}
function updateShell(){
 updateTitle()
 document.documentElement.lang=lang
 const meta=document.querySelector('meta[name="description"]')
 if(meta?.setAttribute&&(!globalThis.location||!activeProduct())){
  const i=topicsData.findIndex(r=>r[0]===section)
  meta.setAttribute('content',i>=0?topicCopy(i).lead:translate('Search 8,086 Weidian products by keyword, link or photo.'))
 }
 if(dialog?.open&&selection.id&&byID(selection.id))document.title=localizedName(byID(selection.id).name,byID(selection.id).category,byID(selection.id))+' | BBDBuy Finder'
 if($('#mobileNav'))put('mobileNav',bottomBar())
 put('notice','BBDBuy Finder &nbsp; · &nbsp; '+t('Independent shopping guide by')+' Findspreadsheet')
 put('nav',navs.map(([id,k])=>`<a class="${section===id?'active':''}" href="#${id}">${k==='QC Finder'&&lang!=='en'?t('QC photos'):t(k)}</a>`).join(''))
 $('#nav').insertAdjacentHTML('beforeend',ext(reg,lang==='en'?'JoinBBDBuy':t('Join BBDBuy'),'join'))
 put('tools',switches('site')+btn('saved',I('Heart',21)+(saved.size?'<sup>'+saved.size+'</sup>':''),'Saved Finds','fav')+ext(reg,lang==='en'?'JoinBBDBuy':t('Join BBDBuy'),'join')+btn('menu',I('Menu'),'Toggle navigation','menu'))
 put('foot','<a href="/about-bbdbuy-finder/"><b>BBDBuy Finder</b></a><p>'+t('Independent shopping guide by')+' <a href="https://findspreadsheet.com">Findspreadsheet</a>'+t('. We may earn a referral reward when you join. Prices are estimates. Confirm prices and availability on BBDBuy.')+'</p><a class="fxLink" href="https://www.exchangerate-api.com/" rel="noopener">'+t('Currency')+' · ExchangeRate-API</a>')
 if(typeof window!=='undefined')paintRateDate()
}
function searchBox(){
 const hasPhoto=section==='visual'
 return `<form id="search"><input maxlength="512" aria-label="${t('Search products')}" placeholder="${lang==='en'?'Link, keyword or product ID':t('Search by name, link or ID')}" value="${safe(key)}" autocomplete="off">${key||hasPhoto?btn('clear',I('X',16),'Clear filters'):''}${btn('upload','<img src="./image-search.png" width="23" alt="">','Image Search','camera')}<button class="go" aria-label="${t('Search')}"><span>${t('Search')}</span>${I('Search',22)}</button></form>`
}
const choose=(id,options,v)=>`<label>${id==='order'?I('SlidersHorizontal',15):''}<select id="${id}" aria-label="${t(id==='order'?'Sort by':'Price range')}">${options.map(([a,b])=>`<option value="${a}" ${v==a?'selected':''}>${b}</option>`).join('')}</select>${I('ChevronDown',14)}</label>`
function heart(x){return btn('save:'+x.id,I('Heart',17),saved.has(x.id)?'Remove from saved':'Save find','heart '+(saved.has(x.id)?'on':''))}
function card(x,warehouse=false){
 if(warehouse&&category==='shoes'){
  const link=productPath(x.id)
  return `<article class="shoeSet"><a class="card" href="${link}"><span>${label(x)}</span><strong>${money(x)}</strong></a><small>${photoLabel(x,x.qc[0])} × ${x.qc.length}</small>${heart(x)}<div class="shoeShots">${x.qc.map((u,i)=>`<a href="${link}?shot=${i+1}">${img(u,label(x)+' · '+photoLabel(x,u)+' '+(i+1))}</a>`).join('')}</div></article>`
 }
 return `<article><a class="card" href="${productPath(x.id)}"><div class="photo">${img(warehouse?x.qc[0]:x.pic||x.image,label(x))}${x.qc.length?'<small>'+I('ScanLine',13)+' '+(x.qcOrigin==='gallery'&&!x.qc[0].startsWith('/api/')?bonus(21):'QC')+'</small>':''}</div><div class="name" title="${label(x)}">${label(x)}</div><strong>${money(x)}</strong></a>${heart(x)}</article>`
}
function catalogOrder(items){
 const shoes=[],clothes=[],rest=[]
 for(const x of items){
  if(x.category==='shoes'&&!/slides?|sandals?|slippers?|clogs?|boots?|loafers?|flip.flops?/i.test(x.name))shoes.push(x)
  else if(['hoodies-sweaters','jackets','t-shirts','pants-shorts','jersey','ShortSets'].includes(x.category))clothes.push(x)
  else rest.push(x)
 }
 const first=[4106,2600,8074,1807,3958,3309,3806,1584,4240,2610,6379,3090,3936,3201,4132,2836]
 const priority=x=>first.includes(x.n)?first.indexOf(x.n):x.pic?100:200
 for(const group of [shoes,clothes])group.sort((a,b)=>priority(a)-priority(b)||b.views-a.views)
 const result=[]
 for(let i=0;i<Math.max(shoes.length,clothes.length);i++){
  if(shoes[i])result.push(shoes[i])
  if(clothes[i])result.push(clothes[i])
 }
 return result.concat(rest)
}
function listed(){
 let arr=section==='visual'?(sim||[]):section==='saved'?data.filter(x=>saved.has(x.id)):section==='qc'&&!sellerMode?data.filter(x=>x.qc.length):data
 let raw=key
 if(/^https?:/i.test(key)){
  try{const u=new URL(key),host=u.hostname.replace(/^www\./,'')
  raw=host==='bbdbuy.com'?u.pathname.match(/^\/goods\/weidian\/(\d+)\/?$/i)?.[1]:host==='weidian.com'?(u.searchParams.get('itemID')||u.searchParams.get('itemid')):null
  if(!raw||!/^\d+$/.test(raw))return []
  }catch{return []}
 }
 const direct=raw&&searchCategory(raw)
 if(direct)arr=arr.filter(x=>matchesCategory(x,direct))
 const terms=foldBrand(raw).trim().split(/\s+/)
 if(key&&!direct)arr=/^\d{6,}$/.test(raw)?arr.filter(x=>x.id===raw):arr.filter(x=>{const hay=foldBrand([x.name,x.section,x.category,x.id,...x.brands,...x.brands.map(brandLabel),translate(types[x.category]),localizedName(x.name,x.category,x)].join(' '));return terms.every(k=>hay.includes(k)||k.endsWith('s')&&hay.includes(k.slice(0,-1)))})
 if(brandFilter)arr=arr.filter(x=>x.brands.includes(brandFilter))
 if(category)arr=arr.filter(x=>matchesCategory(x,category))
 if(qcOnly)arr=arr.filter(x=>x.qc.length)
 if(limit)arr=arr.filter(x=>x.detailPrice<limit*rates.CNY)
 if(section==='all'&&!order&&!category&&!key)arr=catalogOrder(arr)
 if(section==='qc'&&!sellerMode&&!order&&category==='shoes')arr=arr.slice().sort((a,b)=>b.qc.length-a.qc.length||b.views-a.views)
 if(order)arr=arr.slice().sort((a,b)=>({popular:b.views-a.views,latest:b.date-a.date,low:a.detailPrice-b.detailPrice,high:b.detailPrice-a.detailPrice})[order])
 return arr
}
function render(){
 updateShell()
 const topicIndex=topicsData.findIndex(row=>row[0]===section)
 const home=isHome(),extra=topicIndex>=0||['faq','guide','image-search'].includes(section),short=isHome()
 if($("#featuredRail"))showRail(home)
 if($('#extraRails')&&typeof requestAnimationFrame==='function'){ $('#extraRails').hidden=!home;if(home)put('extraRails',homeExtras()) }
 $("#homeText").hidden=!home&&topicIndex<0
 $('#hero').hidden=!home;$('#shop').hidden=extra||home;$('#other').hidden=!extra;$('#mini').hidden=home||extra
 if(topicIndex>=0){
  $('#other').hidden=true
  put('homeText',topicSection(topicIndex,true))
  return
 }
 if(section==='image-search'){
  put('other','<section class="imagePage">'+uploadBody()+'<p>'+prose([57])+'</p></section>');bindUpload();return
 }
 if(extra){
  const keep=section==='faq'&&typeof requestAnimationFrame==='function'?[...document.querySelectorAll('.faq details[open]')].map(d=>d.id):[]
  put('other',section==='guide'?guide():faq())
  for(const id of keep){if(id&&$('#'+id))$('#'+id).open=true}
  return
 }
 put('other','')
 put('slot',home?searchBox():'');put('mini',home?'':searchBox())
 if(home){
 put('finderTitle',lang==='en'?'BBDBuy <span>Spreadsheet</span> Finder':'BBDBuy Finder <span>'+t('Spreadsheet')+'</span>')
 put("homeText",homeText())
 if(typeof requestAnimationFrame==="function")requestAnimationFrame(fitHome)
 $('#introLink').textContent=lang==='en'?'Find products by photo, link or keyword. Compare prices and check warehouse QC photos before you buy.':lang==='zh-CN'?'用图片、链接或关键词找商品，购买前比较价格并查看仓库验货图。':siteTranslations[lang].subtitle
 return
 }
 $('#cats').hidden=false;put('cats',cats.map(([k,b,i])=>btn('cat:'+k,'<span>'+t(b)+'</span>','',category===k?'active':'')).join(''))
 const fullList=listed(),showSources=section==='qc'&&!sellerMode
 const isRef=x=>x.qcOrigin==='gallery'&&!x.qc[0]?.startsWith('/api/')
 const sourceTests={archive:x=>!isRef(x),reference:isRef,batch:x=>x.inspectionBatch===2&&isRef(x)}
 const counts=showSources?Object.fromEntries(Object.entries(sourceTests).map(([k,test])=>[k,fullList.filter(test).length])):{}
 const arr=showSources&&photoSource?fullList.filter(sourceTests[photoSource]):fullList,size=short?28:42,total=Math.ceil(arr.length/size)
 const chips=showSources?'<div class="photoSources">'+Object.keys(sourceTests).map((k,i)=>'<button type="button" data-cmd="photoSource:'+k+'" aria-pressed="'+(photoSource===k)+'">'+bonus(20+i)+' · '+counts[k].toLocaleString(lang)+'</button>').join('')+'</div>':''
 $("#grid").classList.toggle("fold",short)
 pageNo=Math.min(Math.max(1,total),pageNo);saveFilters()
 const title=brandFilter?safe(brandLabel(brandFilter))+(category?' · '+t(cats.find(c=>c[0]===category)[1]):''):short?(lang==='en'?'Featured Finds':t('Featured Finds')):section==='qc'?(sellerMode?t('Product Photos'):'BBDBuy '+t('QC photos')):section==='saved'?t('Saved Finds'):section==='visual'?t('Similar Finds'):key?safe(key.match(/(?:\/goods\/weidian\/|[?&]itemid=)(\d+)/i)?.[1]||(Object.hasOwn(dict[lang],key)?translate(key):key)):category?t(cats.find(c=>c[0]===category)[1]):t('All products')
 put('heading','<h2>'+(short?'<span class="accent"></span>':'')+title+(!short?' <small>'+arr.length.toLocaleString(lang)+'</small>':'')+'</h2><div class="controls">'+(section==='qc'?'':btn('qc',I('ScanLine',16)+t('QC only'),'','qcon '+(qcOnly?'checked':'')))+choose('limit',[[0,t('Any price')],...[10,20,30,50,100].map(v=>[v,t('Under')+' '+fmt().format(v*rates[currency])])],limit)+choose('order',[['',t(section==='visual'?'Similar Finds':short?'Featured':'Sort by')],['popular',t('Most viewed')],['latest',t('Latest')],['low',t('Price ↑')],['high',t('Price ↓')]],order)+'</div>')
 put('facets',(!short&&(brandFilter||category||limit||qcOnly||key||order||showSources&&photoSource)?btn('clear',I('X',14)+t('Clear filters')):'')+(section==='qc'?'<div class="photoChoices">'+btn('photoType:qc',t('Warehouse QC'),'',sellerMode?'':'chosen')+btn('photoType:list',t('Product Photos'),'',sellerMode?'chosen':'')+'</div>'+(sellerMode?'<p>'+bonus(11)+'</p>':chips):''))
 put('grid',arr.slice((pageNo-1)*size,pageNo*size).map(x=>card(x,section==='qc'&&!sellerMode)).join('')||'<div class="empty">'+t(section==='saved'&&!saved.size?'No saved items yet.':'No matching items.')+btn('all',t('Browse all')+I('ArrowRight'))+'</div>')
 put('pages',short?'<a class="outlined" href="#all">'+t('All products')+' · 8,086 '+I('ArrowRight')+'</a>':total>1?(pageNo>1?btn('prev',I('ChevronLeft')+t('Previous')):'')+' '+pageNo+' / '+total+' '+(pageNo<total?btn('next',t('Next')+I('ChevronRight')):''):'')
 if(short)$('#pages').insertAdjacentHTML('afterbegin',btn('expand',t('View more')+I('Plus',14),'','moremobile'))
}
const copy=Object.keys(dict['zh-CN'])
const steps=[31,33,35,37]
const faqGroups=[
 [367,[1,2,9,7,6]],
 [378,[5,10,11,12,3,13,14]],
 [391,[15,16,17]],
 [398,[4,18,19,20]],
 [409,[21,22,23]],
 [420,[8,24,25]],
 [431,[26,27,28]]
]
// Stable numbers keep links from the homepage and buying guide working.
const faqCopy=[
 ['Who handles my order after I leave Finder?','Finder helps you compare Weidian listings and archived photos. Once you open BBDBuy, sign in there to check stock, pay and track the order. If you use another agent, contact that agent with its own order number. A Finder favorite is only a bookmark.','从 Finder 跳转后，谁负责我的订单？','Finder 提供微店商品和历史验货图供你比较。跳转 BBDBuy 后，请在该平台登录、确认库存、付款并查看进度。如果选择其他代购平台，请用对应平台的订单号联系其客服。在 Finder 收藏商品不会生成订单。'],
 ['How do I tell two nearly identical listings apart?','Paste the digits after itemID= in the Weidian URL into search. For example, try 7857789312. Match the number on the product page, then compare the seller’s option photos and pack size. If a search returns nothing, clear the price and QC filters before trying again.','两件商品看起来一样，怎么找到原链接对应的那件？','复制微店链接中 itemID= 后面的数字，例如 7857789312，粘贴到搜索框。打开详情页核对编号，再比对卖家选项图和每份包含的数量。没有结果时先清除限价和仅看 QC 等筛选，再试一次。'],
 ['What will a $40 pair of shoes actually cost?','For example, add $3 for delivery to the warehouse and $18 for international shipping. That makes $61 before any extra services, payment costs or import charges. Replace those examples with the figures for your size and destination. If the total changes, compare the currency and quantity first.','标价 40 美元的鞋，寄到手一共要多少钱？','假设中国境内运费为 3 美元，国际运费为 18 美元，合计就是 61 美元，尚未计入可能产生的增值服务费、支付费用和进口税费。请按自己的尺码、收货地和实际报价重算。金额有差异时先核对币种和数量。'],
 ['Can I rely on a QC photo to check my own pair?','An archived photo shows a previous inspection. The seller may now be shipping a different batch. Open your own warehouse record, match the order number and inspect both shoes. If a label is unreadable, request a close-up while the pair is still at the warehouse.','详情页的 QC 图能代表我收到的这双鞋吗？','历史验货图来自之前的订单，卖家当前发货批次可能已经变化。到仓后请打开自己的仓库记录，核对订单号并分别查看左右脚。标签拍不清时，趁商品还在仓库申请补拍近照。'],
 ['What if the agent opens a login page or a blank listing?','Sign in on the selected platform, return to Finder and open the same link again. If the listing is still blank, copy the Weidian URL and paste it into the agent’s search field. Check the item number before paying. If the seller has removed the listing, ask about availability first.','点击代购后只看到登录页或空白页怎么办？','先在所选代购平台登录，再回到 Finder 重新打开同一商品。若仍为空白，复制微店原链接，粘贴到代购平台的搜索框。付款前核对商品编号。如果原商品已下架，请先确认是否还有库存。'],
 ['How can I keep my shortlist when I switch phones?','Favorites are stored in this browser on this device. Before switching phones or clearing browser data, copy the item links into a note with the sizes and colors you want. On the new device, search each item number and save it again.','换手机后怎样保留收藏的商品？','收藏保存在当前设备的浏览器里。换手机或清理浏览器数据前，把商品链接、想买的颜色和尺码一起记到备忘录。换设备后可逐个搜索商品编号并重新收藏。'],
 ['Where does my search photo go, and how can I improve the results?','Finder compares the photo in your browser. Crop out faces, text and other products. For sneakers, try a side view that shows the sole and heel. A visual match can point to a different seller, so compare the listing number before ordering.','搜图会上传照片吗？怎样搜得更准？','Finder 在浏览器内比对图片。建议裁掉人脸、文字和其他商品。找运动鞋时可试试能看清鞋底轮廓和后跟的侧面图。相似结果可能来自不同卖家，下单前请再次核对商品编号。'],
 ['Should I keep the shoe box when estimating shipping?','Run two estimates for the same destination and route using the packed weight and dimensions with and without the box. A smaller parcel may cost less if the route charges by volume. Ask how the shoes would be protected and whether removing packaging affects a return before approving it.','估算运费时，鞋盒要不要保留？','用同一地址和线路，分别输入保留鞋盒和去盒后的包装重量与长宽高。若线路按体积计费，缩小包装可能更省钱。确认去盒前，请先问清楚鞋子怎样防压，以及拆除包装是否影响退换。'],
 ['Why is a listing missing from the brand filter?','A seller may use a model number or a generic title. Clear the brand filter, search the model number and compare the photos. If you know the Weidian ID, search that directly. A brand label in Finder does not verify authenticity.','为什么按品牌筛选时找不到某件商品？','卖家有时只写型号或通用名称。先取消品牌筛选，再用型号搜索并比对照片。知道微店编号时可以直接搜编号。站内的品牌分类不能作为真伪鉴定依据。'],
 ['What should I enter if the platform asks for a manual order?','Copy the original seller URL. Include the exact option text, size, quantity and a screenshot with the chosen color marked. For a set, specify whether you want the top, trousers or both. Ask the agent to confirm the price before purchasing.','跳转后出现手动下单表格，应该怎么填？','粘贴卖家原始链接，填写原页面上的规格名称、尺码和数量，附上圈出目标颜色的截图。遇到套装请写清是只买上衣、只买裤子还是整套，并请代购确认价格后再采购。'],
 ['Will the same color and size be selected on another platform?','The link identifies the listing. Re-select your size and color on the destination page. If one platform translates a shade as gray and another as silver, compare the option image and seller code. Recheck the selection in the cart before paying.','换一个代购平台后，颜色和尺码会自动带过去吗？','链接定位到商品，进入目标平台后仍需重新选择颜色和尺码。比如同一颜色被翻译成灰色和银色时，可对照规格图片与卖家的颜色编号。付款前再检查购物车里实际选中的规格。'],
 ['How do I buy two sizes without mixing them up?','Add the first size to your cart with quantity one. Return to the listing, select the second size and add it separately. Check that two distinct lines appear. Quantity two on a single line generally orders two of the same size.','同款要买两个尺码，怎样避免下错单？','先选第一个尺码，数量填 1，加入购物车。返回商品页选择第二个尺码，再单独加入。结算前确认购物车显示两条不同尺码的记录。同一行把数量改成 2 通常会买到两件相同尺码。'],
 ["Why is there another shipping charge after checkout?", "Check the endpoints on each bill. The seller sends your purchase to the warehouse in China. The international carrier takes the packed parcel from there to you. If both charges show the same journey, send the two receipts to support before paying again.", "为什么付款后又要付一次运费？", "查看两笔费用对应的起点和终点。第一段通常由卖家发往中国仓库，第二段由国际承运商把打包后的包裹寄给你。如果两笔费用对应的是同一段运输，先把两份账单交给客服核对，再决定是否付款。"],
 ["My order has not moved. Who should I ask?", "Open the order and note its last update. If it is waiting for purchase, ask whether the seller confirmed stock. If the seller has dispatched it, include the domestic tracking number. If it shows delivered but has no warehouse entry, ask the agent to match the delivery scan to your order.", "订单长时间没有变化，该找谁？", "打开订单，记录最后更新时间。待采购时请代购确认卖家是否有货。卖家已发货时请附国内快递单号。若快递显示签收但仓库还没入库，请代购按签收记录核对包裹和订单。"],
 ["How much should I add to my balance?", "Check the amount due and subtract any usable balance in the same currency. Review the conversion rate and any payment fee before confirming a top-up. Save the transaction reference and check the balance history before starting a second payment.", "账户需要充值多少？", "用当前应付金额减去同币种的可用余额。确认充值前查看换算汇率和支付手续费。保留交易流水号，并在再次付款前检查余额明细。"],
 ["Why is my usual payment method missing?", "Check whether you are paying for goods, adding funds or settling a parcel. Compare the options actually shown for that transaction and currency. If a method is unavailable, send support the page name and error message with sensitive details hidden.", "为什么找不到常用的付款方式？", "先确认当前操作是支付商品、账户充值，还是结算包裹。查看该笔交易和当前币种下实际列出的支付选项。若所需方式不可用，可向客服提供页面名称和报错信息，截图时遮盖敏感资料。"],
 ["My bank shows a charge but the order says unpaid. Should I retry?", "Check whether the bank entry is pending or complete. Compare the time, amount and currency against the order and balance history. If the charge is complete and the order remains unpaid, ask support to trace the transaction reference before retrying. Never send a verification code.", "银行卡显示扣款，订单却未支付，要重付吗？", "先查看银行记录是处理中还是已完成，再对照订单与余额流水的时间、金额、币种。如果扣款已完成而订单仍未支付，先请客服通过交易流水号核查，避免重复付款。不要向他人提供验证码。"],
 ["What should I check before releasing shoes for shipment?", "Compare the size and color codes on both tongues with the order. Check the heel stitching, sole edges and included laces. If the box label differs from either shoe, ask for a single photo showing all three labels together before submitting the parcel.", "鞋子发出仓库前，重点检查哪里？", "将两只鞋舌上的尺码和配色编号与订单逐一核对，查看后跟走线、鞋底边缘和附送鞋带。鞋盒标签与鞋身不符时，可请仓库将三个标签放在同一张照片中再确认。"],
 ["How can I compare a jacket with one I own?", "Zip up a jacket that fits, lay it flat and measure across the chest from armpit to armpit. Compare that width with a warehouse ruler photo taken the same way. A flat width of 55 cm is roughly 110 cm around the garment. Check sleeve length separately.", "怎样用自己的外套判断新衣尺码？", "将合身的外套拉好拉链并平铺，从一侧腋下量到另一侧，再与仓库相同量法的尺照比较。平铺宽度 55 厘米约对应衣服胸围 110 厘米。袖长还要单独核对。"],
 ["Which extra photos help with a printed hoodie?", "Ask for a straight-on photo with the fabric flat, a close-up of the print edges and a readable neck label. Compare the print position relative to the pocket and drawstrings. If the color looks off, request neutral lighting before deciding on an exchange.", "印花卫衣适合补拍哪些照片？", "可申请平铺正面照、印花边缘近照和清晰领标照。以口袋和抽绳为参照核对印花位置。若颜色看上去有偏差，可请仓库在中性光线下再拍一张，再决定是否换货。"],
 ["The warehouse photo shows the wrong color. What should I send?", "Pause shipment and check the return deadline on that order. Send the order number, selected color code, seller option screenshot and a marked QC photo. State whether you prefer a replacement or refund and ask who pays return delivery. Keep the packaging intact.", "到仓照片显示发错颜色，该提交什么？", "先暂停寄送，查看该单售后截止时间。提交订单号、所选颜色编号、卖家规格截图和标出差异的验货图。说明希望换货还是退款，并确认退回运费由谁承担。保留原包装。"],
 ["Can I return an item simply because it does not fit?", "Check the seller’s terms and the return option shown on your order immediately. Ask whether tags, packaging or customization affect eligibility. Compare the return postage and handling cost with the item price before agreeing. A warehouse storage deadline is separate from a return deadline.", "尺码不合适能直接退吗？", "请尽快查看卖家的退换条件和订单里的售后入口。确认吊牌、原包装或定制选项是否影响退货资格。决定前比较退回运费、处理费用与商品价格。仓储期限和退货期限需要分别查看。"],
 ["Why is the refund smaller than the original payment?", "Compare the refund statement with the amount actually paid after discounts. Separate the item price from domestic delivery, return postage and optional services. Check where the refund was credited. If a deduction is unclear, request a breakdown tied to the order number.", "退款为什么比原付款少？", "将退款明细与优惠后的实付金额对照，分开查看商品价格、国内配送费、退回运费和附加服务费。确认款项退到了哪里。如有看不懂的扣费，提供订单号并要求逐项说明。"],
 ["Should I wait for another item and ship everything together?", "Compare the earliest storage deadline with the missing item’s expected arrival. Estimate one combined parcel and two smaller ones using the same destination. Check that a single route accepts every item. If one item limits the available routes, estimate it separately.", "要等其他商品一起合箱吗？", "先比较最早到期的仓储日期与未到货商品的预计到仓日。用同一目的地分别估算合箱和拆成两箱的价格。确认一条线路能承运所有商品。若某件商品限制了可选线路，可将它单独估算。"],
 ["Why did a shipping option disappear after I added an item?", "Read the route restriction and check the destination, packed dimensions, weight and product categories. Remove the last item from the estimate and compare again. Ask support which compliant routes accept that item before submitting a separate parcel.", "加了一件商品后，为什么原来的线路消失了？", "查看线路限制，逐一核对收货地、包装尺寸、重量和商品类别。暂时从估算中移除最后加入的商品，再对比线路。拆包提交前，先向客服确认哪些合规线路可以承运这件商品。"],
 ["Which number tracks the parcel to my home?", "Open the submitted parcel record and use its international tracking number. The number on the seller’s order usually ends at the warehouse. If the carrier assigns a local number after handover, save both numbers and use the local one for the final delivery.", "查寄到家里的包裹要用哪个单号？", "打开已提交的包裹记录，使用国际物流单号。卖家订单中的国内单号通常只追踪到仓库。如果转交当地快递后生成新单号，请保留两个号码，用本地单号查看末端配送。"],
 ["What if tracking has stopped updating?", "Record the last scan, location and date. Check the original carrier and the local delivery service for a handover or pickup notice. If the route’s stated delivery window has passed, send both tracking numbers and the scan history to support and ask about the inquiry deadline.", "物流轨迹不更新怎么办？", "记录最近一次扫描的时间和地点。分别查看原承运商和当地快递是否有转交或待取件通知。超过所选线路显示的预计时效后，向客服提交两个物流单号和轨迹截图，并询问查件申请期限。"],
 ["What evidence helps if the parcel is damaged or incomplete?", "Photograph the unopened parcel, label, seals and damaged areas. Keep the packaging, record unpacking if possible and compare the contents with the packing list. Report the problem promptly to the carrier and agent. Include the parcel number, missing quantities and any carrier case number.", "收到破损包裹或发现少件，如何留证？", "先拍未拆封包裹、面单、封口和破损处。保留包装，条件允许时录下开箱过程，并按装箱清单逐件核对。尽快向承运商和代购平台反馈，附上包裹号、缺失数量和承运商受理编号。"]

]
function faqText(n){
 const pair=lang==='en'||lang==='zh-CN'?faqCopy[n-1].slice(lang==='en'?0:2,lang==='en'?2:4):siteTranslations[lang].faq[n-1]
 return pair.map(safe)
}
const stepText=[[32],[34],[36],[38]]
function prose(ids){return ids.map(i=>t(copy[i])).join(' ')}
function expandLabel(open){
 if(lang==='en')return open?'Show less':'Show details'
 if(lang==='zh-CN')return open?'收起':'展开详情'
 return siteTranslations[lang][open?'less':'more']
}
function fitHome(){
 if(!data.length||!isHome()||!$('#homeText'))return
 const root=$('#homeText')
 const sections=[...root.querySelectorAll('section')]
 for(const el of sections){
  el.classList.remove('shortLead','shortSteps','shortFaq')
  el.querySelector('.leadToggle')?.remove()
 }
 if(innerWidth>760)return
 // Fold the longest introductions first. Keep all sections accessible.
 const candidates=sections.map(el=>({el,height:el.querySelector('.lead').offsetHeight})).sort((a,b)=>b.height-a.height)
 function toggleFor(el){
  if(el.querySelector('.leadToggle'))return
  const b=document.createElement('button')
  b.type='button';b.className='leadToggle';b.dataset.cmd='showLead'
  b.setAttribute('aria-expanded',String(el.classList.contains('expanded')))
  b.textContent=expandLabel(el.classList.contains('expanded'))
  el.querySelector('.lead').after(b)
 }
 for(const {el,height} of candidates){
  if(document.documentElement.scrollHeight<=innerHeight*4.78)break
  if(height<80)continue
  el.classList.add('shortLead')
  toggleFor(el)
 }
 for(const [target,cls] of [['article','shortSteps'],['.faqJump','shortFaq']]){
  if(document.documentElement.scrollHeight<=innerHeight*4.9)break
  const el=root.querySelector(target)?.closest('section')
  if(el){el.classList.add(cls);toggleFor(el)}
 }

}
function homeText(){
 const entry=(url,title,body)=>`<article><a href="${url}"${url.startsWith('https:')?' target="_blank" rel="noopener noreferrer sponsored"':''}><h3>${title}</h3><p>${body}</p></a></article>`
 const group=(url,title,lead,body)=>`<section><h2><a href="${url}">${title}</a></h2><a class="lead" href="${url}">${lead}</a><div>${body}</div></section>`
 const intro=(en,zh,other)=>lang==='en'?en:lang==='zh-CN'?zh:other
 return topicSection(1)+topicSection(2)+group('#all',t(copy[89]),intro('Browse by product type, then filter by price or choose QC only to see items with warehouse photos.','按品类浏览，再用价格或「仅看 QC」筛选有实拍图的商品。',siteCopy('categories')),'<div class="textLinks">'+cats.slice(1).map(([k,name])=>`<a href="#category/${k}">${t(name)}</a>`).join('')+'</div>')+
 topicSection(3)+topicSection(4)+
 group('#guide',t('How to Buy on BBDBuy'),intro('Ordering involves two payments. First you pay for the goods and delivery to the warehouse in China. After inspection, you choose a shipping route and pay for international delivery.','购买通常分两次付款。先支付商品费用和中国境内运费，商品到仓验货后，再选择国际运输线路并支付运费。',siteCopy('purchase')),steps.map((i,n)=>entry('#guide/'+[1,4,6,7][n],'<span>0'+(n+1)+'</span>'+t(copy[i]),prose(stepText[n]))).join(''))+
 topicSection(5)+group('#faq',t(copy[39]),intro('Check what the price covers, how to verify a listing and where to find inspection photos for your own order.','了解商品标价包含哪些费用、如何核对商品链接，以及在哪里查看自己订单的验货照片。',siteCopy('faqLead')),[1,2,3,4,5,6,7,8].map((id,n)=>'<a class="faqJump" href="#faq/'+(n+1)+'">'+faqText(id)[0]+'</a>').join(''))+
 '<div class="catalogEnd"><a href="#all">'+intro('View All Products','查看全部商品',t('See all products'))+' <span aria-hidden="true">→</span></a></div>'
}
const walk=[
 [326,327,'search.jpg','#search/7857789312',325],
 [344,134,'purchase.jpg','#item/7857789312',344],
 [330,331,'register.webp',reg,293],
 [332,333,'select.webp','https://www.bbdbuy.com/goods/WEIDIAN/7857789312?from=search',237],
 [334,335,'pay.webp','#faq/3',143],
 [336,337,'inspect.webp','#qc',55],
 [338,339,'warehouse.webp','https://www.bbdbuy.com/estimation',110],
 [340,341,'shipping.webp','https://www.bbdbuy.com/help?cat=daigou-guide&article=beginner-guide',342]
]
function guide(){
 const cn=lang==='zh-CN',en=lang==='en'
 const caption=en?'The first two screens show Finder. The rest are examples from BBDBuy. Check the prices and options for your own order.':cn?'前两张为本站操作截图，其余为 BBDBuy 操作示例。价格、选项及运输线路以你自己的订单页面为准。':siteCopy('screens')
 return '<section class="walk"><h1>'+t('How to Buy on BBDBuy')+'</h1><p>'+caption+'</p><div class="walkIndex">'+walk.map(([h],i)=>'<a href="#guide/'+(i+1)+'">'+(i+1)+'. '+t(copy[h])+'</a>').join('')+'</div>'+
 walk.map(([h,b,file,url,action],i)=>{
  const body=i===1?(en?'Match the Weidian ID on the product page with the number you searched for. Choose Buy on BBDBuy to open the seller’s listing. If the price is marked as an estimate, check the Findspreadsheet link before you continue.':cn?'核对商品编号与搜索编号是否一致，点击「前往 BBDBuy 购买」 进入购买页。如果页面显示参考价，可先点击 Findspreadsheet 链接核实主站详情价。':siteCopy('checkID')):prose([b])
  const link=url.startsWith('#')?'<a href="'+url+'">'+t(copy[action])+'</a>':ext(url,t(copy[action]))
  const image=photo('./guide/'+file)
  return '<article class="walkRow" id="guide-'+(i+1)+'" tabindex="-1"><div><small>'+(i<2?'BBDBuy Finder':'BBDBuy')+' · '+(i+1)+' / 8</small><h2>'+t(copy[h])+'</h2><p>'+body+'</p>'+link+'</div><button type="button" data-cmd="zoomGuide:'+i+'" aria-label="'+t(copy[346])+' · '+t(copy[h])+'"><img loading="lazy" src="'+image+'" alt="'+t(copy[h])+'"><span>'+t(copy[346])+'</span></button></article>'
 }).join('')+'<div class="walkEnd">'+ext(reg,t('Join BBDBuy'),'join')+'<a href="#all">'+t(copy[250])+'</a></div></section>'
}
function faq(){
 const nav=faqGroups.map(([title,ids])=>'<a href="#faq/'+ids[0]+'">'+t(copy[title])+'</a>').join('')
 return '<section class="faq"><h2>'+t('Frequently Asked Questions')+'</h2><div class="faqNav">'+nav+'</div>'+faqGroups.map(([title,ids])=>
 '<h3>'+t(copy[title])+'</h3>'+ids.map(n=>{
  const [q,a]=faqText(n)
  return '<details id="faq-'+n+'" '+(globalThis.location?.hash==='#faq/'+n?'open':'')+'><summary>'+q+I('Plus',18)+'</summary><p>'+a+'</p></details>'
 }).join('')).join('')+'</section>'
}
let selection={id:'',choices:{},index:0,preview:''}
const optionRequests=new Map()
function purchaseLinks(x){
 const id=x.id,url=encodeURIComponent('https://weidian.com/item.html?itemID='+id)
 return [
  ['USFans','https://usfans.com/product/3/'+id],
  ['KakoBuy','https://kakobuy.com/item/details?url='+url],
  ['PikoBuy','https://www.pikobuy.com/product/detail?productUrl='+url],
  ['LitBuy','https://litbuy.com/product/weidian/'+id],
  ['HipoBuy','https://hipobuy.com/product/weidian/'+id],
  ['LoveGoBuy','https://www.lovegobuy.com/product?id='+id+'&shop_type=weidian'],
  ['Joyagoo','https://joyagoo.com/product?id='+id+'&platform=WEIDIAN'],
  ['Sugargoo','https://www.sugargoo.com/#/home/productDetail?productLink='+url],
  ['OopBuy','https://oopbuy.com/product/weidian/'+id+'?originKeywordUrl='+encodeURIComponent(url)+'&module_id=6'],
  ['Superbuy','https://www.superbuy.com/en/page/buy/?nTag=Home-search&from=search-input&url='+url],
  ['OrientDig','https://orientdig.com/product/?shop_type=weidian&id='+id],
  ['Hoobuy','https://hoobuy.com/product/2/'+id]
 ]
}
function platforms(x){
 const links=purchaseLinks(x)
 const help='<div class="agentHelp"><span>'+bonus(23)+'</span><button type="button" aria-live="polite" data-cmd="copySource:'+x.id+'">'+I('Link',14)+bonus(4)+'</button></div>'
 return '<div class="prefList agentLinks" id="agentLinks" role="group" aria-label="'+t('Other purchasing platforms')+'" popover="auto">'+help+links.map(([k,u])=>{
  const suffix=k==='KakoBuy'?'ico':['Hoobuy','OrientDig'].includes(k)?'jpg':'png'
  return ext(u,'<img width="26" height="26" alt="" src="'+photo('./agents/'+k.toLowerCase()+'.'+suffix)+'"><span>'+k+'</span>')
 }).join('')+'</div>'
}
function photoLabel(x,path){
 if(!x.qc.includes(path))return t('Product Photos')
 return x.qcOrigin&&!path.startsWith('/api/')?bonus(x.qcOrigin==='gallery'?21:20):t('Warehouse QC')
}
function itemPhotos(x){
 const extra=x.photos?.map(p=>p.startsWith('/')?'https://findspreadsheet.com'+p:p)||[]
 const seller=extra.length?[]:x.options?.images||[]
 return [...new Set([x.pic||x.image,...extra,...seller.filter(p=>p!==x.image),...x.qc])]
}
function optionPanel(x){
 const groups=x.options?.groups||[]
 if(!groups.length)return '<p>'+t(optionRequests.has(x.id)?'Loading product…':copy[313])+'</p>'
 return groups.map(({kind,values},i)=>{
  const current=selection.choices[i],chosen=values[current]
  const describe=j=>safe(localOption(values[j][0])||translate(kind)+' '+(j+1))
  return '<fieldset><legend>'+t(kind)+(chosen?' <span>'+describe(current)+'</span>':'')+'</legend><div>'+values.map(([value,p],j)=>{
   const text=describe(j)
   return '<button type="button" data-cmd="pick:'+i+'-'+j+'" aria-label="'+text+'" title="'+text+'" aria-pressed="'+(current===j)+'">'+(p?img(p,text):text)+'</button>'
  }).join('')+'</div></fieldset>'
 }).join('')
}
function productContent(x,active=0){
 const photos=itemPhotos(x),preview=selection.id===x.id&&selection.preview
 const group=cats.find(c=>c[0]===x.category)||cats.at(-1)
 const name=label(x),caption=i=>photoLabel(x,photos[i])
 const tiles=photos.map((p,i)=>btn('pic:'+i,img(p,caption(i)+' '+(i+1)),'',!preview&&i===active?'selected':'')).join('')
 return `<div class="productHead"><div class="crumb"><a href="#all">${t('Spreadsheet')}</a> / <a href="#category/${group[0]}">${t(group[1])}</a></div><div class="detailTools">${switches('product')}</div></div>
 <div class="detail"><div><div class="productFrame"><h2>${name}</h2>${lang==='en'?'':'<details class="original"><summary>'+safe(originalTitle[lang])+'</summary>'+safe(x.name)+'</details>'}<div id="big">${img(preview||photos[active],name,false)}</div></div>
 <div class="photoNav">${btn('slide:-1',I('ChevronLeft'),"Previous")}<div id="strip">${tiles}</div>${btn('slide:1',I('ChevronRight'),"Next")}</div>
 <div id="caption" aria-live="polite">${preview?t('Style'):caption(active)+' · '+(active+1)+' / '+photos.length}</div></div>
 <div class="info"><div class="itemActions"><a class="tag" href="#category/${group[0]}">${t(group[1])}</a>${heart(x)}</div><p>Weidian · ${t('Product ID')} <b>${x.id}</b></p><strong>${money(x)}</strong><small class="priceState" aria-live="polite"></small>
 ${facts(x)}<div class="cta">${ext('https://www.bbdbuy.com/goods/WEIDIAN/'+x.id+'?from=search',t('Buy on BBDBuy'),'join')}</div>
 <div class="productLinks"><button class="pref" type="button" popovertarget="agentLinks">${t('Other purchasing platforms')}${I('ChevronDown',13)}</button>${platforms(x)}<button data-cmd="copyItem:${x.id}">${t(copy[307])}</button></div>
 <button class="weidianCopy" data-cmd="copySource:${x.id}">${I('Link',15)}${bonus(4)}</button>
 <div id="options">${optionPanel(x)}</div>
 <p>${t(copy[312])} ${t(copy[157])}</p>
 <div class="qcinfo">${x.qc.length?btn('pic:'+photos.indexOf(x.qc[0]),t('Browse QC photos')+I('ArrowRight',16)):bonus(8)+' · '+bonus(11)}</div>
 <a class="benefit" href="https://www.bbdbuy.com/help?cat=daigou-guide&amp;article=beginner-guide" rel="noopener" target="_blank">${I('Package',18)}${t('90 days of free storage')} · ${t('Check the terms')}${I('ArrowUpRight',14)}</a>
 <div class="sourceLinks">${ext('https://findspreadsheet.com'+safe(x.path),'Findspreadsheet')}${ext('https://weidian.com/item.html?itemID='+x.id,t('Open Weidian listing'))}<a href="#guide">${t('How to Buy')}</a>${ext(reg,t('Join BBDBuy'))}</div>
 </div></div>
 <section class="gallery"><h2>${t('Product Photos')}</h2><div>${tiles}</div></section>${related(x)}
 <div class="buyDock"><strong data-value="${x.id}">${money(x)}</strong>${ext('https://www.bbdbuy.com/goods/WEIDIAN/'+x.id+'?from=search',t('Buy on BBDBuy'),'join')}</div>`
}
function displayPhoto(x,i,preview=''){
 const photos=itemPhotos(x)
 selection.index=i;selection.preview=preview
 const text=preview?t('Style'):photoLabel(x,photos[i])+' · '+(i+1)+' / '+photos.length
 put('big',img(preview||photos[i],label(x),false));put('caption',text)
 for(const el of dialog.querySelectorAll('[data-cmd^="pic:"]'))el.classList.toggle('selected',!preview&&el.dataset.cmd==='pic:'+i)
 const strip=$('#strip'),thumb=strip.children[i]
 if(thumb&&!preview)strip.scrollLeft+=thumb.getBoundingClientRect().left-strip.getBoundingClientRect().left-(strip.clientWidth-thumb.clientWidth)/2
}
function detail(x,active=0){
 if(!x){openPanel('<p>'+t('No matching items.')+'</p>');return}
 if(selection.id!==x.id)selection={id:x.id,choices:{},index:active,preview:''}
 openPanel(productContent(x,selection.index))
 dialog.classList.add('productModal');paintPrices();remember(x.id);if(priceIndex.size)refreshPrices()
 document.title=localizedName(x.name,x.category,x)+' · '+x.id+' | BBDBuy Finder'
 if(window.embedded||optionRequests.has(x.id)||x.optionsChecked)return
 if(!x.options)put('options','<p>'+t('Loading product…')+'</p>')
 const request=fetch('/api/options?id='+x.id,{signal:AbortSignal.timeout(14000)}).then(r=>r.ok?r.json():null).then(d=>{
  if(!d||d.id!==x.id)return
  x.optionsChecked=true
  if(!d.groups?.length)return
  const prior=x.options
  if(prior&&Object.keys(selection.choices).length&&selection.id===x.id)return
  x.options=d
  if(dialog.open&&activeProduct()===x.id){
   const y=dialog.scrollTop
   put('options',optionPanel(x))
   const old=$('.itemFacts')
   if(old)old.outerHTML=facts(x)
   const photos=itemPhotos(x)
   const tiles=photos.map((p,i)=>btn('pic:'+i,img(p,t(x.qc.includes(p)?'Warehouse QC':'Product Photos')+' '+(i+1)),'',selection.index===i?'selected':'')).join('')
   put('strip',tiles)
   $('.gallery>div').innerHTML=tiles
   if(x.qc.length)$('.qcinfo').innerHTML=btn('pic:'+photos.indexOf(x.qc[0]),t('Browse QC photos')+I('ArrowRight',16))
   const shown=$('#big img')?.getAttribute('src')
   if(!selection.preview&&photos.includes(shown))displayPhoto(x,photos.indexOf(shown))
   dialog.scrollTop=y
  }
 }).catch(()=>{}).finally(()=>{
   optionRequests.delete(x.id)
   if(!x.options&&dialog.open&&activeProduct()===x.id)put('options',optionPanel(x))
  })
 optionRequests.set(x.id,request)
}
function route(){
 matchSeq++
 $('#nav').classList.remove('show')
 const page=location.pathname?.split('/')[1]
 const dedicated=topicsData.some(row=>row[0]===page)
 const [part='home',id]=(dedicated?page:location.hash.slice(1)||pageAt(location.pathname||'/')).split('/')
 if(part==='item'){
  if(!$('#tools').children.length){section='all';updateShell();$('#hero').hidden=true;$('#homeText').hidden=true;if($('#featuredRail'))$('#featuredRail').hidden=true}
  const item=byID(id),shot=Number(new URLSearchParams(location.search).get('shot'))
  if(item&&Number.isInteger(shot)&&shot>0)item.requestedShot=shot
  detail(item,item?.qc[shot-1]?itemPhotos(item).indexOf(item.qc[shot-1]):0);return
 }
 if(dialog.open)dialog.close()
 if(previous&&(location.hash||'#home')===previous){previous='';scrollTo(0,backPos);return}
 previous='';section=[...topicsData.map(row=>row[0]),'all','saved','qc','guide','faq','visual','image-search'].includes(part)?part:'home'
 if(section==='visual'&&!sim)section='home'
 brandFilter=''
 if(part==='brand'){try{const name=decodeURIComponent(id);if(directory().brands.some(([k])=>k===name))brandFilter=name}catch{}}
 if(['category','brand','budget'].includes(part))section='all'
 category=part==='category'&&cats.some(c=>c[0]===id)?id:'';key='';if(part==='search'){try{key=decodeURIComponent(id||'').slice(0,512)}catch{key=''}};limit=part==='budget'&&[10,20,30,50,100].includes(+id)?+id:0;qcOnly=false;order='';pageNo=1;sellerMode=false;loadFilters();render();scrollTo(0,0)
 if(dedicated&&/^#tip-[1-4]$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'})
 if((part==='faq'&&/^[1-9]\d?$/.test(id)&&Number(id)<=faqCopy.length)||(part==='guide'&&/^[1-8]$/.test(id))){
  const el=document.getElementById(part+'-'+id)
  if(el){(part==='faq'?el.querySelector('summary'):el).focus({preventScroll:true});el.scrollIntoView({block:'center'})}
 }
}
function go(h){cleanURL();if(topicsData.some(row=>location.pathname.split('/')[1]===row[0])){location.assign('/#'+h);return}if(dialog.open)dialog.close();previous='';if(location.hash==='#'+h)route();else location.hash=h}
function search(s){if(section==='qc'){key=s.trim();pageNo=1;render()}else go(s.trim()?'search/'+encodeURIComponent(s.trim()):'all')}
function switches(prefix){
 return ['lang','currency'].map(type=>{
  const l=type==='lang',current=l?lang:currency,id=prefix+'-'+type
  const title=t(l?'Language':'Currency'),caption=l?I('Globe',17)+(lang==='zh-CN'?'ZH':lang.toUpperCase()):currency
  const options=Object.entries(l?languages:rates).map(([k,v])=>`<button type="button" data-cmd="${l?'setLang':'setCurrency'}:${k}" aria-pressed="${k===current}">${safe(l?v:k)}</button>`).join('')
  return `<button type="button" class="pref" popovertarget="${id}" aria-label="${title} · ${current}">${caption}${I('ChevronDown',13)}</button><div class="prefList" id="${id}" popover="auto" role="group" aria-label="${title}">${options}</div>`
 }).join('')
}
function placeList(el){
 const rect=el.previousElementSibling.getBoundingClientRect()
 const w=Math.min(innerWidth-16,el.id==='agentLinks'?326:el.id.endsWith('lang')?280:184)
 el.style.width=w+'px'
 el.style.left=Math.max(8,Math.min(innerWidth-w-8,rect.right-w))+'px'
 const below=innerHeight-rect.bottom-14,above=rect.top-14,flip=below<300&&above>below
 el.style.top=flip?'auto':rect.bottom+6+'px'
 el.style.bottom=flip?innerHeight-rect.top+6+'px':'auto'
 el.style.maxHeight=Math.min(300,flip?above:below)+'px'
}
function uploadBody(){
 return '<h2>'+t('Image Search')+'</h2><p>'+t('Match a photo against 37,359 catalog images. Your photo stays on this device.')+'</p><label id="drop">'+I('ImagePlus',36)+t('Choose a photo or drop it here')+'<small>JPG · PNG · WebP</small><input id="file" type="file" accept="image/png,image/jpeg,image/webp"></label><p id="msg"></p><button data-cmd="tryphoto" class="outlined">'+I('Image')+' '+t('Explore sneakers')+'</button>'
}
function upload(){openPanel(uploadBody(),true);bindUpload()}
function bindUpload(){
 $('#drop').ondragover=e=>e.preventDefault()
 $('#drop').ondrop=e=>{e.preventDefault();match(e.dataTransfer.files[0])}
 $('#file').onchange=e=>{const file=e.target.files[0];e.target.value='';match(file)}
}
let bytes
async function match(file){
 if(!file)return
 const seq=++matchSeq
 $('#msg').textContent=translate('Comparing catalog photos…')
 try{
 const bitmap=await createImageBitmap(file),c=document.createElement('canvas');c.width=c.height=8
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,8,8);ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,8,8);bitmap.close()
 const raw=ctx.getImageData(0,0,8,8).data,px=Uint8Array.from({length:192},(_,j)=>raw[Math.floor(j/3)*4+j%3])
 if(!bytes){
  const index=window.embedded?Uint8Array.from(atob(window.embedded.index),c=>c.charCodeAt(0)):new Uint8Array(await (await fetch('./index.bin')).arrayBuffer())
  if(index.length!==7247646)throw Error()
  bytes=index
 }
 if(seq!==matchSeq||(!dialog.open&&section!=='image-search'))return

 const dist=new Float64Array(data.length).fill(Infinity)
 for(let i=0;i<bytes.length;i+=194){const n=bytes[i]+256*bytes[i+1];let sum=0;for(let j=0;j<192;j++){const diff=px[j]-bytes[i+j+2];sum+=diff*diff}if(sum<dist[n])dist[n]=sum}
 sim=data.slice().sort((a,b)=>dist[a.n]-dist[b.n]).slice(0,42);go('visual')
 }catch{if($('#msg'))$('#msg').textContent=translate('Could not compare this photo. Try a JPG or PNG, or reload the page.')}
}
document.addEventListener('beforetoggle',e=>{
 if(e.newState==='open'&&e.target.matches('.prefList')){e.target.scrollTop=0;placeList(e.target)}
},true)
let lastWidth=innerWidth
window.addEventListener('resize',()=>{if(innerWidth!==lastWidth){lastWidth=innerWidth;fitHome()}})
document.fonts.ready.then(fitHome)
window.addEventListener('resize',()=>document.querySelectorAll('.prefList:popover-open').forEach(placeList))
document.addEventListener('scroll',e=>{
 if(e.target===document||e.target===dialog)document.querySelectorAll('.prefList:popover-open').forEach(el=>{const r=el.previousElementSibling.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)el.hidePopover();else placeList(el)})
},true)
document.addEventListener('submit',e=>{e.preventDefault();search($('#search input').value)})
document.addEventListener('change',e=>{if(!['order','limit'].includes(e.target.id))return;if(e.target.id==='order')order=e.target.value;else limit=+e.target.value;pageNo=1;render()})
document.addEventListener('error',e=>{
 const im=e.target
 if(im.tagName!=='IMG')return
 const el=im.closest('.card,.miniItem')
 const big=im.parentElement?.id==='big'
 const tile=im.closest('#strip,.gallery')
 const x=el?byID(itemFromLink(el)):big||tile?byID(selection.id):null
 if(x&&!window.embedded){
  const current=im.getAttribute('src')
  const qc=x.qc.includes(current)
  if(qc&&el&&!im.dataset.qcRetry){
   const alternative=x.qc.find(path=>path!==current)
   if(alternative){im.dataset.qcRetry='1';im.src=alternative;return}
  }
  if((!qc||big)&&!tile){
   const candidates=[x.pic,x.image,'/api/photo/'+x.id,...(x.photos||[]).slice(0,2).map(p=>p.startsWith('/')?'https://findspreadsheet.com'+p:p)].filter(Boolean)
   const start=Number(im.dataset.nextImage||0)
   for(let i=start;i<candidates.length;i++){
    if(candidates[i]===current)continue
    im.dataset.nextImage=String(i+1)
    if(big)put('caption',t('Product Photos'))
    im.src=candidates[i];return
   }
  }
 }
  if(im.closest('#strip,.gallery')&&im.closest('button')){const cmd=im.closest('button').dataset.cmd;dialog.querySelectorAll('[data-cmd="'+cmd+'"]').forEach(b=>b.hidden=true)}else im.replaceWith(document.createTextNode(translate('Photo unavailable')))},true)
document.addEventListener('click',async e=>{
 const a=e.target.closest('a')
 if(a&&a.hash.startsWith('#item/')){backPos=scrollY;previous=location.hash||'#home'}
 if(a&&a.hash&&a.pathname===location.pathname&&a.hash===location.hash&&!a.target){e.preventDefault();route()}
 const b=e.target.closest('[data-cmd]')
 if(!b)return
 const [cmd,v]=b.dataset.cmd.split(':')
 if(cmd==='showLead'){
  const panel=b.closest('section'), expanded=panel.classList.toggle('expanded')
  b.setAttribute('aria-expanded',String(expanded))
  b.textContent=expandLabel(expanded)
  return
 }
 switch(cmd){
 case 'zoomGuide':{
 const [h,,file]=walk[+v]
 openPanel('<h2>'+t(copy[h])+'</h2><img class="guideZoom" alt="'+t(copy[h])+'" src="'+photo('./guide/'+file)+'">')
 dialog.classList.add('walkZoom');return}
 case 'expand':$('#grid').classList.remove('fold');b.remove();return
 case 'close':dialog.close();return

 case 'copySource':case 'copyItem':{
 const url=cmd==='copySource'?'https://weidian.com/item.html?itemID='+v:new URL(productPath(v),location.href).href
 try{
  await navigator.clipboard.writeText(url)
  if(!b.dataset.original)b.dataset.original=b.innerHTML
  b.textContent=t(copy[308])
  clearTimeout(b.restoreLabel)
  b.restoreLabel=setTimeout(()=>{b.innerHTML=b.dataset.original},2000)
 }catch{window.prompt(cmd==='copySource'?bonus(4):t(copy[307]),url)}
 return}
 case 'setLang':case 'setCurrency':
 if(cmd==='setLang'){lang=v;storage.setItem('finder-lang',v);titleCache.clear();}
 else{currency=v;storage.setItem('finder-currency',v)}
 {
 const product=dialog.open&&activeProduct()?byID(activeProduct()):null
 const selected=selection.index
 const scroll=dialog.scrollTop,focusId=b.closest('.prefList').id
 b.closest('.prefList').hidePopover()
 if(product)updateShell();else render()
 if(product){detail(product,selected);displayPhoto(product,selected,selection.preview);dialog.scrollTop=scroll}
 document.querySelector('[popovertarget="'+focusId+'"]')?.focus({preventScroll:true})
 return}
 case 'all':case 'saved':case 'home':go(cmd);return
 case 'menu':$('#nav').classList.toggle('show');return
 case 'showqc':go('qc');return
 case 'find':search(v);return
 case 'tryphoto':{try{const sample=photo(data[4106].pic);await match(await (await fetch(sample)).blob())}catch{if($('#msg'))$('#msg').textContent=translate('Could not compare this photo. Try a JPG or PNG, or reload the page.')}return}
 case 'upload':upload();return
 case 'save':
 saved.has(v)?saved.delete(v):saved.add(v);storage.setItem('finder-saved',JSON.stringify([...saved]));updateShell()
 document.querySelectorAll('[data-cmd="save:'+v+'"]').forEach(el=>el.outerHTML=heart(byID(v)))
 if(section==='saved')render();return
 case 'pick':{
  const x=byID(selection.id),[group,index]=v.split('-').map(Number)
  const [,p]=x.options.groups[group].values[index]
  selection.choices[group]=index
  const y=b.parentElement.scrollTop
  put('options',optionPanel(x))
  const current=dialog.querySelector('[data-cmd="pick:'+v+'"]')
  current.parentElement.scrollTop=y;current.focus({preventScroll:true})
  if(p)displayPhoto(x,selection.index,p)
  return}
 case 'slide':case 'pic':{
  const x=byID(selection.id),buttons=[...$('#strip').children],count=buttons.length
  let i=cmd==='pic'?+v:selection.index
  if(cmd==='slide')for(let n=0;n<count;n++){i=(i+Number(v)+count)%count;if(!buttons[i].hidden)break}
  if(!buttons[i]||buttons[i].hidden)return
  displayPhoto(x,i)
  if(b.closest('.gallery'))$('#big').scrollIntoView({block:'center'})
  return}
 case 'cat':if(location.pathname.startsWith('/category/')&&!location.hash){history.replaceState(null,'',(v?'/category/'+v+'/':'/products/')+location.search)}if(section==='home'&&v){go('category/'+v);return}category=v;pageNo=1;break
 case 'photoSource':photoSource=photoSource===v?'':v;pageNo=1;break
 case 'photoType':photoSource='';sellerMode=v==='list';pageNo=1;break
 case 'qc':qcOnly=!qcOnly;pageNo=1;break
 case 'clear':go(['home','qc','saved'].includes(section)?section:'all');return
 case 'next':pageNo++;break
 case 'prev':pageNo--;break
 default:return
 }
 render();if(cmd==='next'||cmd==='prev'||cmd==='cat')$('#heading').scrollIntoView()
})
dialog.onclick=e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()}
dialog.onclose=()=>{selection.id='';matchSeq++;updateTitle();if(activeProduct()){
 if(previous||(document.referrer&&new URL(document.referrer).origin===location.origin&&history.length>1))history.back()
 else location.replace(window.embedded?'#home':'/products/')
 }}
async function init(){
 if(window.embedded)data=window.embedded.catalog
 else{
  data=await fetch('./catalog.json',{cache:'no-cache'}).then(r=>r.json())
 }
 window.addEventListener('hashchange',route);route();startPrices();startFeatures();document.getElementById('ssr')?.remove();document.querySelector('main').hidden=false
 window.addEventListener('pageshow',e=>{if(e.persisted){if(isHome()){put('extraRails',homeExtras());fitHome()}refreshPrices()}})}
init().catch(err=>{console.error(err);put('slot',t('Catalog unavailable. Please reload this page.'))})
