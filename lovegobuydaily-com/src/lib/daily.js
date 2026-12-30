import {catalog,latestItems,under30} from './data.js'
import ids from '../data/selection.json'
import records from '../../public/data/prices.json'
const byId=new Map(catalog.map(p=>[p.id,p]))
export const pick=i=>byId.get(ids[i])
export const picks=['7854233839', '7849759365', '7869064925', '7869693867', '7869128363', '7869696051', '7854168601', '7868781997', '7872148512', '7872684132', '7868738327', '7872654808', '7846963535', '7871821866', '7871788122', '7872720016', '7871752518', '7873334542', '7857145130', '7866512819', '7871372290', '7872001360', '7859931712', '7869628447', '7854152859', '7854796979', '7871385890', '7869199783', '7855607461', '7868719051'].map(id=>byId.get(id))
export const homeQC=['7708809364','7673417232','7846630652','7707367708','7857247782','7856438422','7857206450', '7873330720', '7869682259', '7873411908', '7870291105', '7870265193', '7870397759', '7870370181', '7872733900', '7869622941', '7872635218', '7869664333', '7869713889', '7869615107', '7872635238', '7872702210', '7869064927', '7872646570'].map(id=>byId.get(id))
export const arrivals=latestItems.slice(0,60)
export const inspected=latestItems.filter(p=>p.qcCount)
export const drops=Object.entries(records).filter(([,a])=>a.length>1&&a.at(-1).cny<a.at(-2).cny).sort((a,b)=>a[1].at(-1).cny/a[1].at(-2).cny-b[1].at(-1).cny/b[1].at(-2).cny).map(([id])=>byId.get(id))
export const pages={'daily-finds':["Today's Picks",'A daily rotation of streetwear, footwear and accessories. Open a pick to check its size options and available photos.',picks],'new-arrivals':['New Arrivals','Recent additions with saved listing photos, ordered by the date in the Findspreadsheet catalog.',arrivals],'price-drops':['Price Drops','Only lower CNY prices on the same listing count. Shipping and currency fluctuations are excluded.',drops],'under-30':['LoveGoBuy Finds Under $30','Item price before shipping. Check your selected size and color on LoveGoBuy.',catalog.filter(p=>under30(p)&&p.image.startsWith('/')).slice(0,42)]}
