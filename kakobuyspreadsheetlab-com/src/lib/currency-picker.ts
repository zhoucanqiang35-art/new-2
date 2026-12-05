import exchange from "./currency-rates.json";
import { usdPrice } from "./catalog";
import { refreshReferencePrice } from "./main-reference-price.mjs";

const rates: Record<string, number> = exchange.rates;
const storageKey = "kakobuy-lab-currency";

function readCurrency() {
  try {
    const value = localStorage.getItem(storageKey) ?? "USD";
    return Object.hasOwn(rates, value) ? value : "USD";
  } catch { return "USD"; }
}

let currency = readCurrency();
let format = new Intl.NumberFormat(document.documentElement.lang, {style: "currency", currency});

function refreshPrice(node: HTMLElement) {
  const usd = usdPrice(Number(node.dataset.cny));
  if (usd === null) return;
  const value = format.format(usd * rates[currency]);
  if (node.textContent !== value) node.textContent = value;
}

// Refresh cards as they enter view so a page never queries the entire catalog at once.
const livePrices = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const node = entry.target as HTMLElement;
    livePrices.unobserve(node);
    if (node.dataset.priceItem) void refreshReferencePrice(node, node.dataset.priceItem, markPrice);
  }
});

export function markPrice(node: HTMLElement, raw: string | number, item?: string) {
  node.dataset.cny = String(raw);
  refreshPrice(node);
  if (item) {
    node.dataset.priceItem = item;
    livePrices.observe(node);
  }
}

document.querySelectorAll<HTMLElement>("[data-price-item]").forEach(node => livePrices.observe(node));

function refreshPrices() {
  document.querySelectorAll<HTMLElement>("[data-cny]").forEach(refreshPrice);
}

const trigger = document.querySelector<HTMLButtonElement>("#open-currency");
const panel = document.querySelector<HTMLElement>("#currency-dialog");
if (trigger && panel) {
  const current = document.querySelector<HTMLElement>("#current-currency")!;
  const title = document.querySelector<HTMLElement>("#currency-title")!;
  const close = document.querySelector<HTMLButtonElement>("#close-currency")!;
  const options = [...panel.querySelectorAll<HTMLButtonElement>("[data-currency]")];
  const panelText: Record<string, string> = {
    en: "Currency", "zh-CN": "币种", es: "Moneda", fr: "Devise", de: "Währung", it: "Valuta",
    pt: "Moeda", nl: "Valuta", pl: "Waluta", ru: "Валюта", uk: "Валюта", tr: "Para birimi",
    ar: "العملة", he: "מטבע", ja: "通貨", ko: "통화", vi: "Tiền tệ", th: "สกุลเงิน",
    id: "Mata uang", ms: "Mata wang", hi: "मुद्रा", sv: "Valuta", ro: "Monedă",
  };
  function update() {
    const locale = document.documentElement.lang;
    format = new Intl.NumberFormat(locale, {style: "currency", currency});
    current.textContent = currency;
    title.textContent = panelText[locale] ?? panelText.en;
    trigger!.setAttribute("aria-label", title.textContent + ": " + currency);
    for (const option of options) option.setAttribute("aria-pressed", String(option.dataset.currency === currency));
    refreshPrices();
  }
  function setOpen(open: boolean, returnFocus = false) {
    panel!.hidden = !open;
    trigger!.setAttribute("aria-expanded", String(open));
    if (open) options.find(option => option.dataset.currency === currency)?.focus({preventScroll: true});
    if (returnFocus) trigger!.focus();
  }
  trigger.addEventListener("click", () => setOpen(panel.hidden));
  close.addEventListener("click", () => setOpen(false, true));
  document.addEventListener("click", event => {
    if (!panel.hidden && event.target instanceof Node && !panel.contains(event.target) && !trigger.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false, true);
  });
  document.addEventListener("catalog-language-changed", update);
  for (const option of options) option.addEventListener("click", () => {
    currency = option.dataset.currency!;
    try { localStorage.setItem(storageKey, currency); } catch {}
    update();
    setOpen(false, true);
  });
  update();
}
