export const categories = ['Shoes','Hoodies','T-shirts','Jackets','Pants','Headwear','Accessories','Jerseys','Short sets','Electronics','Other finds'];

export const helpUrl = 'https://litbuy.com/help';
const sample = '/product/weidian/7872186220/';
export const steps = [
  ['Search the LitBuy spreadsheet', 'Open Spreadsheet and use a category, product name, Weidian item ID, or source link. Open a result and compare its item ID with the one you searched for.', 'catalog-search.jpg', 'Spreadsheet search results for Weidian item 7872186220', '/spreadsheet/?q=7872186220', 'Try the sample search', '在 LitBuy 商品表格里找商品', '打开商品表格，按分类、商品名、微店商品编号或原链接查找。打开结果后核对商品编号。'],
  ['Find a product from a photo', 'Open Image Search, choose a JPG, PNG, or WebP, and review the visually similar results. A clear crop of the item can help. Open a result to verify the model and item ID.', 'image-search.jpg', 'Image Search page and its Choose an image upload control', '/image-search/', 'Open Image Search', '用照片找商品', '打开图片搜索，上传 JPG、PNG 或 WebP，查看相似结果。尽量裁出商品主体，再到详情页核对商品型号和编号。'],
  ['Open the exact Weidian item on LitBuy', 'On the product page choose Buy on LitBuy. In LitBuy, confirm the listing, colour, size, quantity, and current price before continuing to order confirmation.', 'product-action.jpg', 'Product details showing the item ID, Buy on LitBuy, and variant controls', sample, 'Open the sample product', '通过 LitBuy 打开对应的微店商品', '在详情页点击购买按钮，到 LitBuy 核对链接、颜色、尺码、数量和当前价格，再进入订单确认。'],
  ['Use Fill & Buy for a manual order', 'If LitBuy cannot open the source link through its usual product search, consult its Fill & Buy instructions. Enter the original URL and specify the exact options, quantity, and any instructions for the buyer agent.', 'purchase.webp', 'LitBuy’s annotated Fill & Buy form for a manual purchase', 'https://litbuy.com/diy-order', 'Open Fill & Buy', '常规链接打不开时使用 Fill & Buy', '如果 LitBuy 常规搜索无法打开原链接，可查看 Fill & Buy 指南，填写真实链接、规格、数量和给代购员的备注。'],
  ['Follow the order to the warehouse', 'After checkout, open Order in your LitBuy account. Follow seller dispatch and warehouse intake there. Use the order’s contact option if the seller needs more information or the item has not arrived.', 'order.webp', 'LitBuy’s official order screen highlighting details and Contact Buyer', helpUrl, 'Open official order help', '跟踪订单到仓', '下单后打开 LitBuy 账户里的订单，查看商家发货和仓库入库状态。需要补充信息或查询进度时，从对应订单联系代购员。'],
  ['Review the warehouse QC photos', 'Open the stored item in Warehouse and zoom in on the inspection photos. Compare the variant, quantity, condition, and any visible measurements. Ask the agent about discrepancies before you request shipping.', 'review-qc.webp', 'LitBuy’s warehouse screen showing the QC Images row and Contact Buyer', helpUrl, 'Open official warehouse help', '核对仓库验货照片', '在 Warehouse 打开已入库商品，放大查看款式、数量、外观和可见尺寸。有疑问时在申请发货前联系代购员。'],
  ['Estimate freight and create a parcel', 'Check eligible lines with the freight estimator, then choose the stored items to ship. Review the destination, packing options, shipping line, and quoted charge on the Create Parcel screen.', 'submit-parcel.webp', 'LitBuy’s Create Parcel screen showing selected items and Submit Now', 'https://litbuy.com/shipping-estimate', 'Open the freight estimator', '预估运费并创建包裹', '先用官方运费估算器查看可用线路，再选择要寄出的在库商品。在创建包裹页核对目的地、包装、线路和报价。'],
  ['Track the international parcel', 'After dispatch, open the parcel record for the tracking number and route. Follow carrier events there. Confirm receipt after checking the delivered items and use the parcel record to contact support if needed.', 'track.webp', 'LitBuy’s international parcel screen showing route, parcel details, and receipt confirmation', helpUrl, 'Open official shipment help', '跟踪国际包裹', '包裹发出后，从 LitBuy 包裹记录查看单号、线路和物流。收到并核对商品后再确认收货，如有问题从包裹记录联系支持。'],
];

export const faqGroups = [
  ['Find products', '查找商品', [
    ['What is the LitBuy spreadsheet?', 'LitBuy QC Finds is an independent, searchable catalog using product records from Findspreadsheet. Browse categories, compare the listed USD reference prices, and open the linked product record. Registration, ordering, and payment take place on LitBuy.', '/spreadsheet/', 'Browse the spreadsheet', 'LitBuy 商品表格是什么？', '这是使用 Findspreadsheet 商品记录的独立查询目录。可按分类浏览、比较美元参考价，并打开对应商品。注册、下单和付款在 LitBuy 完成。'],
    ['How do I find a product by Weidian ID or link?', 'Enter the numeric Weidian item ID or paste the original product link in the spreadsheet search box. You can also search the product name. Compare the item ID on the detail page with the ID on the seller or LitBuy listing before you choose a variant.', '/spreadsheet/', 'Search by Weidian ID', '如何用微店编号或链接找商品？', '在商品表格搜索框输入微店数字编号、原商品链接或商品名。选规格前，对照详情页与微店或 LitBuy 的商品编号。'],
    ['Can I find LitBuy products by uploading a photo?', 'Use Image Search to upload a JPG, PNG, or WebP. The tool compares your image with indexed images in this preview catalog. Crop out text, borders, or other items where possible. A visual match can lead to a different model, so verify the item ID and variant.', '/image-search/', 'Try image search', '可以上传照片搜索 LitBuy 商品吗？', '可以在图片搜索上传 JPG、PNG 或 WebP，与当前预览目录中的已索引图片比较。可以先裁掉文字、边框和其他商品。相似结果仍需核对型号、编号和款式。'],
    ['Why did a saved LitBuy or Weidian link stop opening?', 'A seller can remove a listing, change a listing ID, or sell out of a variation. Search again with the original item ID and check the current listing and available options. If you are considering a replacement, compare its new item ID and specifications before paying.', '/spreadsheet/', 'Find the item again', '为什么收藏的 LitBuy 或微店链接打不开？', '商家可能下架商品、更改编号或售罄某个规格。用原编号再查一次，确认现时链接和库存。考虑替代款时，对照新商品的编号和规格。'],
  ]],
  ['Ordering and prices', '下单和价格', [
    ['How do I order from Weidian through LitBuy?', 'Open a product here and choose Buy on LitBuy. Once there, verify the original seller, choose the variant and quantity, add any instructions for the buyer, and review the order before payment. After submission, use your LitBuy Order page for status updates.', '/how-to-buy/', 'See the shopping guide', '如何通过 LitBuy 购买微店商品？', '从本网站详情页进入 LitBuy，核对商家，选择规格和数量，填写必要备注，并在付款前确认订单。提交后到 LitBuy 订单页看进度。'],
    ['What is Fill & Buy, and when should I use it?', 'LitBuy offers Fill & Buy for listings that its standard search cannot parse. Supply the original link, product name, current seller price when available, colour, size, quantity, and clear instructions. Confirm whether the agent can purchase and ship the item.', 'https://litbuy.com/diy-order', 'Open Fill & Buy', '什么是 Fill & Buy，什么时候用？', '当 LitBuy 常规搜索无法解析商品链接时，可以使用 Fill & Buy。填原链接、商品名、可查到的商家现价、颜色、尺码、数量和清楚的备注，并核对代购和运输资格。'],
    ['Why can the LitBuy checkout price differ from the spreadsheet?', 'The USD amount here is a Findspreadsheet product-price reference. The seller can change the price, or charge different amounts for different options. At checkout, verify the live variant price, conversion, domestic delivery, and any applicable fees. International shipping is quoted separately.', '/spreadsheet/', 'Review catalog prices', '为什么 LitBuy 结账价可能不同？', '这里的美元金额是 Findspreadsheet 商品参考价。商家可能改价或按规格定价。结账时核对所选规格现价、汇率、中国境内运费及相关费用，国际运费另行报价。'],
  ]],
  ['QC photos and warehouse', '验货图和仓库', [
    ['What do LitBuy QC photos show?', 'QC means quality control. Warehouse photos document an item that arrived for inspection. This catalog matches available photos to the source Weidian item ID. For your own order, use the photos tied to your LitBuy order to verify the received variant and condition.', '/qc/', 'Open QC Finder', 'LitBuy QC 验货图能看什么？', 'QC 是仓库验货照片，记录已到仓的商品。本站按原微店编号匹配可用图。自己下单后，应查看绑定自己订单的照片，核对实际到货规格和外观。'],
    ['Why does a product gallery show seller photos?', 'The gallery uses seller photos when Findspreadsheet has no matched inspection photos for that Weidian ID. The label beneath the main image identifies the source. Check your own LitBuy warehouse record after the item is received and inspected.', '/qc/', 'Check by item ID', '为什么详情页显示商品图？', '当 Findspreadsheet 没有匹配到这个微店编号的 QC 图时，主图库会显示商家商品图，图片下方会注明来源。自己的订单入库验货后，也可在 LitBuy 仓库记录中查看。'],
    ['What should I check in warehouse inspection photos?', 'Compare the visible colour, labels, quantity, condition, stitching, and measurements against the listing and order. Lighting and camera angle can affect the result. Keep the item at the warehouse while you ask about visible differences or request any extra checks available for the order.', helpUrl, 'Open LitBuy inspection help', '仓库验货照片应该检查哪些地方？', '将可见颜色、标签、数量、外观、走线和尺寸与商品页及订单对照。灯光和角度可能影响判断。发现差异时，先在仓库阶段联系代购员，了解是否能补拍或进一步检查。'],
    ['Why is an item visible in Order before it appears in Warehouse?', 'Order tracks the buyer’s purchase, seller dispatch, and incoming progress. Warehouse shows stored items after intake and inspection. Check the order status if you are waiting for an item, and use the message option on that order to ask about delays.', helpUrl, 'Read official warehouse help', '为什么订单里有商品，仓库里还没有？', '订单页面跟踪购买、商家发货和入库进度。仓库页面显示已完成收货、验货和存放的商品。长时间等待时，从对应订单查状态或联系代购员。'],
    ['Can I return or exchange an item after seeing its QC photos?', 'Contact LitBuy through the affected order as soon as you notice a problem. Include the option ordered, the issue, and photos that show it. Seller acceptance, timing, possible domestic postage, and any fees depend on current terms and the order’s status.', helpUrl, 'Open official after-sales help', '看完 QC 图发现问题，可以退换吗？', '发现问题后尽快从 LitBuy 对应订单提交咨询，附上购买规格、问题说明和照片。商家是否同意、办理时效、国内运费及费用取决于当前规则和订单状态。'],
  ]],
  ['Parcels and shipping', '包裹和运输', [
    ['How do I combine items in one LitBuy parcel?', 'In Warehouse, select the stored items you want to ship together and check the storage dates. Create a parcel, verify the delivery address, compare shipping lines, and review the packing options. Destination restrictions and the parcel’s contents can affect the available routes.', '/how-to-buy/', 'See the parcel instructions', '如何把几件商品合成一个 LitBuy 包裹？', '在仓库勾选准备一起寄出的已入库商品，同时查看存放日期。创建包裹后核对地址，比较线路和包装。目的地及商品类型会影响可用线路。'],
    ['How much does international shipping from LitBuy cost?', 'Use the official freight estimator with the destination, product type, expected packed weight, and dimensions. Route availability and chargeable weight depend on the parcel. Review any packing fees and the updated quote after the parcel has been measured.', 'https://litbuy.com/shipping-estimate', 'Open the LitBuy freight estimator', 'LitBuy 国际运费是多少钱？', '在官方运费估算器输入目的地、商品类型、预估包裹重量和尺寸。线路与计费重量以实际包裹为准，打包测量后应再核对包装费用和更新后的报价。'],
    ['How do I track a LitBuy parcel after dispatch?', 'Open the parcel record in your LitBuy account and copy the tracking number or follow the carrier link. Check the carrier’s latest event. If tracking stalls or the delivered contents differ, keep the packaging and relevant photos and contact LitBuy from the parcel record.', helpUrl, 'Open official tracking help', 'LitBuy 国际包裹发出后怎么查物流？', '打开账户内的包裹记录，复制物流单号或点击承运商链接，查看最新扫描记录。物流停滞或到货不符时，保留包装和相关照片，从该包裹联系 LitBuy。'],
  ]],
];

const interfaceCopy = {
  agentUnverified: ['Unverified', '访问待核实'],
  copyWeidianLink: ['Copy Weidian link', '复制微店商品链接'],
  availableQc: ['Products with QC photos', '有 QC 验货图的商品'],
  shoppingGuideTitle: ['How to buy through LitBuy', '如何通过 LitBuy 购物'],
  shoppingGuideIntro: ['Find a product in the spreadsheet and follow the order from Weidian to LitBuy’s warehouse and international shipping.', '从商品表格找商品，了解微店下单、LitBuy 仓库验货和国际运输的具体操作。'],
  shoppingFaqTitle: ['LitBuy Spreadsheet FAQ', 'LitBuy 商品表格常见问题'],
  shoppingFaqIntro: ['Answers about Weidian product links, LitBuy ordering, warehouse QC photos, shipping estimates, and parcel tracking.', '解答微店链接、LitBuy 下单、仓库 QC 验货图、运费估算和物流查询等问题。'],
  guideSiteScreenshot: ['LitBuy QC Finds screenshot', 'LitBuy QC Finds 实际截图'],
  guideOfficialScreenshot: ['LitBuy official tutorial screenshot', 'LitBuy 官方教程操作图'],
  guideOfficialSource: ['LitBuy Help Center and official tutorial', 'LitBuy 官方帮助中心和新手教程'],
  qcPendingBody: ['Findspreadsheet is still awaiting inspection photos for this item.', 'Findspreadsheet 正在等待这个商品的验货图。'],
  qcUnavailableBody: ['Findspreadsheet has no warehouse inspection photos for this item.', 'Findspreadsheet 暂无这个商品的仓库验货图。'],
};

const stepLinksZh = ['试用示例搜索', '打开图片搜索', '打开示例商品', '打开 Fill & Buy', '打开订单帮助', '打开仓库帮助', '打开运费估算器', '打开物流帮助'];
const faqLinksZh = [
  ['浏览商品表格', '按微店编号搜索', '试用图片搜索', '重新查找商品'],
  ['查看购物指南', '打开 Fill & Buy', '查看目录价格'],
  ['打开 QC 查询', '按商品编号查询', '打开验货帮助', '查看仓库帮助', '打开售后帮助'],
  ['查看包裹操作', '打开运费估算器', '打开物流帮助'],
];

steps.forEach(([title, body, , , , link, zhTitle, zhBody], i) => {
  interfaceCopy[`shoppingStepTitle${i}`] = [title, zhTitle];
  interfaceCopy[`shoppingStepBody${i}`] = [body, zhBody];
  interfaceCopy[`shoppingStepLink${i}`] = [link, stepLinksZh[i]];
});
faqGroups.forEach(([title, zhTitle, entries], group) => {
  interfaceCopy[`faqGroup${group}`] = [title, zhTitle];
  entries.forEach(([question, answer, , link, zhQuestion, zhAnswer], i) => {
    interfaceCopy[`faqQuestion${group}-${i}`] = [question, zhQuestion];
    interfaceCopy[`faqAnswer${group}-${i}`] = [answer, zhAnswer];
    interfaceCopy[`faqLink${group}-${i}`] = [link, faqLinksZh[group][i]];
  });
});
export const editorialCopy = Object.fromEntries(['en', 'zh-CN'].map((locale, index) => [
  locale,
  Object.fromEntries(Object.entries(interfaceCopy).map(([key, copy]) => [key, copy[index]])),
]));
