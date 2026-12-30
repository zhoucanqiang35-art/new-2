import {subscribeLocale} from './locale-state.js';

import {localName} from './brand-locale.js'
const examples=['Nike Air Max','Adidas Samba','Jordan 1','New Balance 2002R'];
for (const field of document.querySelectorAll('input[data-search-hints]')) {
  let index=0;
  let dictionary={};
  const display=()=>{
    field.placeholder=document.activeElement===field
      ? dictionary['Search products, Weidian ID or link'] || 'Search products, Weidian ID or link'
      : (dictionary.Search || 'Search')+' '+localName(examples[index],document.documentElement.lang)+'…';
  };
  subscribeLocale(locale=>{ dictionary=locale.dictionary; display(); });
  field.addEventListener('focus',display);
  field.addEventListener('blur',display);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(()=>{
    if (motion.matches || document.hidden || field.value || document.activeElement===field) return;
    index=(index+1)%examples.length;
    display();
  },3000);
}
