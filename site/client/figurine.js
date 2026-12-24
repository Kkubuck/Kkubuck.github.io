// Reconstructed figurines. The drawing starts with a few hundred dots and refines to all surfels.

import { orbit } from './orbit.js';
import { dark, ease, loop, motion, onScreen, picks } from './runtime.js';
import { Stipple, loadSurfels } from './stipple.js';

// Dot spacing on the unit ball, first view, and exposure of each figurine.
const LOOK = [
  { spacing: .0264, yaw: .42, pitch: .10, expo: 1.34, zoom: .488 },
  { spacing: .0332, yaw: .30, pitch: .08, expo: 1.42, zoom: .485 },
  { spacing: .0384, yaw: .55, pitch: .10, expo: 1.42, zoom: .485 },
];
const GROW = 2.2;                                                           // seconds until all dots are there

export function mount(figure) {
  const canvas = figure.querySelector('canvas'), sources = JSON.parse(figure.dataset.src), models = [];
  const view = new Stipple(canvas);
  let look = LOOK[0], age = 0, visible = false;

  const spin = orbit(canvas, view, { onMove: () => run.start() });
  const run = loop((dt) => {
    if (!view.model) return false;
    age += dt;
    const on = motion.get(), moving = spin.coast(dt), k = ease(age / GROW);
    if (on && !spin.held) view.yaw += dt * .22;
    view.count = 500 + (view.model.n - 500) * k * k; view.zoom = canvas.clientHeight * look.zoom;
    view.draw();
    return visible && (on || moving || age < GROW);
  });

  async function show(i) {
    models[i] ??= loadSurfels(sources[i]).then((s) => view.upload(s));
    const model = await models[i];
    look = LOOK[i]; Object.assign(view, { model, spacing: look.spacing, expo: look.expo, yaw: look.yaw, pitch: look.pitch }); age = 0;
    run.start();
  }

  picks(figure, show);
  dark.watch((on) => { view.dark = on; view.ink = on ? [.94, .94, .94] : [.047, .047, .047]; run.start(); });
  motion.watch(() => run.start());
  onScreen(figure, (on) => { visible = on; if (on) run.start(); else run.stop(); }, .05);
  new ResizeObserver(() => run.start()).observe(canvas);
  return show(0);
}
