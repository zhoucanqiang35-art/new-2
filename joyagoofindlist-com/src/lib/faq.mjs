const help = 'https://mgt.joyagoo.com/help-center/';
export const sources = {
  official: 'https://joyagoo.com/',
  shopping: help + 'shopping-assistant-guidance/',
  status: help + 'status-of-the-shopping-agent-orders/',
  storage: help + 'how-long-can-the-goods-be-stored-in-the-joyagoo-warehouse/',
  returns: help + 'terms-of-promised-returns-with-no-reasons/',
  payment: help + 'available-payment-methods/',
  insurance: help + 'insurance-policy-compensation-rules-insurance-purchase-instruction/',
};

export const faqTopics = [
  {
    id:'find-products', title:'Joyagoo Spreadsheet, product links and image search',
    entries:[
      ['What is the Joyagoo Spreadsheet?', 'Joyagoo Findlist organizes Findspreadsheet listings by category and connects each supported listing to the matching Weidian item on Joyagoo. Use it to compare photos, review catalog prices and look for available warehouse QC photos. Joyagoo and the seller handle checkout, inventory and order support.', 'official'],
      ['How do I search by Weidian item ID or name?', 'On the homepage or catalog, enter a product name, a few distinctive words, or the numeric Weidian item ID. The ID is the number after itemID in a Weidian link and appears on our product page. Searching by ID is the most direct option when several listings share the same name.'],
      ['How does Joyagoo image search work on this spreadsheet?', 'Upload a JPG, PNG or WebP up to 15 MB. Your browser compares it with indexed product photos, alternate gallery views, available variant images and warehouse QC photos linked to our catalog. Logo and navigation artwork are excluded. Open results to confirm the exact item ID because visual similarity alone cannot identify a seller or color.', null],
      ['How can I improve a reverse image search?', 'Use one clearly visible item per picture. Crop out menus, watermarks, people and unrelated objects where possible. An alternate view, such as a full side profile or the front of a garment, can produce a better match. If the seller ID is visible, search for that ID to verify the result.'],
      ['Why do prices or product names differ between the spreadsheet and Joyagoo?', 'The spreadsheet shows Findspreadsheet data and an estimated currency conversion. A seller can update their listing, remove an option, or charge a different price for a size, version or color. On Joyagoo, open the exact variant and confirm the current item price and domestic delivery fee before paying.', 'shopping'],
      ['Can I search Joyagoo with a Taobao, Tmall, 1688 or Weidian link?', 'Yes. Paste the seller URL into the official Joyagoo search field so it can import the listing. If a link cannot be parsed, look for Joyagoo’s DIY Orders option and supply the seller link, quantity, size, color and any other details needed to identify the item.', 'shopping'],
    ],
  },
  {
    id:'orders-payment', title:'How to buy on Joyagoo, orders and payment',
    entries:[
      ['How do I place a Joyagoo order from this website?', 'Open the product, confirm the Weidian ID, then choose Buy on Joyagoo. Sign in on Joyagoo, pick the exact color, size and quantity, and check the domestic delivery fee. Add the item to your cart or start checkout. After the seller sends it to the warehouse, review inspection photos and submit a separate international parcel.', 'shopping'],
      ['Does the Joyagoo Spreadsheet price include international shipping?', 'The displayed reference price is for the item. At order checkout check the product amount, any seller domestic delivery charge and applicable payment costs. International parcel postage is quoted later for the packed parcel, destination and shipping route. Keep both payments in mind when comparing the total.', 'shopping'],
      ['What payment methods does Joyagoo support?', 'Available top-up and payment methods depend on the currency and the options shown for your account. The official payment table lists supported currencies by method. At checkout compare the amount charged, exchange rate and any provider fees before choosing a payment method.', 'payment'],
      ['What do Purchased, Seller Sent and QC Completed mean on Joyagoo?', 'Purchased means Joyagoo has placed the seller order. Seller Sent means the item is on its domestic trip to the warehouse. Stock Arrived is the warehouse receipt stage. QC Completed means the inspection is available or finished. Stored in Warehouse means you can select the item when preparing an eligible parcel.', 'status'],
      ['What should I do if a Joyagoo order stays on Purchased?', 'Check messages and the item’s order history first. If the seller has yet to dispatch it or needs more information, contact the agent through that order. Include the order number and the exact item option so the agent can check the seller’s status or discuss available alternatives.', 'shopping'],
      ['How do I choose the right shoe or clothing size?', 'Find the size chart for the exact seller listing and product version. Compare measurements with shoes or a garment you already own using the same measurement points. If fit matters, ask for a measurement photo when the item reaches the warehouse and compare it before submitting the parcel.', 'shopping'],
    ],
  },
  {
    id:'qc-warehouse', title:'Joyagoo QC photos, warehouse storage and returns',
    entries:[
      ['Where can I find Joyagoo QC photos?', 'The spreadsheet product page shows available warehouse images in its warehouse QC section. For an item you ordered, use the photos in your own Joyagoo order as the primary reference. Check the order number and the chosen option before using a photo to assess your item.', 'shopping'],
      ['How are stock photos different from warehouse QC photos?', 'Stock and variant photos show the seller’s listing or a particular option. Warehouse inspection photos show an item received by an agent and can help you review condition, color, labels, or visible defects. Compare photos against your exact order before making a return or shipping decision.', 'shopping'],
      ['What should I check in warehouse QC photos before shipping?', 'Start with the model, color, size label and quantity. Inspect stitching, marks, seams, soles or hardware that matter to the item. If you cannot read a label or verify a measurement, ask through the order for a clearer photo while the return or exchange window is still open.', 'shopping'],
      ['Why does a product page show no public warehouse photos?', 'A public warehouse image may be unavailable for that listing. The listing gallery remains available for comparison. After your order reaches the Joyagoo warehouse, check the inspection associated with your own order and contact support if your order shows QC Completed but its photos are missing.', 'status'],
      ['How long is free Joyagoo warehouse storage?', 'Joyagoo publishes a 90-day free storage period for items starting when their order changes to Stored. An unpaid parcel has a separately published storage period. Check the countdown displayed in your account for each item or parcel, and use the available extension before its deadline if you need more time.', 'storage'],
      ['How do Joyagoo returns and exchanges work after QC?', 'Use the return or exchange action next to the relevant order as soon as you notice an issue. Joyagoo’s shopping guide describes a five-day window after QC. Seller eligibility, item condition and the reason can affect approval or charges. Attach relevant photos and confirm domestic return costs with the agent before proceeding.', 'returns'],
      ['Can I change an option or cancel after the seller ships?', 'Contact the agent in the order to check whether a change is still available. Before dispatch the seller may be able to amend or cancel. After dispatch it may need to go through a return or exchange, subject to the order status and applicable seller terms.', 'returns'],
    ],
  },
  {
    id:'shipping-tracking', title:'Joyagoo shipping estimates, rehearsal and tracking',
    entries:[
      ['How do I estimate Joyagoo international shipping?', 'Go to the official Joyagoo site and use the delivery estimate or parcel quote for your destination. Compare shipping lines using the expected packed weight and dimensions. The final options depend on the actual package, its contents and your destination, so check the quote again before payment.', 'official'],
      ['What is the difference between actual and volumetric weight?', 'Actual weight comes from the scale. Volumetric weight converts the box dimensions into a billing weight using the selected route’s formula. A bulky light parcel can cost more than its scale weight suggests. Check which billing weight and divisor apply to the route you choose.', 'shopping'],
      ['What is Joyagoo rehearsal packing?', 'Rehearsal packs the selected items to establish package measurements before final international shipping payment. Standard parcel submission begins with an estimate and may need an adjustment once packed. The official shopping guide lists a rehearsal service fee. Check the current amount and available packing options before confirming.', 'shopping'],
      ['Can I consolidate purchases from multiple sellers into one parcel?', 'When the orders you want are stored, select the eligible items together in Warehouse and review the available shipping lines. Decide whether to keep retail packaging and whether reinforcement or insurance is useful. Compare the resulting volume and route rules before paying.', 'shopping'],
      ['Why are some shipping lines unavailable for my Joyagoo parcel?', 'Route availability depends on destination, package limits and the contents declared for the parcel. The Warehouse submission flow filters the options for the selected items. If no suitable line appears, check the parcel contents and dimensions or ask Joyagoo support whether separating the items is possible.', 'shopping'],
      ['How do I track my Joyagoo parcel after dispatch?', 'Open the parcel in your Joyagoo account and check its carrier, tracking number and last event. Compare the Joyagoo status with the named carrier’s tracking page. If the parcel stays at one stage beyond the route’s expected update window, contact support with the parcel ID and last tracking event.', 'status'],
      ['What should I check before buying Joyagoo parcel insurance?', 'Open the insurance policy and see which events the selected line covers, its exclusions and evidence requirements. Keep parcel labels, tracking and clear photos of the packaging and contents if something goes wrong. Eligibility and compensation depend on the route and applicable policy.', 'insurance'],
      ['Do I need to account for customs, tax or carrier charges?', 'Check the delivery line’s quoted terms and the rules for your destination before paying. Confirm which charges Joyagoo includes and whether a carrier or customs authority may request payment separately. Enter accurate parcel details and keep the order and shipping receipts.', 'shopping'],
    ],
  },
];

export const faqMessages = Object.fromEntries(faqTopics.flatMap(topic => [
  ['faqTopic-' + topic.id, topic.title],
  ...topic.entries.flatMap(([question, answer], index) => [
    [`faqQ-${topic.id}-${index}`, question], [`faqA-${topic.id}-${index}`, answer],
  ]),
]));
