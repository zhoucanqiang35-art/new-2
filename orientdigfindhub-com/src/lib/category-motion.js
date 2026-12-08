const section = document.querySelector('[data-moving-categories]');
const rail = section.querySelector('.categories');
const toggle = section.querySelector('[data-motion-toggle]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const speed = 25;
const turnDelay = 950;
let visible = false;
let paused = false;
let hovered = false;
let dragging = false;
let timer;
let frame;
let previousTime;
let position;
let direction = 1;
let pauseUntil = 0;

const scrollLimit = () => rail.scrollWidth - rail.clientWidth;

function update() {
  const enabled = !reducedMotion.matches && scrollLimit() > 1;
  toggle.hidden = !enabled;
  const moving = enabled && visible && !document.hidden && !paused && !hovered
    && !dragging && !timer && !rail.matches(':focus-within');

  if (moving && frame === undefined) {
    position = rail.scrollLeft;
    previousTime = undefined;
    frame = requestAnimationFrame(advance);
  } else if (!moving && frame !== undefined) {
    cancelAnimationFrame(frame);
    frame = undefined;
  }
}

function advance(now) {
  const max = scrollLimit();
  const elapsed = Math.min(now - (previousTime ?? now), 48);
  previousTime = now;
  if (now >= pauseUntil && max > 1) {
    position = Math.max(0, Math.min(max, position + direction * speed * elapsed / 1000));
    rail.scrollLeft = position;
    if (position === max || position === 0) {
      direction = position === max ? -1 : 1;
      pauseUntil = now + turnDelay;
    }
  }
  frame = requestAnimationFrame(advance);
}

function resumeAfterInput() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    timer = undefined;
    update();
  }, 1800);
  update();
}

toggle.addEventListener('click', () => {
  paused = !paused;
  toggle.setAttribute('aria-pressed', String(paused));
  toggle.textContent = paused ? 'Resume' : 'Pause';
  update();
});
rail.addEventListener('pointerenter', ({ pointerType }) => {
  if (pointerType === 'mouse') {
    hovered = true;
    update();
  }
});
rail.addEventListener('pointerleave', () => {
  hovered = false;
  update();
});
rail.addEventListener('pointerdown', () => {
  dragging = true;
  update();
});
for (const event of ['pointerup', 'pointercancel']) {
  window.addEventListener(event, () => {
    if (!dragging) return;
    dragging = false;
    resumeAfterInput();
  });
}
rail.addEventListener('wheel', resumeAfterInput, { passive: true });
rail.addEventListener('focusin', update);
rail.addEventListener('focusout', () => queueMicrotask(update));
reducedMotion.addEventListener('change', update);
document.addEventListener('visibilitychange', update);
const resize = new ResizeObserver(update);
resize.observe(rail);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(rail);
