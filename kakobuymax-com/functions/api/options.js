import allowed from '../../src/missing.json' with {type:'json'}
import {readOptions} from '../../server/options.mjs'
export const onRequestGet=({request})=>readOptions(request,allowed)
