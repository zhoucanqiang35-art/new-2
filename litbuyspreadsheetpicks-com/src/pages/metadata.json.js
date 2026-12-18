import {featured,picks,budget,winter} from '../model.js'
import aliases from '../aliases.json'
export const GET=()=>Response.json({featured,picks,budget,winter,aliases})
