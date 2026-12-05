import {markPrice} from "./currency-picker";
import {categoryLabel, detailsUrl, featuredImage, priceLabel, type Product} from "./catalog";

export function productCard(product: Product, imageUrl?: string) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.innerHTML = '<a><div class="product-image"><img alt="" width="320" height="320" loading="lazy"></div><div class="product-copy"><span class="product-tag"></span><h3></h3><span class="product-price"><span></span></span></div></a>';
  card.querySelector("a")!.href = detailsUrl(product.weidianId);
  const photo = card.querySelector("img")!;
  photo.src = imageUrl || featuredImage(product);
  if (imageUrl && imageUrl !== featuredImage(product)) {
    photo.addEventListener("error", () => { photo.src = featuredImage(product); }, {once: true});
  }
  const title = card.querySelector("h3")!;
  title.dataset.productName = product.weidianId;
  title.textContent = product.name;
  card.querySelector(".product-tag")!.textContent = categoryLabel(product.category);
  const price = card.querySelector<HTMLElement>(".product-price span")!;
  price.textContent = priceLabel(product.price);
  markPrice(price, product.price, product.weidianId);
  return card;
}

