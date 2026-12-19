const deptNames={"shoes": ["Shoes", "\u978b\u5b50"], "shoes--qc": ["Shoes - QC", "\u978b\u5b50\u9a8c\u8d27"], "hoodies-sweaters": ["Hoodies/Sweaters", "\u536b\u8863/\u6bdb\u8863"], "t-shirts": ["T-Shirts", "T \u6064"], "jackets": ["Jackets", "\u5939\u514b"], "pants-shorts": ["Pants/Shorts", "\u957f\u88e4/\u77ed\u88e4"], "women": ["Women", "\u5973\u88c5"], "hat-scarf": ["Headwear", "\u5e3d\u5b50/\u56f4\u5dfe"], "underwear-socks": ["Underwear/Socks", "\u5185\u8863/\u889c\u5b50"], "jersey": ["Jersey", "\u7403\u8863"], "bags-belt": ["Bags/Belt", "\u7bb1\u5305/\u8170\u5e26"], "electronics": ["Electronics", "\u7535\u5b50\u4ea7\u54c1"], "watch": ["Watch", "\u624b\u8868"], "perfume": ["Perfume", "\u9999\u6c34"], "glasses": ["Glasses", "\u773c\u955c"], "other-stuff": ["other-stuff", "\u5176\u4ed6\u5546\u54c1"]}
function deptTitle(k){
 const [en,zh]=deptNames[k]||[k,k]
 if(lang==='en')return en
 if(lang==='zh-CN')return zh
 if(k==='pants-shorts')return translate('Pants & shorts')
 if(k==='hoodies-sweaters')return translate('Hoodies & sweaters')
 if(k==='shoes--qc')return translate('Shoes')+' - QC'
 if(k==='other-stuff')return translate('Other')
 return en.split('/').map(translate).join('/')
}
function localizeCategories(){
 translateDepartment()
 all('[data-title]').forEach(el=>el.textContent=deptTitle(el.dataset.title).replaceAll('/', '/\u200b'))
 if(page==='category'||page==='qc-photos')$('.rail [aria-current]')?.scrollIntoView({inline:'center',block:'nearest'})
}
function showCategory(){
 const g=JSON.parse($('#group').textContent),isQC=g.slug==='shoes--qc',bar=$('#pager')
 let filter=Object.hasOwn(g.facets,params.get('filter'))?params.get('filter'):''
 const pants=g.slug==='pants-shorts'
 if(pants&&lang==='zh-CN')$('[data-filter=Pants]').textContent='长裤'
 let order=['latest','price','click'].includes(params.get('sort'))?params.get('sort'):pants?'featured':'latest'
 let direction=params.get('sort_asc')==='asc'?1:-1
 let current=Math.max(1,parseInt(params.get('page'))||1)
 const labels=['First','Previous','Next','Last']
 function paint(){
  const ids=filter?g.facets[filter]:g.ids
  const attr={price:'price',latest:'date',click:'views'}[order]
  const list=ids.map(n=>items[n]);if(order!=='featured')list.sort((a,b)=>direction*(a[attr]-b[attr])||a.n-b.n)
  const pages=Math.max(1,Math.ceil(list.length/100));current=Math.min(pages,current)
  const url=(num,f=filter)=>{let u=new URLSearchParams();if(f)u.set('filter',f);u.set('sort',order);u.set('sort_asc',direction===1?'asc':'desc');u.set('page',num);return '?'+u}
  all('[data-filter]').forEach(a=>{a.href=url(1,a.dataset.filter);a.classList.toggle('active',filter===a.dataset.filter)})
  $('#filterName').textContent=filter?' › '+facetLabel(filter):''
  all('[data-order]').forEach(b=>{let on=order===b.dataset.order;b.setAttribute('aria-pressed',on);b.querySelector('i').textContent=b.dataset.order==='featured'?'':on?(direction===1?'↑':'↓'):'↕'})
  statusBox.textContent=list.length.toLocaleString(lang)+' '+translate('Products')
  cards.innerHTML=list.slice((current-1)*100,current*100).map(x=>card(x,isQC).replace('/product/?id='+x.id,'/product/?id='+x.id+'&amp;from='+g.slug).replace('</b></a>','</b><small>'+icon('eye')+' '+x.views.toLocaleString(lang)+'</small></a>')).join('')
  const link=(num,title,off)=>off?'<span aria-disabled="true">'+title+'</span>':'<a href="'+safe(url(num))+'" '+(current===num?'aria-current="page"':'')+'>'+title+'</a>'
  let begin=Math.max(1,Math.min(current-2,pages-4))
  const captions=lang==='zh-CN'?['首页','上一页','下一页','末页']:labels.map(translate)
  bar.innerHTML=link(1,captions[0],current===1)+link(current-1,captions[1],current===1)+Array.from({length:Math.min(5,pages)},(_,j)=>link(begin+j,begin+j)).join('')+link(current+1,captions[2],current===pages)+link(pages,captions[3],current===pages)
  document.documentElement.classList.remove("loading-list")
  syncPicks()
 }
 all('[data-order]').forEach(b=>b.onclick=()=>{direction=order===b.dataset.order?-direction:-1;order=b.dataset.order;current=1;paint();const query=new URLSearchParams(location.search);query.set('sort',order);query.set('sort_asc',direction===1?'asc':'desc');query.delete('page');history.replaceState(null,'','?'+query)})
 paint()
}
function facetLabel(k){
 const slug=Object.keys(deptNames).find(s=>deptNames[s][0]===k)
 return slug?deptTitle(slug):brandNames.has(k)?brandLabel(k):translate(k)
}
const categoryTips={
 shoes:['Sneakers Boots Slides',53,'运动鞋、靴子和拖鞋可按品牌和价格筛选。','买鞋时该对比哪个尺寸？','先量双脚脚长，再看卖家标的是脚长还是鞋垫内长。对照较长一只脚的尺寸选码。'],
 'shoes--qc':['Shoes Size',403,'打开带有仓库实拍的鞋款，对照鞋标、鞋盒和鞋底。','鞋子验货图要看什么？','检查左右脚尺码、鞋盒货号和颜色是否一致，再放大查看鞋面、鞋底和接缝。'],
 'hoodies-sweaters':['Knit Zip-up Pullover',379,'对比针织衫、拉链卫衣和套头衫的版型与做工。','落肩款怎么看是否合身？','落肩线通常比实际肩宽更宽。平铺常穿的卫衣，比较胸宽和后领中心到袖口的距离。'],
 't-shirts':['Graphic Cotton T-shirt',379,'浏览印花短袖、基础款和长袖上衣。','如何比较两件 T 恤的尺码表？','先统一厘米和英寸，再确认卖家给的是平铺胸宽还是整圈胸围，最后比较衣长。'],
 jackets:['Jacket Puffer Vest',379,'挑选轻薄外套、夹克、马甲和保暖上衣。','夹克叠穿需要留多少空间？','穿上常用内搭，量一件能轻松抬手的外套，比较胸宽、袖窿和袖长。'],
 'pants-shorts':['Jeans Pants Shorts',379,'按裤型与长度挑选牛仔裤、长裤和短裤。','裤脚位置由哪些尺寸决定？','从裆底沿内缝量到裤脚，再核对前裆长和腰围。高腰和低腰款的裤长不能直接比较。'],
 women:['Dress Skirt Shoes',379,'浏览女装、鞋履和配饰。','不同店铺可以直接选相同尺码吗？','先确认尺码表是身体尺寸还是成衣尺寸，再分别比较胸围、腰围和臀围。'],
 'hat-scarf':['Cap Beanie Scarf',379,'查看棒球帽、针织帽、围巾及其他配饰。','均码帽怎么判断松紧？','沿眉毛上方水平量头围，再对比帽子的调节范围和面料弹性。'],
 'underwear-socks':['Socks Underwear Set',403,'核对袜筒长度、内衣版型和每包件数。','图片中的商品都包含在内吗？','以选中规格的件数为准。多色展示可能只供选色，下单前先确认是单件还是套装。'],
 jersey:['Jersey Football Basketball',379,'比较球队、赛季以及球衣套装。','怎么避免选错球衣？','核对主客场配色、赛季、背号和姓名印字，同时确认是否包含短裤。'],
 'bags-belt':['Bag Belt Wallet',403,'浏览箱包、腰带、钱包和小皮具。','包里能装下日常物品吗？','将最大随身物品的尺寸与包口宽度、内层高度和底部深度比较，注意拉链开口可能更窄。'],
 electronics:['Headphones Earbuds Accessories',425,'选购耳机、电子设备及配件前先检查兼容性。','商品是整机还是只有配件？','核对选项中的型号、接口和包装清单。带电池的商品还要查看可用运输线路。'],
 watch:['Watch Sport Leather',379,'比较表盘、表壳及表带款式。','表壳和表带适合我的手腕吗？','测量腕围并对照表带调节范围，再用现有手表比较表径和上下表耳的间距。'],
 perfume:['Perfume Style Size',425,'浏览不同香型和容量的香水。','下单前要确认哪些信息？','核对香型、浓度、毫升数以及是否为试用装，并先查看目的地能否运输该液体。'],
 glasses:['Glasses Style Size',379,'按镜框形状和尺寸挑选眼镜与太阳镜。','怎样参考现在的眼镜选尺寸？','查看镜腿内侧的镜片宽度、鼻梁宽度和镜腿长度，再与商品参数逐项比较。'],
 'other-stuff':['Jewelry Accessories Set',403,'浏览首饰、配件和组合套装。','选小配件时要核对什么？','确认材质、大小、数量和连接方式。成对展示的商品要看规格是否写明一对。']
}
function translateDepartment(){
 if(lang==='en')return
 all('.chips a,[data-filter]').forEach(el=>el.textContent=facetLabel(el.dataset.filter||el.textContent.trim()))
 if(page!=='category')return
 const [features,index,desc,q,a]=categoryTips[document.body.dataset.dept]
 const zh=lang==='zh-CN', labels=window.guideLabels
 all('.cathead p,.catInfo>p span:first-child').forEach(el=>el.textContent=zh?desc:features.split(' ').map(translate).join(' · '))
 $('.catInfo details summary').textContent=zh?q:translate(labels[index])
 $('.catInfo details p').textContent=zh?a:translate(labels[index+1])
}
