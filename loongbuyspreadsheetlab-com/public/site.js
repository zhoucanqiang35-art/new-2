(() => {
 const menus = Array.from(document.querySelectorAll('.picker'));
 for (const menu of menus) menu.addEventListener('toggle', () => {
  if (menu.open) for (const other of menus) if (other !== menu) other.open = false;
 });
 document.addEventListener('pointerdown', event => {
  for (const menu of menus) if (menu.open && !menu.contains(event.target)) menu.open = false;
 });
 document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const menu = menus.find(item => item.open);
  if (menu) { menu.open = false; menu.querySelector('summary').focus(); }
 });
 const currencyPicker = document.getElementById('currency-picker');
 const buttons = [...currencyPicker.querySelectorAll('[data-currency]')];
 const supported = new Set(buttons.map(button => button.dataset.currency));
 let currency = 'USD';
 try {
  const preference = localStorage.getItem('loongbuy-lab-currency');
  if (supported.has(preference)) currency = preference;
 } catch {}
 let exchange;
 function applyPrices(root = document) {
  const rate = exchange?.rates?.[currency];
  if (!rate) return;
  const format = new Intl.NumberFormat(document.documentElement.lang || 'en', {style:'currency', currency});
  const locale = document.documentElement.lang;
  for (const element of root.querySelectorAll('[data-cny]')) {
   const raw = element.dataset.cny;
   if (raw?.trim() && Number.isFinite(Number(raw))) {
    const amount = Number(raw);
    const displayed = currency === 'USD'
      ? Number((amount / exchange.findspreadsheetCnyPerUsd).toFixed(2))
      : amount * rate;
    const text = format.format(displayed);
    if (text !== element.textContent) element.textContent = text;
   }
   element.lang = locale;
  }
 }
 function update() {
  document.getElementById('current-currency').textContent = currency;
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.currency === currency));
  applyPrices();
 }
 for (const button of buttons) button.addEventListener('click', () => {
  currency = button.dataset.currency;
  try { localStorage.setItem('loongbuy-lab-currency',currency); } catch {}
  update();
  currencyPicker.open = false;
 });
 window.labApplyPrices = applyPrices;
 update();
 fetch('/fx.json').then(response => {
  if (!response.ok) throw new Error('Exchange rates are unavailable.');
  return response.json();
 }).then(rates => { exchange = rates; update(); }).catch(() => {});
 document.addEventListener('site-language-changed', event => {
  const names = new Intl.DisplayNames(event.detail.language, { type: 'currency' });
  for (const button of buttons) button.querySelector('small').textContent = names.of(button.dataset.currency);
  applyPrices();
 });
})();
