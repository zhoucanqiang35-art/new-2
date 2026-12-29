import pages from '../../src/price-pages.json' with {type:'json'}
import numbers from '../../src/numbers.json' with {type:'json'}
import paths from '../../src/links.json' with {type:'json'}
import {createService} from '../../server/price.mjs'
const quote=createService(Object.fromEntries(Object.entries(paths).map(([id,url])=>[id,[new URL(url).pathname,numbers[id],pages[id]]])))
export const onRequestGet=({request})=>quote(request)
