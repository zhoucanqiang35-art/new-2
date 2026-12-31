export const sections = [
 ['spreadsheet','all','LoveGoBuy Spreadsheet','Browse the full Weidian catalog, compare item prices and save products to a shortlist.'],
 ['brands','brands','LoveGoBuy Brands','Browse products by brand and narrow the list by price, color or category.'],
 ['qc-photos','qc','LoveGoBuy QC Photos','Check archived warehouse photos against the listing and its Weidian product ID.'],
 ['how-to-buy','guide','How to Buy on LoveGoBuy','Follow the steps from finding a Weidian listing and selecting a size to checking warehouse photos and tracking delivery.'],
 ['faq','faq','LoveGoBuy Spreadsheet FAQ','Find answers about item numbers, prices, QC photos, saved items and delivery.'],
 ['image-search','image','LoveGoBuy Image Search','Choose a product photo to find visually similar items in the catalog. The comparison runs on your device.'],
 ['shoes','cat/shoes','LoveGoBuy Shoes and Sneakers','Compare sneaker styles, running shoes and slides by price and check their product photos.'],
 ['t-shirts','cat/t-shirts','LoveGoBuy T-Shirts','Browse printed and plain tees and compare available colors, sizes and prices.'],
 ['hoodies','cat/hoodies-sweaters','LoveGoBuy Hoodies and Sweaters','Find pullovers, zip hoodies and sweaters and compare reference prices.'],
 ['jackets','cat/jackets','LoveGoBuy Jackets','Explore jackets, windbreakers and warm outerwear. Open a listing to check the available sizes.'],
 ['pants-shorts','cat/pants-shorts','LoveGoBuy Pants and Shorts','Browse trousers, jeans and shorts and check available size options on individual listings.'],
 ['accessories','cat/accessories','LoveGoBuy Bags and Accessories','Find bags and small accessories, view listing photos and compare prices.']
].map(([slug,route,title,description])=>({slug,route,title,description}))
export const hrefFor = route => {const s=sections.find(x=>x.route===route);return s?'/'+s.slug+'/':'#'+route}
