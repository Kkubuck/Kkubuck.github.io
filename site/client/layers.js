// Five stages of one scene as standing sheets. The chosen sheet turns to the front.

import { motion, onScreen, picks } from './runtime.js';

const SHIFT = [-56.4, -16.5, -1.5, 13.5, 56.4];                               // % of a sheet, keeps both ends of the group on the column

export function mount(figure) {
  const stage = figure.querySelector('.stage'), group = figure.querySelector('.sheets');
  const sheets = [...figure.querySelectorAll('.sheet')], buttons = [...figure.querySelectorAll('.stages button')];
  const sources = JSON.parse(figure.querySelector('script').textContent);
  let chosen = false, visible = false, timer = 0, current = 0;

  function select(i) {
    current = i; group.style.setProperty('--s', i); group.style.setProperty('--x', `${SHIFT[i]}%`);
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  }
  const choose = (i) => { chosen = true; clearInterval(timer); select(i); };
  sheets.forEach((el, i) => el.addEventListener('click', () => choose(i)));
  buttons.forEach((el, i) => { el.addEventListener('click', () => choose(i)); el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && choose(i)); });
  picks(figure, (n) => sources[n].forEach((src, i) => { sheets[i].querySelector('img').src = src; }));

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !motion.get()) return;
    const b = stage.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
    group.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
  });
  stage.addEventListener('pointerleave', () => { group.style.transform = ''; });

  // One pass from the input to the mask, unless the visitor takes over.
  function play() {
    clearInterval(timer);
    if (visible && !chosen && motion.get()) timer = setInterval(() => (current < sheets.length - 1 ? select(current + 1) : clearInterval(timer)), 1500);
  }
  onScreen(figure, (on) => { visible = on; play(); }, .6);
  motion.watch((on) => { if (on) { chosen = false; if (current === sheets.length - 1) select(0); } play(); });
}
