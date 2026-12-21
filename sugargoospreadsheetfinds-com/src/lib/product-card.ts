import {priceLabel,detailsUrl,categoryLabel,type Product} from './catalog';
export function productCard(p:Product,image=p.image){
 const a=document.createElement('a'),img=new Image(),price=document.createElement('b'),title=document.createElement('span'),id=document.createElement('code'),category=document.createElement('i')
 a.href=detailsUrl(p.weidianId);img.alt=p.name;img.loading='lazy';img.src=["5841"].includes(p.id)?p.image:image
 img.onerror=()=>{img.onerror=()=>{img.onerror=null;img.src='/unverified.svg'};img.src=p.image}
 title.textContent=p.name;id.textContent=p.weidianId;category.textContent=categoryLabel(p.category)
 price.dataset.price=String(p.price);title.dataset.item=p.weidianId;title.dataset.name=p.name;price.textContent=priceLabel(p.price);a.append(img,title,category,id,price);return a
}
