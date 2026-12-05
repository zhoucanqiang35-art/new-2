const toggle = document.querySelector<HTMLButtonElement>(".catalog-autoscroll");
const categories = document.querySelector<HTMLElement>("#catalog-categories");

if (toggle && categories) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !reducedMotion.matches;
  let direction = 1;
  let lastInteraction = -Infinity;
  let visible = false;

  function updateToggle() {
    toggle!.setAttribute("aria-pressed", String(playing));
  }

  updateToggle();
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    playing = !playing;
    updateToggle();
  });
  reducedMotion.addEventListener("change", () => {
    playing = !reducedMotion.matches;
    updateToggle();
  });

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(categories);
  function postponeScroll() { lastInteraction = performance.now(); }
  categories.addEventListener("pointerdown", postponeScroll, { passive: true });
  categories.addEventListener("wheel", postponeScroll, { passive: true });

  window.setInterval(() => {
    if (!playing || !visible || document.hidden || categories.matches(":hover, :focus-within")
      || performance.now() - lastInteraction < 4500) return;

    const remaining = categories.scrollWidth - categories.clientWidth;
    if (remaining <= 1) return;
    const offset = Math.abs(categories.scrollLeft);
    if (offset >= remaining - 1) direction = -1;
    else if (offset <= 1) direction = 1;
    const inlineDirection = getComputedStyle(categories).direction === "rtl" ? -1 : 1;
    categories.scrollBy({
      left: inlineDirection * direction * Math.min(categories.clientWidth * .55, 220),
      behavior: reducedMotion.matches ? "instant" : "smooth",
    });
  }, 3500);
}
