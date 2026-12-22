import {makeQuotes} from '../../server/quotes.js'
import catalog from '../../public/catalog.json' with {type:'json'}
const quotes=makeQuotes(Object.fromEntries(catalog.map(x=>[x.id,x.s])))
export const onRequestGet=({request})=>quotes(request)
