const cases = {
  oopbuy: {
    slug: 'spreadsheet-to-order',
    guideLabel: 'Match an OopBuy listing before ordering',
    heading: 'Check the denim collection against the exact seller option',
    note: 'The OopBuy Findsheet example is Weidian item 7869128363, a denim jacket and jeans collection. The title describes the collection, so check whether the selected option is for the jacket, the jeans, or both. Match the option photo and size chart on the OopBuy product screen before reviewing the first payment.',
    productLabel: 'Denim jacket and jeans collection · Weidian 7869128363',
    productPath: '/products/7869128363/',
    directory: ['Browse OopBuy jackets', '/categories/jackets/'],
  },
  litbuy: {
    slug: 'replace-an-outdated-listing',
    guideLabel: 'Check a Litbuy listing and its seller ID',
    heading: 'Trace a saved pair of slides to its Weidian listing',
    note: 'The Litbuy page for Minimalist Casual Slides 054 uses the catalog record 5983 in its address. Use the Weidian seller address shown on the product page when comparing a replacement. For slides that look alike, compare the upper shape, outsole and the seller’s size scale before switching listings.',
    productLabel: 'Minimalist Casual Slides 054 · catalog record 5983',
    productPath: '/products/5983/',
    directory: ['Browse Litbuy shoes', '/categories/shoes/'],
  },
  usfans: {
    slug: 'request-warehouse-photos-before-repacking',
    guideLabel: 'Check a USFans set before repacking',
    heading: 'Check both pieces against the USFans order',
    note: 'Open the catalog’s hoodie-and-jogger set and note the seller option shown for each piece. In your USFans warehouse order, check the garment labels and ask for a photo that shows both pieces if one is folded beneath the other. Confirm the contents before choosing how the warehouse will repack the parcel.',
    productLabel: 'Hoodie and jogger set · catalog record 8297',
    productPath: '/product/?source=%2Fhoodies-sweaters%2Fhoodie-and-jogger-set-18z-8297.html',
    directory: ['Browse USFans hoodies and sweaters', '/categories/hoodies-sweaters/'],
  },
  lovegobuy: {
    slug: 'compare-rehearsal-parcel-quotes',
    guideLabel: 'Compare LoveGoBuy packing choices for a pair of shoes',
    heading: 'Run both packing choices for the same sneaker listing',
    note: 'Use Weidian item 7847735455 as the reference for the pair. Compare the LoveGoBuy warehouse estimate with the seller shoe box retained and with the protection you would request if the box were removed. Keep the destination and goods description the same, then compare route eligibility and billed weight using the packed dimensions.',
    productLabel: 'NYC Retro Running Sneakers · Weidian 7847735455',
    productPath: '/product/7847735455/',
    directory: ['Browse LoveGoBuy shoes', '/categories/shoes/'],
  },
  kakobuy: {
    slug: 'compare-weidian-listings-with-identical-photos',
    guideLabel: 'Compare similar Kakobuy sneaker listings by ID',
    heading: 'Use the seller ID to confirm which sneaker you are viewing',
    note: 'Open Weidian item 7847774909 in the Kakobuy Findsheet. When another listing uses a similar chunky-runner photo, compare the outsole, panel layout and the description of the selected finish. Keep the exact Weidian ID in Kakobuy so the photo, size chart and purchase request stay tied to the same seller listing.',
    productLabel: 'Runner 7 distressed sneakers · Weidian 7847774909',
    productPath: '/products/7847774909/',
    directory: ['Browse Kakobuy shoe finds', '/browse/?category=shoes'],
  },
  sugargoo: {
    slug: 'resolve-an-order-at-the-right-stage',
    guideLabel: 'Check a Sugargoo pack before requesting a correction',
    heading: 'Compare the count in the sock order with the warehouse record',
    note: 'Use the catalog listing 7869497169 as an example. Record the selected sock option and number of pairs from the paid order. If the warehouse photo shows a folded bundle, ask for the pairs and label to be shown before filing a count discrepancy. Use the relevant Sugargoo order action once you know whether the goods are still with the seller or already in storage.',
    productLabel: 'Ape Emblem Crew Socks · Weidian 7869497169',
    productPath: '/products/7869497169/',
    directory: ['Browse Sugargoo accessories', '/browse/?category=accessories'],
  },
  superbuy: {
    slug: 'confirm-the-two-superbuy-payments',
    guideLabel: 'Separate a Superbuy purchase from its parcel charge',
    heading: 'Use one Weidian listing to track both Superbuy payments',
    note: 'Start with Weidian item 7857789312 and identify the chosen variant in the Superbuy purchase. Save the seller amount and domestic shipping with that order. When the warehouse prepares an international parcel, record the measured carton, selected shipping line and parcel quote beside the separate shipment reference.',
    productLabel: 'Superbuy purchase example · Weidian 7857789312',
    productPath: '/products/7857789312/',
    directory: ['Open the illustrated Superbuy purchase workflow', '/guide/'],
  },
  hipobuy: {
    slug: 'choose-search-or-custom-order',
    guideLabel: 'Use HipoBuy search or Custom Order for the same listing',
    heading: 'Carry the sock pack specifications into a HipoBuy Custom Order',
    note: 'Search HipoBuy using the original link for Weidian item 7869696051. If the import omits the seller’s pack options, keep the original option wording, the number of pairs per pack and the quantity of packs you want. Add those details to the Custom Order request to give the agent a single option to identify.',
    productLabel: 'Orb Graphic Crew Socks · Weidian 7869696051',
    productPath: '/products/7869696051/',
    directory: ['Open the HipoBuy illustrated guide', '/how-to-buy/'],
  },
  piko: {
    slug: 'verify-a-weidian-import',
    guideLabel: 'Verify a sneaker import in PikoBuy',
    heading: 'Match the low-top sneaker variant after import',
    note: 'Use item 7848421845 to compare the original Weidian listing with its PikoBuy import. Confirm the low-top design, color and seller size scale before choosing a size. If the import has no picture for your option, keep the original option name and verify the listing with PikoBuy before ordering.',
    productLabel: 'Low-Top Casual Sneakers · Weidian 7848421845',
    productPath: '/products/7848421845/',
    directory: ['Browse PikoBuy shoes', '/categories/shoes/'],
  },
  itao: {
    slug: 'measure-before-comparing-freight',
    guideLabel: 'Compare iTaoBuy freight with the packed shoe dimensions',
    heading: 'Compare two packing scenarios for the same canvas sneakers',
    note: 'Use Weidian item 7851422720 to identify the canvas sneaker listing. For your iTaoBuy estimate, compare the warehouse carton with and without the seller shoe box using the same destination and goods. Enter the actual outer dimensions and scale weight of each packing plan before comparing which routes are available.',
    productLabel: 'Embroidered Canvas Sneakers · Weidian 7851422720',
    productPath: '/products/7851422720/',
    directory: ['Browse iTaoBuy footwear', '/categories/shoes/'],
  },
  ponybuy: {
    slug: 'track-two-legs-of-ponybuy-shipping',
    guideLabel: 'Track a PonyBuy order from the seller to the final parcel',
    heading: 'Record the domestic and international references separately',
    note: 'Open the messenger bag listing with Weidian ID 7867262971. After submitting the PonyBuy order, write down the exact bag option and its seller-to-warehouse tracking reference. If you consolidate it with other purchases, record the international parcel number beside the list of included items. Use the right number for the stage you are checking.',
    productLabel: 'Monogram Messenger Bag 9110 · Weidian 7867262971',
    productPath: '/product/weidian-7867262971/',
    directory: ['See the PonyBuy buying guide', '/guides/'],
  },
  fansbuy: {
    slug: 'write-a-fansbuy-diy-order',
    guideLabel: 'Prepare a FansBuy DIY order for a two-piece set',
    heading: 'Write a DIY instruction that identifies every piece',
    note: 'Open the Casual Tracksuit Set saved as catalog record 6150 and check the current Weidian listing. In the FansBuy DIY form, keep the seller link beside the exact color and size and say whether the selected option includes both pieces. Confirm the quantity of sets separately from the number of garments.',
    productLabel: '002 Casual Tracksuit Set · catalog record 6150',
    productPath: '/product/?path=%2FShortSets%2F002-casual-tracksuit-set-6150.html',
    directory: ['Open the FansBuy buying guide', '/how-to-buy/'],
  },
  vigor: {
    slug: 'compare-eligible-vigorbuy-routes',
    guideLabel: 'Check how packaging affects eligible VigorBuy routes',
    heading: 'Compare packing the same slide sandals with and without the seller box',
    note: 'Use item 7857111044 as the reference for the pair of slides in a mixed parcel. Compare two packing estimates using the same items and delivery address. Record the final carton dimensions, scale weight and protection for each option, then check the routes returned by VigorBuy for those inputs.',
    productLabel: 'Minimalist Casual Slides 054 · Weidian 7857111044',
    productPath: '/products/7857111044/',
    directory: ['Browse VigorBuy shoes', '/categories/shoes/'],
  },
};

export function catalogCase(key) {
  const example = cases[key];
  return {
    ...example,
    guidePath: '/seo-articles/' + example.slug + '/',
  };
}

export function addCatalogCase(key, profile) {
  if (!Object.hasOwn(cases, key)) return profile;
  const example = catalogCase(key);
  if (!profile.articles.some(article => article.slug === example.slug)) {
    throw new Error('Missing article for catalog case: ' + key);
  }
  return {
    ...profile,
    articles: profile.articles.map(article => {
      if (article.slug !== example.slug) return article;
      const newLinks = [
        [example.productLabel, example.productPath],
        example.directory,
      ];
      const links = [...new Map([...newLinks, ...(article.links ?? [])].map(link => [link[1], link])).values()];
      return {
        ...article,
        sections: [...article.sections, [example.heading, example.note]],
        links,
      };
    }),
  };
}
