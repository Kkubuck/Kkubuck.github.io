// Shared by the figures: motion, theme, visibility, picks, and one animation loop per figure.

const root = document.documentElement;

/** A setting with two values. The system decides until the visitor does; a choice is kept as data-<name> on the root and in localStorage. */
function setting(name, query, yes, no) {
  const system = matchMedia(query), watchers = new Set();
  const get = () => (root.dataset[name] ? root.dataset[name] === yes : system.matches);
  const tell = () => watchers.forEach((fn) => fn(get()));
  system.addEventListener('change', tell);
  return {
    get,
    set(value) {
      const own = value !== system.matches, word = value ? yes : no;
      if (own) root.dataset[name] = word; else delete root.dataset[name];
      try { if (own) localStorage.setItem(name, word); else localStorage.removeItem(name); } catch { /* private mode */ }
      tell();
    },
    /** Calls fn now and after every change. */
    watch(fn) { watchers.add(fn); fn(get()); },
  };
}
export const dark = setting('theme', '(prefers-color-scheme: dark)', 'dark', 'light');
/** Off: nothing moves or turns by itself. Short drawings that stay in place are kept. */
export const motion = setting('motion', '(prefers-reduced-motion: no-preference)', 'on', 'off');

/** Calls fn(true) while at least `part` of the element is on screen, fn(false) otherwise. */
export function onScreen(el, fn, part = .25) {
  let state = false;
  new IntersectionObserver(([e]) => {
    const next = e.isIntersecting && e.intersectionRatio >= part;
    if (next !== state) { state = next; fn(next); }
  }, { threshold: [0, part] }).observe(el);
}

/** requestAnimationFrame loop that stops by itself when the step returns false. */
export function loop(step) {
  let id = 0, last = 0;
  const tick = (t) => {
    const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t;
    id = step(dt, t / 1000) === false ? 0 : requestAnimationFrame(tick);
    if (!id) last = 0;
  };
  return {
    start() { if (!id) id = requestAnimationFrame(tick); },
    stop() { cancelAnimationFrame(id); id = last = 0; },
    get on() { return id !== 0; },
  };
}

/** The numbered buttons under a figure. */
export function picks(figure, fn) {
  const buttons = [...figure.querySelectorAll('.picks button')];
  const press = (i) => buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  buttons.forEach((b, i) => b.addEventListener('click', () => { press(i); fn(i); }));
  return press;
}

export const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
export const smooth = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
