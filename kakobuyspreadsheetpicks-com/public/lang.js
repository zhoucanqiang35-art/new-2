/* English source is retained on each node. No visitor text is sent to translation services. */
(()=> {
  const select=document.getElementById('lang');
  if(!select)return;
  const locales={en:"English","zh-CN":"简体中文",es:"Español",fr:"Français",de:"Deutsch",it:"Italiano",pt:"Português",nl:"Nederlands",pl:"Polski",ru:"Русский",uk:"Українська",tr:"Türkçe",ar:"العربية",he:"עברית",ja:"日本語",ko:"한국어",vi:"Tiếng Việt",th:"ไทย",id:"Bahasa Indonesia",ms:"Bahasa Melayu",hi:"हिन्दी",sv:"Svenska"};
  const panel=document.getElementById('languages'),label=select.querySelector('span'),error=document.getElementById('lang-error')
  const buttons=Object.entries(locales).map(([code,name])=>{
    const b=document.createElement('button'); b.type='button';b.dataset.code=code;b.lang=code;
      error.hidden=true;b.dir='auto';b.textContent=name
    b.addEventListener('click',()=>{close(true);choose(code,true)})
    panel.append(b);return b
  })
  function close(focus=false){panel.hidden=true;select.setAttribute('aria-expanded','false');if(focus)select.focus({preventScroll:true})}
  select.addEventListener('click',()=>{
    if(!panel.hidden)return close()
    error.hidden=true;panel.hidden=false;select.setAttribute('aria-expanded','true')
    const b=buttons.find(b=>b.dataset.code===lang);b.focus({preventScroll:true})
    panel.scrollTop=Math.max(0,b.offsetTop-panel.clientHeight/2)
  })
  document.addEventListener('pointerdown',e=>{if(!select.parentElement.contains(e.target))close()})
  document.addEventListener('focusin',e=>{if(!select.parentElement.contains(e.target))close()})
  document.addEventListener('keydown',e=>{
    if(panel.hidden)return
    if(e.key==='Escape')return close(true)
    const i=buttons.indexOf(e.target),j=({ArrowDown:i+2,ArrowUp:i-2,ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:21})[e.key]
    if(j!==undefined){e.preventDefault();buttons[j]?.focus()}
  })
  const key='kakobuy-picks.language';
  const originals=new WeakMap(), cache=new Map();
  const attrs=['alt','placeholder','title','aria-label'];
  const skip='script,style,noscript,svg,code,textarea,[data-no-translate],[translate="no"],[contenteditable]';
  let lang='en',ticket=0,ui={},products={},pending=false;
  const normalize=s=>s.replace(/\s+/g,' ').trim();
  function translate(s,id) {
    if(lang==='en')return s;
    if(id&&products[id])return products[id]+(s.endsWith(' | KakoBuy Picks')?' | KakoBuy Picks':'');
    const text=normalize(s);
    let t=Object.hasOwn(ui,text)?ui[text]:undefined;
    if(!t&&text.endsWith(' | KakoBuy Picks'))t=translate(text.slice(0,-' | KakoBuy Picks'.length))+' | KakoBuy Picks';
    if(!t){
      const pattern=text.replace(/[0-9][0-9,.]*/g,'{n}');
      let i=0;const numbers=text.match(/[0-9][0-9,.]*/g);
      if(numbers&&Object.hasOwn(ui,pattern))t=ui[pattern].replace(/\{n\}/g,()=>numbers[i++]);
    }
    return t ? s.replace(/\S[\s\S]*\S|\S/,()=>t) : s;
  }
  function render(node,attr=''){
    const now=attr?node.getAttribute(attr):node.data;
    if(!now||!now.trim())return;
    const records=originals.get(node)||new Map(), previous=records.get(attr);
    const src=previous?.result===now ? previous.src : now;
    const el=attr?node:node.parentElement;
    const id=(attr==='alt'||(!attr&&el?.matches('h3,h1,title,.exampleTitle')))?el.closest('[data-pid]')?.dataset.pid:null;
    const translated=translate(src,id);
    const result=/^(Explore 8,087 finds|Price|Estimated item price\.)/.test(src.trim())?translated.replace(/USD|美元|米ドル|dólares americanos|долларах США|доларах США|الدولار الأمريكي|دولار الأمريكي|דולר ארה"ב/g,document.documentElement.dataset.priceCode||'USD'):translated;
    if(now!==result){
      if(attr)node.setAttribute(attr,result);
      else node.data=result;
    }
    records.set(attr,{src,result}); originals.set(node,records);
  }
  const observer=new MutationObserver(()=>{
    if(!pending&&lang!=='en'){pending=true;queueMicrotask(()=>{pending=false;paint()})}
  });
  function paint() {
    observer.disconnect();
    try{
      const cursor=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
      let n;
      while(n=cursor.nextNode())if(n.data.trim()&&!n.parentElement?.closest(skip))render(n);
      for(const el of document.querySelectorAll('[alt],[placeholder],[title],[aria-label]')){
        if(!el.closest(skip))for(const attr of attrs)if(el.hasAttribute(attr))render(el,attr);
      }
    }finally{
      if(lang!=='en')observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
    }
  }
  async function load(code){
    if(code==='en')return [{},{}];
    if(!cache.has(code)){
      const read=async path=>{
        const url='/locale/'+code+path+'.json'
        async function get(options){
          const r=await fetch(url,options)
          if(!r.ok)throw Error('Translation unavailable')
          return r.json()
        }
        try{return await get()}catch{return get({cache:'reload'})}
      };
      cache.set(code,Promise.all([read(''),read('.products')]).catch(e=>{cache.delete(code);throw e}));
    }
    return cache.get(code);
  }
  // Carry an explicit selection to other pages even when browser storage is blocked.
  let carry=false
  function remember(code){
    try{localStorage.setItem(key,code);carry=localStorage.getItem(key)!==code}catch{carry=true}
    const url=new URL(location.href)
    if(carry||url.searchParams.has('lang')){
      url.searchParams.set('lang',code)
      try{history.replaceState(history.state,'',url)}catch{}
    }
  }
  function carryLink(e){
    if(!carry)return
    const a=e.target.closest('a[href]')
    if(!a||a.origin!==location.origin||!a.pathname.endsWith('/')||a.getAttribute('href').startsWith('#'))return
    const u=new URL(a.href);u.searchParams.set('lang',lang);a.href=u.href
  }
  for(const type of ['click','auxclick'])document.addEventListener(type,carryLink,true)
  document.addEventListener('formdata',e=>{
    if(carry&&e.target.matches('#liveForm,.search'))e.formData.set('lang',lang)
  })
  async function choose(code,save=false){
    if(!Object.hasOwn(locales,code))code='en';
    const current=++ticket;
    select.setAttribute('aria-busy','true');
    try{
      const data=await load(code);
      if(current!==ticket)return;
      [ui,products]=data;
      lang=code;
      label.textContent=code.split('-')[0].toUpperCase()
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(code===b.dataset.code)))
      error.hidden=true;
      document.documentElement.lang=code;
      document.documentElement.dir=['ar','he'].includes(code)?'rtl':'ltr';
      paint();
      if(save)remember(code)
      document.dispatchEvent(new CustomEvent('picks-language',{detail:code}));
    }catch(e){
      if(current===ticket){error.hidden=false;error.textContent=translate('Language unavailable. Please try again.')}
    }finally{if(current===ticket)select.removeAttribute('aria-busy')}
  }

  function saved(){try{return localStorage.getItem(key)}catch{return null}}
  window.picksTranslate=translate;window.refreshPriceText=paint;
  const requested=new URL(location.href).searchParams.get('lang')
  const explicit=Object.hasOwn(locales,requested)
  choose(explicit?requested:saved()||'en',explicit)
  window.addEventListener('pageshow',e=>{if(e.persisted&&!carry&&saved()&&saved()!==lang)choose(saved(),true)});
})();
