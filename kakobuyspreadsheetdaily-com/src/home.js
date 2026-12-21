import copy from './intro.json' with {type:'json'}
import {categories} from './routes.js'
import {lessons} from './help.js'
export function overview({L,tr,icon,esc,link,glyph,stats,lang='en'}){
 const phrase=i=>esc(L(...copy[i]))
 const heading=(name,cta='')=>'<div class="sectionTitle"><h2>'+name+'</h2>'+cta+'</div>'
 const hero=`<section class="intro12"><div class="introText"><h1><em>KakoBuy</em> ${esc(tr('Spreadsheet Daily'))}</h1>
 <div class="tag18">${tr('Daily KakoBuy Finds, QC Photos & Updated Product Links')}</div>
 <div class="stats18">${[['all',stats.count,'Products'],['qc',stats.photos,'QC photos'],['all',Object.keys(categories).length-1,'Categories']].map(([k,v,label])=>link(k,'<b>'+v.toLocaleString(lang)+'</b> '+tr(label))).join('')}</div>
 <small class="checked18">${tr('Catalog checked')} · <time datetime="${stats.checked}">${new Date(stats.checked).toLocaleString(lang,{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Shanghai'})} UTC+8</time></small>
 <h2>${phrase(0)}</h2>
 <p>${phrase(1)}</p><p>${phrase(2)}</p><p>${phrase(3)}</p>
 <div class="jump12">${link('all','All products',icon('arrow-right'),'red')}${link('image','Image search',icon('camera'))}</div></div>
 <a class="cover12" href="/category/jackets/" aria-label="${esc(tr('Jackets'))}"><img src="/cover.png" alt="${esc(tr('Jackets'))}" fetchpriority="high" width="1536" height="1024"><span>${tr('Jackets')}${icon('arrow-up-right')}</span></a></section>`
 const guide=[0,3,7].map((n,j)=>`<div class="guidePiece"><div><h3><i>0${j+1}</i><a href="${['/products/','/product/7857789312/','/how-to-buy/?step=8'][j]}">${phrase(14+j)}</a></h3><p>${phrase(17+j)}</p></div><button data-zoom aria-label="${esc(L('Enlarge','放大'))} · ${phrase(14+j)}"><img src="/guide/${lessons[n][0]}" alt="${phrase(14+j)}"></button></div>`).join('')
 const flow=['shopping-bag','truck','scan-line','plane'].map((ico,j)=>`<li><div class="milestone">${ico==='plane'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M22 3c-1-1-2-1-4 .5L14 7 4 5 2 7l8 4-5 6-3-.5-1 1 4 2 2 4 1-1-.5-4 6-5 4 8 2-2-2-10 3.5-4C22 5 23 4 22 3Z"/></svg>':icon(ico)}</div><h3>${phrase(5+j*2)}</h3><p>${phrase(6+j*2)}</p></li>`).join('')
 const cats=Object.entries(categories).map(([key,v],j)=>link(key?'cat='+key:'all',v,icon(glyph[j]),'cat12')).join('')
 return hero+`<section>${heading(L('How to buy','购买流程'),link('guide',L('All 11 steps','查看全部 11 步'),icon('arrow-right')))}<div class="how12">${guide}</div></section>
 <section class="flow12">${heading(phrase(4))}<ol>${flow}</ol></section>
 <section>${heading(phrase(13))}<div class="cats12">${cats}</div></section>`
}
