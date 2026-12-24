import { dark, motion } from './runtime.js';

/* Figures load just before they come into view. */
const figures = {
  find: () => import('./find.js'),
  layers: () => import('./layers.js'),
  phase: () => import('./split.js'),
  radar: () => import('./split.js'),
  parcels: () => import('./parcels.js'),
  figurine: () => import('./figurine.js'),
  table: () => import('./table.js'),
  ridges: () => import('./ridges.js'),
  dots: () => import('./dots.js'),
};
/** No WebGL2 or a failed download: the still picture takes the place of the canvas. */
function stand(figure, error) {
  console.warn(error);
  const canvas = figure.querySelector('canvas[data-still]');
  if (!canvas) return;
  canvas.replaceWith(Object.assign(new Image(), { src: canvas.dataset.still, alt: canvas.getAttribute('aria-label') }));
  figure.querySelector('.picks').remove();
}
const near = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    near.unobserve(target);
    const fresh = target.cloneNode(true);
    target.addEventListener('webglcontextlost', () => { target.replaceWith(fresh); near.observe(fresh); }, { capture: true, once: true });
    figures[target.dataset.plate]?.().then((m) => m.mount(target)).catch((e) => stand(target, e));
  }
}, { rootMargin: '400px 0px' });
document.querySelectorAll('[data-plate]').forEach((el) => near.observe(el));

/* Section index. */
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const sections = links.map((a) => document.getElementById(a.hash.slice(1)));
let queued = false;
function mark() {
  queued = false;
  const line = innerHeight * .38, end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  let current = -1;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < line) current = i; });
  if (end) current = links.length - 1;
  links.forEach((a, i) => (i === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
if (links.length) {
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener('resize', mark); mark();
}

/* White or black: the new theme opens as a circle from the button. */
document.querySelector('.theme')?.addEventListener('click', (e) => {
  const next = !dark.get();
  if (!motion.get() || !document.startViewTransition) { dark.set(next); return; }
  const box = e.currentTarget.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => dark.set(next)).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.4, 0, .1, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  });
});

/* Motion on or off. */
const play = document.querySelector('.motion');
play?.addEventListener('click', () => motion.set(!motion.get()));
if (play) motion.watch((on) => { play.title = on ? 'Pause motion' : 'Play motion'; play.setAttribute('aria-label', play.title); });

/* BibTeX to the clipboard. */
document.querySelectorAll('[data-copy]').forEach((button) => {
  const text = button.closest('.text').querySelector('[data-verbatim]').content.textContent, label = button.textContent;
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch { button.textContent = 'Copy failed'; }
    setTimeout(() => { button.textContent = label; }, 1600);
  });
});

/* Publications by type. */
const filter = document.querySelector('.filter');
filter?.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  for (const b of filter.children) b.setAttribute('aria-pressed', String(b === button));
  for (const li of document.querySelectorAll('.pubs li')) li.hidden = button.dataset.kind !== 'All' && li.dataset.kind !== button.dataset.kind;
});
