import { buy } from '../lib/shared.js';

export const officialGuide = 'https://www.lovegobuy.com/article/index?article_id=10003';
export const freight = 'https://m.lovegobuy.com/shipping/estimation/index';
export const support = 'https://www.lovegobuy.com/help-center/index';

export const guides = [
  ['find', 'Find the Weidian product', 'Search the spreadsheet by product name or Weidian item ID. Open a result to compare photos and the reference item price.', 'find', 'FindSpreadsheet search', '/spreadsheet/?q=7858402075', 'Try this search'],
  ['compare', 'Check available QC photos', 'Use the product gallery to review listing photos, then check the QC section for available warehouse inspection photos.', 'compare', 'FindSpreadsheet warehouse QC', '/products/7708809364/', 'Open the QC sample'],
  ['order', 'Open the item on LoveGoBuy', 'Select Buy on LoveGoBuy and confirm the seller, color, size and quantity on the product page.', 'order', 'FindSpreadsheet product page', buy('7858402075'), 'Open LoveGoBuy listing'],
  ['pay', 'Select options and pay for the item', 'Review the seller price and domestic delivery in your cart before paying for the item.', 'pay', 'LoveGoBuy product selection example', officialGuide, 'Official purchase instructions'],
  ['inspect', 'Inspect warehouse photos', 'Open Warehouse in your LoveGoBuy account and check the photos for your order. Compare the color, size and condition with what you selected.', 'inspect', 'LoveGoBuy warehouse example', support, 'LoveGoBuy Help Center'],
  ['ship', 'Estimate shipping and prepare a parcel', 'Select the items to send, enter the destination, and compare the routes and charges displayed for the parcel.', 'ship', 'LoveGoBuy parcel example', freight, 'Shipping calculator'],
];

const costBreakdown = 'https://www.lovegobuy.com/article/index?article_id=10019';

export const faqTitle = 'LoveGoBuy Spreadsheet FAQ';

export const faqs = [
  ["qc-identifiers","Matching a listing to warehouse photos",[
    ["Which number should I enter for QC?", "Use the digits after itemID in the Weidian link. For a LoveGoBuy link, use the id value. The number at the end of a Findspreadsheet page address is a separate catalog number."],
    ["Do archived photos show the exact pair I will receive?", "They show a previous inspection. Check the size label and color against your selected option, then review your own warehouse photos before shipping."],
    ["Why can a listing have photos but no QC?", "Seller images and warehouse inspections come from different sources. An empty QC section means the current archive has no inspection to show for that ID."]]],
  ["spreadsheet", "LoveGoBuy spreadsheet and product search", [
    ["What is the LoveGoBuy spreadsheet?", "LoveGoBuy Daily is an independent catalog of Weidian finds from Findspreadsheet. Browse sneakers, clothing, accessories and more, compare reference prices and available QC photos, then open a listing on LoveGoBuy to order.", ["View spreadsheet", "/spreadsheet/"]],
    ["How do I search for a LoveGoBuy find by Weidian link or item ID?", "Paste the original Weidian product link or its itemID into the spreadsheet search bar. Product names and supported LoveGoBuy product URLs work too. If the listing is absent, search the exact ID once, then try the original link on LoveGoBuy.", ["Try this search", "/spreadsheet/?q=7708809364"]],
    ["Can I find Taobao, Tmall or 1688 items in this LoveGoBuy spreadsheet?", "This LoveGoBuy Daily catalog indexes Weidian items. LoveGoBuy also accepts supported Taobao, Tmall and 1688 product links on its own platform. Paste those original seller links directly into LoveGoBuy.", ["Official purchase instructions", officialGuide]],
    ["How does LoveGoBuy image search work on LoveGoBuy Daily?", "Upload or paste a clear photo of one item. LoveGoBuy Daily compares it in your browser with indexed Findspreadsheet photos. Results are ranked by visual similarity. Open a result and confirm the item ID, seller photos and variant.", ["Image Search", "/image-search/"]],
  ]],
  ["warehouse-qc", "LoveGoBuy QC photos and warehouse inspection", [
    ["How do I find LoveGoBuy QC photos by Weidian item ID?", "Open QC Photos and enter the Weidian item ID to look for archived warehouse photos. You can also check the QC section on a product page. Item 7708809364 is an example with archived photos.", ["QC Photos", "/qc-photos/"]],
    ["What is the difference between seller photos and LoveGoBuy warehouse QC?", "Seller photos show the advertised product. Archived QC photos show a past order and can differ by size, color or batch. After buying, review the photos attached to your own order in LoveGoBuy Warehouse.", ["Open the QC sample", "/products/7708809364/#warehouse-qc"]],
    ["What if the LoveGoBuy QC finder shows no photos?", "The current archive may not contain inspection photos for that listing. Use the seller gallery to review the advertised item. If you place an order, check its own warehouse photos before submitting the parcel.", ["Buying Guide", "/how-to-buy/#step-inspect"]],
    ["What can I check in LoveGoBuy warehouse photos before shipping?", "Compare the photos with your order for color, size labels, quantity, visible marks and condition. If something looks wrong or you need a measurement, contact LoveGoBuy about the warehouse item before adding it to an outbound parcel.", ["LoveGoBuy Help Center", support]],
  ]],
  ["price-payment", "LoveGoBuy ordering, USD prices and payment", [
    ["How do I order Weidian finds through LoveGoBuy?", "Open the item in LoveGoBuy Daily and select Buy on LoveGoBuy. On the agent page, verify the seller and item, choose your variant and quantity, then review the order total before paying. LoveGoBuy purchases the item from the seller and receives it at its warehouse.", ["Full buying guide", "/how-to-buy/"]],
    ["Why can the LoveGoBuy spreadsheet list price differ from the item page?", "LoveGoBuy Daily uses the Findspreadsheet AllProducts price throughout the site. The price on LoveGoBuy may vary by option. Check your selection before paying.", ["View spreadsheet", "/spreadsheet/"]],
    ["Does the LoveGoBuy spreadsheet price include international shipping?", "The displayed amount is the item price estimate. Review domestic delivery at order checkout and international shipping when preparing the parcel. Any other applicable charges are shown by the agent for the particular order or route.", ["Official LoveGoBuy cost breakdown", costBreakdown]],
    ["Can I change the spreadsheet currency without changing the language?", "Yes. The currency selector changes the displayed price conversion, while the language selector controls supported interface text. Both selections are saved separately in your browser."],
    ["Can I open the same Weidian item with another shopping agent?", "Open Other purchasing platforms on the product detail page and choose a supported agent. Compare the same Weidian item ID and confirm each agent’s current price, variant availability and shipping options."],
  ]],
  ["shipping", "LoveGoBuy shipping calculator, parcels and tracking", [
    ["How do I use the LoveGoBuy shipping calculator?", "Choose the destination and item category, estimate the parcel weight, and add package dimensions when known. Compare eligible routes using the same inputs. Review the final quote for the packed parcel before paying.", ["Shipping calculator", freight]],
    ["Why can shipping cost change after packing?", "Actual weight is what the parcel weighs on a scale. Volumetric weight estimates the space the box occupies. A route may bill the higher of the two under its own rules. Compare the packed dimensions and billed weight if the quote changes.", ["Official Freight Calculator", freight]],
    ["Can I consolidate multiple orders into one LoveGoBuy parcel?", "When items are stored in your warehouse, select the ones you want to ship together. Check that the selected route can accept every item and compare the quote with any split-parcel options before paying.", ["Official purchase instructions", officialGuide]],
    ["Where do I track a LoveGoBuy parcel after dispatch?", "Open Parcels in your LoveGoBuy account and select the shipment to find its current status and tracking details. If the route shows a carrier tracking number, you can also check that carrier’s tracking page.", ["Official purchase instructions", officialGuide]],
    ["What should I do if warehouse QC shows the wrong item?", "Open the affected order and contact LoveGoBuy before submitting the parcel for international shipping. Provide the order number, seller item and relevant photos. Check the available resolution and any applicable deadline or fee with support.", ["Contact LoveGoBuy support", support]],
  ]],
];
faqs.unshift(['daily','Using LoveGoBuy Daily',[
['When do the featured picks change?','The starting position rotates each day at midnight in China. Use the Latest sort in the spreadsheet to see recently added items.'],
['Why are some prices marked ≈?','This is a saved estimate. We show it if a current Findspreadsheet quote has not arrived. Recheck your exact option on LoveGoBuy.'],
['Why is my price chart empty?','The chart needs two verified observations. You can see the first check as a single dated entry.'],
['Does a change in the exchange rate count as a price drop?','No. We compare the listing price in yuan for the same Weidian ID. A new dollar conversion alone does not qualify.'],
['Where are my hearts saved?','Saved picks stay in this browser. Clearing site storage removes your shortlist and local price checks.'],
['Do the budget buttons include shipping?','The limits apply to item prices in US dollars before freight. Use packed dimensions and your destination for a separate shipping quote.']
]])
