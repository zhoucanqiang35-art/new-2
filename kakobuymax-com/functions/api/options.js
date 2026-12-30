import allowed from '../../src/missing.json'
import {readOptions} from '../../server/options.mjs'
export const onRequestGet=({request})=>readOptions(request,allowed)
