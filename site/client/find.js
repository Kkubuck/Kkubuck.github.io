// Camouflaged objects: the photo first, then the predicted contour draws itself and colour returns inside it.
// The scenes play once in order; choosing one stops that.

import { motion, onScreen, picks } from './runtime.js';

const HOLD = 8000;                                                          // ms per scene

export function mount(figure) {
  const stage = figure.querySelector('.stage'), scenes = [stage.querySelector('.scene'), ...stage.querySelector('template').content.children];
  let current = 0, timer = 0, visible = false, playing = true;

  const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  function load(i) {
    const scene = scenes[i % scenes.length];
    if (!scene.isConnected) { stage.append(scene); scene.getBoundingClientRect(); }      // measured once, so that it can fade in
  }
  function draw(wait) {
    later(() => {
      scenes[current].classList.add('drawn'); load(current + 1);
      if (playing && motion.get()) later(next, HOLD);
    }, wait);
  }
  function next() {
    if (figure.matches(':hover')) return later(next, 1500);                 // do not take away what is being looked at
    show((current + 1) % scenes.length);
    if (current === 0) playing = false;
  }
  function show(i) {
    const old = scenes[current];
    if (i !== current) {
      old.classList.remove('on'); old.setAttribute('aria-hidden', 'true');
      setTimeout(() => { if (scenes[current] !== old) old.classList.remove('drawn'); }, 900);
    }
    current = i; press(i); load(i);
    scenes[i].classList.add('on'); scenes[i].removeAttribute('aria-hidden');
    if (visible) draw(700);
  }

  const press = picks(figure, (i) => { playing = false; show(i); });
  onScreen(figure, (on) => { visible = on; if (on) draw(900); else clearTimeout(timer); }, .4);
  motion.watch((on) => {
    if (on) playing = true;
    if (visible && scenes[current].classList.contains('drawn')) { if (on) later(next, 900); else clearTimeout(timer); }
  });
}
