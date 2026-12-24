// Two images and a movable bar. The bar sweeps once when the figure comes into view.

import { loop, motion, onScreen, picks, smooth } from './runtime.js';

const SWEEP = 1.9;                                                          // seconds

export function mount(figure) {
  const stage = figure.querySelector('.stage'), splits = [stage.querySelector('.split'), ...(stage.querySelector('template')?.content.children ?? [])];
  let moved = false, visible = false, t = 0;
  const load = () => splits.forEach((s) => { if (!s.isConnected) { stage.append(s); s.getBoundingClientRect(); } });

  const place = (el, x) => {
    const v = Math.min(100, Math.max(0, x));
    el.style.setProperty('--x', `${v}%`); el.setAttribute('aria-valuenow', String(Math.round(v)));
    el.querySelector('.l').style.opacity = v < 16 ? 0 : 1; el.querySelector('.r').style.opacity = v > 80 ? 0 : 1;
  };
  for (const el of splits) {
    const drag = (e) => { const b = el.getBoundingClientRect(); moved = true; place(el, (100 * (e.clientX - b.left)) / b.width); };
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); drag(e); });
    el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || el.hasPointerCapture(e.pointerId)) drag(e); });
    el.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: -4, ArrowRight: 4, Home: -100, End: 100 }[e.key];
      if (step) { e.preventDefault(); moved = true; place(el, Number(el.getAttribute('aria-valuenow')) + step); }
    });
  }
  picks(figure, (n) => { load(); splits.forEach((s, i) => s.classList.toggle('on', i === n)); });

  const due = () => !moved && motion.get() && t < SWEEP;
  const rest = () => { if (!moved) splits.forEach((s) => place(s, motion.get() ? 96 - 46 * smooth(t / SWEEP) : 50)); };
  const sweep = loop((dt) => { t += dt; rest(); return due(); });
  onScreen(figure, (on) => { visible = on; if (on) { load(); if (due()) sweep.start(); } }, .5);
  motion.watch(() => { rest(); if (visible && due()) sweep.start(); });
}
