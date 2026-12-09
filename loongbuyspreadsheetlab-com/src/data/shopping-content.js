export const lookup = 'https://loongbuy.com/estimation/';
export const officialProcess = 'https://service.loongbuy.com/en/content/process';
export const officialHelp = 'https://service.loongbuy.com/en/content/help';

export const guides = [
  {
    id: 'find', title: 'Find an item by name or Weidian ID',
    summary: 'Search the spreadsheet by product name or paste a Weidian item ID.',
    steps: [
      'Enter a name, a numeric item ID, or a Weidian product link in the search box. The example uses item 7708957409.',
      'Check that the result matches the item you want, then open its detail page.'
    ],
    href: '/spreadsheet/', action: 'Search the spreadsheet',
    alt: 'Spreadsheet results after searching for Weidian item 7708957409',
    source: 'FindSpreadsheet Lab · Search result'
  },
  {
    id: 'image-search', title: 'Find similar products with an image',
    summary: 'Upload one clear product photo and compare the closest matches.',
    steps: [
      'Open Image Search and select a JPG, PNG or WebP up to 15 MB. Crop the picture to the main item for a clearer match.',
      'Wait for the results to appear. Open a result and compare its listing photos and item ID before choosing it.'
    ],
    href: '/image-search/', action: 'Open Image Search',
    alt: 'Live image search comparing indexed photos after uploading a cap photo',
    source: 'FindSpreadsheet Lab · Image search'
  },
  {
    id: 'options', title: 'Compare colors and seller photos',
    summary: 'Click a color or style thumbnail to preview it in the main gallery.',
    steps: [
      'On the product detail page, use the arrows or the thumbnails below the main photo to browse the seller gallery.',
      'Select a photo under Colors & styles to preview that option. Check the selected size, color and price again on the agent’s listing.'
    ],
    href: '/products/2766/', action: 'Open the example detail page',
    alt: 'Product page after selecting a color thumbnail in Colors and styles',
    source: 'FindSpreadsheet Lab · Color preview'
  },
  {
    id: 'agents', title: 'Open the item on LoongBuy or compare agents',
    summary: 'Send the same item to LoongBuy or open the other purchasing platforms.',
    steps: [
      'Select Buy on LoongBuy to open the matching listing, or expand Other purchasing platforms to compare links for the same item.',
      'On your selected platform, check the seller, options, item total and domestic delivery charge before placing an order.'
    ],
    href: '/products/2766/', action: 'Open buying options',
    alt: 'Product detail with the other purchasing platforms menu open',
    source: 'FindSpreadsheet Lab · Agent selector'
  },
  {
    id: 'qc', title: 'Check warehouse QC photos',
    summary: 'Search available QC by item ID and compare the photos with the listing.',
    steps: [
      'Open QC Photos, enter a Weidian ID or product link, and select Search QC. Try item 7869721801 to see a result.',
      'Check visible details such as color, stitching, labels and measurements. For a purchase you placed, use the photos of your own order in LoongBuy.'
    ],
    href: '/qc/', action: 'Open the QC finder',
    alt: 'QC results for Weidian item 7869721801 displaying warehouse photos',
    source: 'FindSpreadsheet Lab · QC lookup'
  },
  {
    id: 'shipping', title: 'Estimate shipping and track a parcel',
    summary: 'Use LoongBuy’s estimator, then track the parcel after it ships.',
    steps: [
      'In LoongBuy Estimation, choose the destination and enter weight in grams and dimensions in centimeters. Use the packed parcel’s actual measurements when available.',
      'Compare the eligible routes and confirm the charge when submitting the parcel. After dispatch, open the parcel record in LoongBuy’s Member Center to view tracking.'
    ],
    href: lookup, action: 'Open LoongBuy Estimation',
    alt: 'Actual LoongBuy Estimation form with Canada and example package measurements',
    source: 'LoongBuy official estimator · Example inputs'
  }
];
