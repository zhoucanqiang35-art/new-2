import {makePrices} from '../../server/live.js'
import pages from '../../server/pages.json' with {type:'json'}
import catalog from '../../public/data/catalog.json' with {type:'json'}
const handle=makePrices(Object.fromEntries(catalog.map(x=>[x.weidianId,[x.id,x.sourcePath,pages[x.weidianId]]])))
export const onRequestGet=({request})=>handle(request)
