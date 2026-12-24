// Random dots on random dots. The animal has the same texture as its background, so it can be seen
// only while it moves; when it stops it is gone. It walks by itself and follows the pointer.

import { dark, loop, motion, onScreen, smooth } from './runtime.js';

const TILE = 512;                                                           // CSS px, both dot fields repeat after this

export function mount(figure) {
  const canvas = figure.querySelector('canvas'), ctx = canvas.getContext('2d');
  const [vw, vh] = figure.dataset.size.split(' ').map(Number), shape = new Path2D(figure.dataset.shape);
  let ink = '#000', fields = [], t = 0, ratio = 1, push = 0, visible = false;

  function field() {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = TILE * ratio; g.scale(ratio, ratio); g.fillStyle = ink;
    for (let i = 0; i < 9500; i++) {
      const x = Math.random() * TILE, y = Math.random() * TILE, r = .55 + Math.random() * .4;
      for (const dx of [0, TILE]) for (const dy of [0, TILE]) { g.beginPath(); g.arc(x - (dx && x > TILE / 2 ? TILE : 0), y - (dy && y > TILE / 2 ? TILE : 0), r, 0, 7); g.fill(); }
    }
    return ctx.createPattern(c, 'repeat');
  }
  function resize() {
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio); canvas.height = Math.round(canvas.clientHeight * ratio);
    fields = [field(), field()]; draw();
  }
  /** Walks for two seconds, stands still for two. */
  const place = () => { const n = Math.floor(t / 4), k = smooth(Math.min(1, (t - n * 4) / 2)); return Math.sin((n + k) * 1.1) * .15; };
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, x = (place() + push) * w, s = (h * .92) / vh;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, w, h);
    const paint = (pattern, dx) => { pattern.setTransform(new DOMMatrix([1 / ratio, 0, 0, 1 / ratio, dx, 0])); ctx.fillStyle = pattern; ctx.fillRect(0, 0, w, h); };
    paint(fields[0], 0);
    ctx.save(); ctx.translate(w / 2 + x - (vw * s) / 2, h * .08); ctx.scale(s, s); ctx.clip(shape); ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h); paint(fields[1], x); ctx.restore();
  }

  dark.watch((on) => { ink = on ? '#f0f0f0' : '#0c0c0c'; resize(); });
  new ResizeObserver(resize).observe(canvas);
  let last = null;
  canvas.addEventListener('pointermove', (e) => {
    if (last !== null) push = Math.min(.18, Math.max(-.18, push + (e.clientX - last) / canvas.clientWidth));
    last = e.clientX; if (!run.on) draw();
  });
  canvas.addEventListener('pointerleave', () => { last = null; });
  const run = loop((dt) => { t += dt; draw(); });
  const walk = () => (visible && motion.get() ? run.start() : run.stop());
  onScreen(figure, (on) => { visible = on; walk(); }, .1);
  motion.watch(walk);
}
