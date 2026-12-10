const home = 'https://www.ponybuy.com/';

export default {
  brand: 'PonyBuy',
  sources: {
    shopping: ['PonyBuy official shopping service', home],
    price: ['PonyBuy official product and shipping example', 'https://www.ponybuy.com/products/3/7619155803'],
    help: ['PonyBuy official Help Center and policy links', home],
  },
  faq: [
    ['Where do I buy a product from PonyBuy Findsheet?', 'Open the seller listing through the PonyBuy link or paste the original marketplace URL into PonyBuy. Check the product ID and options on PonyBuy and use your own platform account to order.', 'shopping'],
    ['What does the Weidian item ID identify?', 'It identifies the original seller listing. Save the digits from itemID in the Weidian URL so you can compare the catalog entry with the item opened at the agent.', 'shopping'],
    ['What if I have the original Taobao or 1688 product link?', 'Paste the original link into PonyBuy and review the result there. Save the marketplace name and item ID with the selected option before adding it to an order.', 'shopping'],
    ['How should I compare two PonyBuy listings that reuse a gallery photo?', 'Keep each seller URL and item ID separate. Compare the price for the same size and color and check each seller’s measurements. Confirm the matched listing when the purchase page opens.', 'shopping'],
    ['Why can the PonyBuy checkout amount differ from the price on Findsheet?', 'Check the current item option and the price on PonyBuy before paying. The official product screen distinguishes the product and its delivery within China from the international leg from the warehouse.', 'price'],
    ['What do I check when selecting several colors or sizes?', 'Choose each seller option and quantity individually. Read the order back line by line and keep a copy of the exact option labels and prices as shown at checkout.', 'price'],
    ['What if PonyBuy cannot load the seller link?', 'Open the original link to check that it still works, then try the current URL in PonyBuy. If the product remains unavailable, give support the marketplace, item ID and intended option before ordering another listing.', 'shopping'],
    ['How do I know whether the original marketplace seller has dispatched?', 'Open the purchase order to review the seller’s progress and the available domestic carrier reference. Warehouse receipt is a later step, so check the intake record before assuming inspection photos are ready.', 'shopping'],
    ['Can products from different sellers arrive at different times?', 'Yes. Each seller sends its items to the warehouse. Follow each purchase order and confirm intake separately. Group received items once you choose what to send together.', 'shopping'],
    ['Does PonyBuy inspect orders at the warehouse?', 'PonyBuy describes an inspection after received items reach its warehouse. Check the order record for available photos or inspection information and compare visible size, color and condition with your selection.', 'shopping'],
    ['Where can I check the difference between listing pictures and order photos?', 'Use the seller gallery to identify the expected design. Use your PonyBuy warehouse record to review the specific item that arrived. Keep both sets when reporting a visible mismatch.', 'shopping'],
    ['What if I cannot see the tag in PonyBuy’s warehouse photos?', 'Identify the purchase order and ask about a photo of the specific tag or seam. Confirm whether the service is available and whether fees apply before you prepare the international parcel.', 'help'],
    ['What if part of a PonyBuy order appears to be missing?', 'Check the order quantities and whether the seller sent several boxes. Match the warehouse intake with each expected shipment and send PonyBuy the order, domestic tracking and receipt details if a unit is missing.', 'shopping'],
    ['Can I consolidate PonyBuy purchases into one parcel?', 'PonyBuy describes selecting received items from the warehouse and grouping them into a parcel. Check route eligibility, dimensions and the current quote before choosing what to combine.', 'shopping'],
    ['Where do I check the storage deadline for items waiting at PonyBuy?', 'Use the official Storage topic and the warehouse entry for the item. Check the applicable date before waiting for another seller to dispatch or before deciding to consolidate later.', 'help'],
    ['Which shipping charges should I budget separately?', 'Record the item price and any seller-to-warehouse delivery first. After intake, check the actual parcel charge and the packing or service choices shown for delivery from the warehouse to your address.', 'price'],
    ['How can I plan PonyBuy packing for shoes or fragile items?', 'Identify the products that need protection and review the official Packaging topic. Compare the recommended carton size and any additional charge with the shipping quote for the intended parcel.', 'help'],
    ['What if the PonyBuy inspection shows a different size or visible damage?', 'Keep the affected item in the warehouse and contact the agent from the purchase record. Provide the seller option, order number and the specific photo, then confirm the current return or exchange conditions.', 'help'],
    ['Where do I check PonyBuy’s shipping and destination requirements?', 'Review the official Delivery topics for charges, customs and receipt information. Confirm the requirements for the chosen route and provide accurate contents and delivery address.', 'help'],
    ['What information should I save after PonyBuy dispatches the package?', 'Keep the international parcel number, carrier tracking reference and latest scan. Save any local tracking number listed after a handoff if you need help with pickup or delivery.', 'help'],
    ['What if a delivered PonyBuy parcel is damaged?', 'Save the label, carton, photographs and parcel reference. Review the official Insurance and Compensation topic and contact support promptly to confirm the applicable reporting and evidence requirements.', 'help'],
  ],
};
