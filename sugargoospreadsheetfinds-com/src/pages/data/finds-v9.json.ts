import products from '../../../public/data/catalog.json';
export function GET(){
 return new Response(JSON.stringify(products.map(({id,name,weidianId,category,image,price})=>({id,name,weidianId,category,image,price}))),{headers:{'content-type':'application/json'}})
}
