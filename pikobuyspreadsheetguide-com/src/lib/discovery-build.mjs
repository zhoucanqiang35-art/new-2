import {catalogItems} from './catalog-build.mjs';
import {categories} from './site.mjs';
import {brands,budgets,collections,inBrand,inBudget,inCollection} from './discovery.mjs';

function countGroups(groups,matches,key) {
  return groups.map(([slug,label])=>({
    label,
    count:catalogItems.filter(item=>matches(item,slug)).length,
    params:{[key]:slug},
  })).filter(group=>group.count>0);
}

export const categoryGroups = countGroups(categories,(item,slug)=>item.category===slug,'category');
export const collectionGroups = countGroups(collections,inCollection,'collection');
export const brandGroups = countGroups(brands,inBrand,'brand').sort((a,b)=>b.count-a.count);
export const budgetGroups = budgets.map(limit=>({
  label:'Under USD '+limit,
  count:catalogItems.filter(item=>inBudget(item,limit)).length,
  params:{budget:String(limit)},
}));
