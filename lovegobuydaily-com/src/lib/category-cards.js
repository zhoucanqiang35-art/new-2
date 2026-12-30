import {catalog,inCategory,categoryNames,categorySlug} from './data.js';
export const categories=Object.entries(categoryNames).map(([key,label])=>({key,label,n:catalog.filter(p=>inCategory(p,key)).length,url:'/categories/'+categorySlug(key)+'/'})).filter(c=>c.n);
export const cards=[...categories,{key:'',label:'All products',url:'/spreadsheet/',n:catalog.length}];
