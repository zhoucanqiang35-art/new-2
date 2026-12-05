export const officialGuide = 'https://usfans.com/beginner-guide';
export const searchAlternatives = [
  {
    title: 'Paste a seller link into USFans',
    text: 'If you already have a Taobao, Tmall or 1688 URL, paste it into the search box on USFans and open the matching listing.',
    image: 'paste-link.webp', alt: 'USFans official screenshot with arrows from a seller URL to the USFans search box',
    width:1100, height:618, official:true,
  },
  {
    title: 'Look up a product from a photo',
    text: 'Use Image Search on USFans Sheet Lab to find catalog matches. You can also select the camera icon on USFans and upload the photo there.',
    image: 'photo-search.webp', alt: 'USFans official screenshot with an arrow identifying the image upload button',
    width:1100, height:588, official:true,
  },
];

export const orderSteps = [
  {
    title: 'Find a product on USFans Sheet Lab',
    text: 'Enter a product name or Weidian ID in the homepage search box, or use Image Search. Open a result to compare the photos and reference price.',
    image: 'search.jpg', alt: 'USFans Sheet Lab search field with the example Weidian ID entered',
    width:600, height:169, marker:[90,43],
  },
  {
    title: 'Open the listing on USFans',
    text: 'On our product page, check the listing ID and select Buy on USFans to open that item on the official platform.',
    image: 'purchase.jpg', alt: 'The Buy on USFans button on a USFans Sheet Lab product page',
    width:595, height:200, marker:[18,43],
  },
  {
    title: 'Choose the exact style, size and quantity',
    text: 'On USFans, choose the color or style, size, and quantity. Use Add to Cart to keep browsing or Buy Now to start an order.',
    image: 'select-options.webp', alt: 'Official USFans product page showing product options and order buttons',
    width:1920, height:1026, official:true,
  },
  {
    title: 'Review and pay for the items',
    text: 'Confirm the items, local delivery charge and any optional services at checkout. Pay USFans for this part of the order before warehouse processing.',
    image: 'item-payment.webp', alt: 'Official USFans checkout showing order payment options',
    width:1440, height:770, official:true,
  },
  {
    title: 'Check the warehouse photos before shipping',
    text: 'Review color, measurements and condition in your USFans Warehouse after the item arrives. The image below shows an example of public QC on this spreadsheet.',
    image: 'qc-example.jpg', alt: 'Real public warehouse inspection photos on a USFans Sheet Lab product page',
    width:1184, height:430,
  },
  {
    title: 'Submit a parcel and review the shipping quote',
    text: 'In Warehouse, select the items to ship, enter your address, and choose a shipping route. Review the international shipping deposit before paying.',
    image: 'parcel-shipping.webp', alt: 'Official USFans example of the international shipping payment screen',
    width:1440, height:667, official:true,
  },
  {
    title: 'Track the parcel',
    text: 'After dispatch, open User Center and select Parcels to check the latest shipping updates.',
    image: 'track-parcel.webp', alt: 'Official USFans parcel tracking screen with shipping events',
    width:1440, height:667, official:true,
  },
  {
    title: 'Confirm delivery',
    text: 'Once the parcel arrives, confirm receipt from Parcels. If something needs attention, use the after-sales option on that parcel.',
    image: 'confirm-delivery.webp', alt: 'Official USFans parcel page showing the delivery confirmation action',
    width:1920, height:855, official:true,
  },
];

const [findProduct, openListing, ...checkoutSteps] = orderSteps;
export const buyerSteps = [findProduct, openListing, ...searchAlternatives, ...checkoutSteps];
