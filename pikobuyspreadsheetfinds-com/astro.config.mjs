import {buildPages} from './scripts/build-pages.mjs'
import {defineConfig} from 'astro/config'
export default defineConfig({site:'https://pikobuyspreadsheetfinds.com',output:'static',integrations:[{name:'pikobuy-pages',hooks:{'astro:build:done':buildPages}}],vite:{server:{allowedHosts:true}}})
