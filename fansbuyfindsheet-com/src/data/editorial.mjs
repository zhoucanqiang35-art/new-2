import { addCatalogCase } from '../../../editorial/catalog-cases.mjs';
import { faqSources } from './faq.js';

export default addCatalogCase('fansbuy', {
  brand: 'FansBuy',
  faqPath: '/faq/',
  sources: {
    ...faqSources,
    missingInfo: ['Official Fansbuy inspection exceptions', 'https://fansbuy.com/helpCenter?id=724&type=detail'],
  },
  faq: [
    ['How do I check which FansBuy order belongs to a split seller shipment?', 'Compare the seller’s domestic tracking with each received item in Packing Centre. Record quantities that have arrived, and check My Orders for the status of the remainder before reporting a shortage.', 'guide'],
    ['What should I do if the seller never specified which accessories come with an item?', 'Save the original listing and ask the seller through FansBuy which accessories are included. Check the scope of standard inspection, then ask about a specific photo or video service if you need to see an included part before dispatch.', 'missingInfo'],
    ['How do I compare the FansBuy shipping deposit with the final amount?', 'Open the parcel record and match the final measured weight, outside dimensions, route and paid services to the original submission. Review any balance adjustment with that parcel ID.', 'guide'],
  ],
  articles: [
    {
      slug: 'verify-a-fansbuy-variant-before-checkout',
      title: 'Verify a FansBuy Weidian Listing and Variant Before Checkout',
      description: 'Use a real T-shirt listing to confirm where a FansBuy buy link leads and match the seller option you want.',
      sources: ['guide', 'diy'],
      links: [['Open the Findsheet example for Weidian item 7711451421', '/product/?path=%2Ft-shirts%2Fcp-company-t-shirt-2993.html'], ['Read the FansBuy buying guide', '/how-to-buy/']],
      related: ['write-a-fansbuy-diy-order', 'inspect-a-fansbuy-t-shirt'],
      sections: [
        ['Verify the product destination', 'Open the directory example for item 7711451421 and compare its original Weidian link with the FansBuy product page. The title is a starting point. Match the item ID and gallery before choosing an option. Keep the seller link if you later need to use FansBuy’s search or DIY Order.'],
        ['Choose the exact variant before comparing totals', 'For a T-shirt, confirm the print, color and size together. Several option labels can point to the same general photo. Read the seller’s size chart for your selected option and check how FansBuy itemizes seller delivery before adding the item to the cart.'],
        ['Save what you imported', 'Take a screenshot with the chosen option selected and keep it with the purchase order. If the agent asks you to approve a substitute, compare it with your original selection. If the original link does not import, send those same details in a manual request.'],
      ],
    },
    {
      slug: 'write-a-fansbuy-diy-order',
      title: 'Write a FansBuy DIY Order When a Seller Link Will Not Import',
      description: 'Give FansBuy a seller URL, exact variant label and price that the buyer can verify.',
      sources: ['diy', 'guide'],
      related: ['verify-a-fansbuy-variant-before-checkout', 'document-a-fansbuy-seller-mismatch'],
      sections: [
        ['Recover the original listing', 'Copy the Weidian or other seller URL and make sure it opens. If the variant has disappeared on the seller’s page, ask about its current availability. If it appears on the seller page but does not import, open the FansBuy DIY Order form.'],
        ['Enter the specific request', 'Fill in the listing details shown in the form. Use the precise variant text, size, quantity and its displayed price. Include a marked image when the available label is ambiguous. If you want two sizes, specify each quantity so the buyer can distinguish them.'],
        ['Put price or substitution decisions back in your hands', 'Ask the buyer to confirm before switching the item, color or size. Keep the original request and the seller screenshot. Later, compare them with the order line and any warehouse label before clearing the item for a parcel.'],
      ],
    },
    {
      slug: 'inspect-a-fansbuy-t-shirt',
      title: 'Read FansBuy T-Shirt QC Photos for Print, Seams and Size Labels',
      description: 'Work from the saved pictures of item 7321418559 to decide which additional views a real order may need.',
      sources: ['inspection', 'guide'],
      links: [['View the saved QC record for Weidian item 7321418559', '/qc-photos/?id=7321418559']],
      related: ['request-an-electronics-inspection', 'document-a-fansbuy-seller-mismatch'],
      sections: [
        ['Find the print and the garment edges', 'The public QC set for 7321418559 shows a dark printed garment. Find the print in one photo and use the garment edges to check where the design sits. A folded front view helps identify the design while leaving some of its alignment out of frame.'],
        ['Decide which photo fills the gap', 'For print alignment, ask for a flat view with both shoulder seams visible. For a missing label, ask for a close-up of the collar and care tag. If you need chest width, specify both underarm points and ask for the reading to be visible. Check the service and price in FansBuy.'],
        ['Use your own Packing Centre record to decide', 'Open the photos attached to the purchase in FansBuy. A reference set may show a different size or shipment. Keep the seller screenshot and your current inspection photos together if you need to ask about a mismatch.'],
      ],
    },
    {
      slug: 'request-an-electronics-inspection',
      title: 'What FansBuy Electronics QC Covers and How to Request More',
      description: 'Use FansBuy’s inspection policy to plan an accessory, connector or power-on check before shipping.',
      sources: ['inspection', 'missingInfo', 'insurance'],
      related: ['inspect-a-fansbuy-t-shirt', 'prepare-evidence-for-a-delivery-claim'],
      sections: [
        ['Read the standard inspection exclusions', 'FansBuy describes standard inspection for digital items as a visual check. If you need to know whether a device powers on, whether the exact charger arrived or whether a port is damaged, review the inspection policy and ask which additional checks are available for your order.'],
        ['Specify a short series of observable checks', 'For an accessory question, name the expected part and ask for the device and included accessories laid out together. For a connector or serial label, ask for a close-up. Where a video is relevant, ask what the service can record and whether separate insurance evidence requirements apply.'],
        ['Order the check before selecting the item for dispatch', 'Use the order number and keep the item in Packing Centre while FansBuy answers. Compare any returned footage with the seller specifications before deciding whether to ship, request clarification or open an after-sales case.'],
      ],
    },
    {
      slug: 'reconcile-a-split-seller-shipment',
      title: 'Reconcile Split Seller Shipments in the FansBuy Packing Centre',
      description: 'Use purchase orders and domestic tracking to account for every item before consolidating.',
      sources: ['guide', 'combine'],
      related: ['measure-a-fansbuy-parcel-before-paying', 'document-a-fansbuy-seller-mismatch'],
      sections: [
        ['List what each seller parcel should contain', 'For every FansBuy purchase, record the selected variants and quantities. If a seller sends the order in two shipments, write down each domestic tracking number and the items it should carry. Keep different sellers as separate rows, even when their shipments arrive on the same day.'],
        ['Mark arrivals in Packing Centre', 'Open the received item and compare its order and warehouse photo against the expected line. Check My Orders for anything in transit. If a shipment has arrived and a line still appears short, collect the tracking and pictures before contacting support.'],
        ['Decide which cleared items will ship now', 'Select the arrivals that are ready. Hold any row that is waiting for a photo or reply. Before waiting for the final seller parcel, check dates on items already stored and compare the quote and eligible lines for one parcel versus two.'],
      ],
    },
    {
      slug: 'measure-a-fansbuy-parcel-before-paying',
      title: 'Use FansBuy Rehearsal Packing to Compare a Parcel Quote',
      description: 'Compare provisional and measured dimensions before choosing a FansBuy route for bulky or mixed items.',
      sources: ['guide', 'estimate'],
      related: ['read-a-fansbuy-shipping-adjustment', 'reconcile-a-split-seller-shipment'],
      sections: [
        ['Decide whether measurements could change the route', 'Start with an estimate matched to the items you want to ship in Packing Centre. A large shoe box or outerwear can affect carton size and which lines accept it. If you want measurements before finalizing the shipment, check availability and service pricing for FansBuy’s Rehearsal Package Service.'],
        ['Save the exterior measurements and options together', 'When FansBuy records the packed carton, write down gross weight, dimensions, packaging selections and eligible lines. Use the units requested in the calculator. Compare the new estimate with the same contents and destination used for the first run.'],
        ['Choose the best supported option for the contents', 'Check the line’s billed weight, carton limits and conditions plus the value of keeping original packaging. If you change the parcel contents or packing, ask which measurements will apply, then review the final options and address before dispatch.'],
      ],
    },
    {
      slug: 'read-a-fansbuy-shipping-adjustment',
      title: 'Reconcile a FansBuy Shipping Deposit and Final Parcel Charge',
      description: 'Match the initial submission with the actual packed parcel and review any balance adjustment.',
      sources: ['guide', 'fees', 'estimate'],
      related: ['measure-a-fansbuy-parcel-before-paying', 'find-a-fansbuy-last-mile-number'],
      sections: [
        ['Keep the initial submission figures', 'At Submit Shipping, record the parcel ID, line, estimate and any packing or insurance choices. FansBuy’s beginner guide explains that an initial charge can be adjusted after the parcel has been measured. Keep the confirmable numbers with the order record.'],
        ['Open the final record after packing', 'Compare gross weight and outside dimensions with your estimate. Check which billed weight the line uses and whether extras display separately. For example, a heavier reinforced carton can affect the weight input even if the selected items are unchanged.'],
        ['Reconcile the adjustment against the correct record', 'Review any credit or request for additional funds using that parcel, rather than the item order. Send support the parcel ID, original amount, final amount and measurements if the adjustment is unclear. Keep the final receipt for the shipment.'],
      ],
    },
    {
      slug: 'document-a-fansbuy-seller-mismatch',
      title: 'Document a Wrong FansBuy Item Before Requesting After-Sales Help',
      description: 'Give FansBuy a seller screenshot, exact order details and warehouse proof while the item is still available.',
      sources: ['returns', 'inspection'],
      related: ['write-a-fansbuy-diy-order', 'reconcile-a-split-seller-shipment'],
      sections: [
        ['Distinguish a mismatch from a missing view', 'Compare the original variant to the warehouse pictures. If the expected size tag or color label is out of frame, ask for that view first. If a label clearly names another option, save the picture with the order number visible in your own notes.'],
        ['Make the request easy to review', 'Send the exact requested option, what arrived, the seller screenshot and the marked inspection photo. If the issue is quantity, include the domestic shipment record and check whether the seller split the order. State whether you would prefer exchange or return if eligible.'],
        ['Keep the item in Packing Centre', 'Leave the item outside the international shipment while FansBuy checks the seller’s terms, deadlines and possible domestic freight charges. Review the after-sales response before selecting it again or replacing it in your parcel.'],
      ],
    },
    {
      slug: 'find-a-fansbuy-last-mile-number',
      title: 'Find the Local Tracking Number for a FansBuy Parcel',
      description: 'Follow Track shipping from My Packages and identify the provider responsible for a local delivery.',
      sources: ['guide', 'help'],
      related: ['read-a-fansbuy-shipping-adjustment', 'prepare-evidence-for-a-delivery-claim'],
      sections: [
        ['Start with Track shipping', 'Open the correct FansBuy parcel in My Packages, then use Track shipping. Record the parcel ID, route and international carrier number. The purchase order belongs to the items and may list a separate number for the seller’s domestic delivery.'],
        ['Check for a local handoff', 'Look at the carrier’s updates for a local provider or a new tracking number. Save the latest scan date and location. If there is a delivery attempt or pickup notice, consult the local carrier’s instructions and retain the tracking screenshots.'],
        ['Escalate using both references', 'If the handoff cannot be confirmed, send FansBuy the parcel record, carrier number, any last-mile number and the last event you can verify. Ask whether delivery is with the international line or local provider, and which party can make the next update.'],
      ],
    },
    {
      slug: 'prepare-evidence-for-a-delivery-claim',
      title: 'Prepare Photos and Video for a FansBuy Delivery Claim',
      description: 'Check the applicable insurance terms before shipping, then document a damaged or incomplete parcel from first opening.',
      sources: ['insurance', 'inspection'],
      related: ['request-an-electronics-inspection', 'find-a-fansbuy-last-mile-number'],
      sections: [
        ['Review requirements for your service and item', 'Before you dispatch, check the terms of the selected route and any insurance. Find what is covered and which evidence is required. If the item is a device, confirm with FansBuy whether its terms call for a warehouse video and a particular unboxing or power-on sequence.'],
        ['Record the first opening continuously', 'Show the exterior condition, label and seals, then the full opening and all the contents. Take close photos of any damage or missing-item evidence while keeping the original unedited footage and packaging. Compare the contents against the parcel list.'],
        ['Report against the parcel rather than only the purchase', 'Send FansBuy the parcel ID, tracking number, item list, photos and footage using the applicable claims process. Confirm the deadline and any documentation the carrier requires. If several items are affected, identify each against the correct purchase order.'],
      ],
    },
  ],
});
