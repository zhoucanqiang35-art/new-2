export const base='https://hipobuyspreadsheetqc.com'
export const live=process.env.CF_PAGES_BRANCH ? process.env.CF_PAGES_BRANCH==='main' : process.env.HIPO_PUBLIC_BUILD==='1'
export const ga=live?'G-1QDWZXFFRT':''
export const bing=live?'E34A6C20A8A058592D1DC4B20523F6CB':''
export const absolute=path=>new URL(path,base).href
