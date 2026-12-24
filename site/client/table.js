// The drawn table scene. Choosing a person turns the table so that the cup is in view, keeps person and cup
// in full ink and links the two. Person C first gets cup 2 and then cup 6: the last placement decides.

import { orbit } from './orbit.js';
import { dark, ease, loop, motion, onScreen, picks, smooth } from './runtime.js';
import { Stipple, loadSurfels } from './stipple.js';

const OWNS = { A: [1], B: [3], C: [2, 6], D: [4], E: [5] };
const YAW = { A: -.25, B: 2.90, C: -.62, D: 2.72, E: 2.66 };                // nothing stands in front of the cup
const NAMES = Object.keys(OWNS), GROW = 2.2;                                // seconds until all dots are there

export function mount(figure) {
  const canvas = figure.querySelector('canvas'), scene = JSON.parse(figure.dataset.scene), svg = figure.querySelector('.link');
  const [path, from, to] = [svg.querySelector('path'), ...svg.querySelectorAll('circle')];
  const label = {};
  for (const n of NAMES) {
    label[n] = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'text'));
    label[n].textContent = n;
  }
  const view = new Stipple(canvas), PITCH = .66;
  Object.assign(view, { spacing: scene.spacing, expo: 1.06, gain: 1.1, light: [-.36, .8, .48], shift: [0, -.035, 0], yaw: YAW.C, pitch: PITCH });
  let who = 'C', age = 0, since = 0, visible = false, drift = 0, turn = null;

  const spin = orbit(canvas, view, { min: .12, max: 1.45, onMove: () => run.start() });
  const goal = new Float32Array(32).fill(1);
  function choose(name) {
    who = name; since = 0;
    const cups = OWNS[name];
    for (let g = 0; g < 32; g++) goal[g] = g === 0 ? (view.dark ? .42 : 1) : .34;
    goal[scene.people[name].g] = 1.35; goal[scene.cups[cups.at(-1)].g] = 1.9;
    if (cups.length > 1) goal[scene.cups[cups[0]].g] = .8;
    const by = (YAW[name] - view.yaw) % (2 * Math.PI), short = by - 2 * Math.PI * Math.round(by / (2 * Math.PI));
    spin.stop(); turn = { yaw: view.yaw, by: short, pitch: view.pitch, t: 0, time: .6 + .32 * Math.abs(short) };
    run.start();
  }

  function overlay(k) {
    const cups = OWNS[who].map((c) => scene.cups[c].at), t = cups.length > 1 ? smooth((since - 1.7) / .9) : 1;
    const end = cups[0].map((v, i) => v + ((cups[1] ?? cups[0])[i] - v) * t), start = scene.people[who].chest;
    end[1] += .02 + (cups.length > 1 ? .16 * Math.sin(Math.PI * t) : 0);
    const a = view.project([start[0], start[1] + .06, start[2] * .80]), b = view.project(end);
    const mid = view.project([(start[0] + end[0]) / 2, Math.max(start[1], end[1]) + .22, (start[2] * .8 + end[2]) / 2]), q = smooth(since / .7) * k;
    path.setAttribute('d', `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
    const n = path.getTotalLength(); path.style.strokeDasharray = `${n}`; path.style.strokeDashoffset = `${n * (1 - q)}`;
    from.setAttribute('cx', a[0]); from.setAttribute('cy', a[1]); to.setAttribute('cx', b[0]); to.setAttribute('cy', b[1]);
    from.style.opacity = k; to.style.opacity = q > .98 ? 1 : 0;
    for (const p of NAMES) {
      const h = view.project([scene.people[p].head[0], scene.people[p].head[1] + .055, scene.people[p].head[2]]);
      label[p].setAttribute('x', h[0]); label[p].setAttribute('y', h[1]); label[p].style.opacity = k; label[p].classList.toggle('on', p === who);
    }
  }

  const run = loop((dt) => {
    if (!view.model) return false;
    age += dt; since += dt; drift += dt;
    const on = motion.get(), moving = spin.coast(dt), k = ease(age / GROW);
    if (moving) turn = null;
    if (turn) {
      turn.t += dt; const q = on ? smooth(turn.t / turn.time) : 1;
      view.yaw = turn.yaw + turn.by * q; view.pitch = turn.pitch + (PITCH - turn.pitch) * q; if (q === 1) turn = null;
    } else if (on && !moving) view.yaw += Math.cos(drift * .35) * dt * .05;
    let fading = 0;
    for (let g = 0; g < 32; g++) { const d = goal[g] - view.focus[g]; view.focus[g] += d * (1 - Math.exp(-dt * 6)); fading = Math.max(fading, Math.abs(d)); }
    view.count = 900 + (view.model.n - 900) * k * k; view.zoom = canvas.clientHeight * .545;
    view.draw(); overlay(smooth((age - 1.2) / .8));
    return visible && (on || moving || fading > .01 || Math.min(age, since) < 2.7);      // 2.7 s: every line is drawn
  });

  picks(figure, (i) => choose(NAMES[i]));
  dark.watch((on) => { view.dark = on; view.ink = on ? [.94, .94, .94] : [.047, .047, .047]; goal[0] = on ? .42 : 1; run.start(); });
  motion.watch(() => run.start());
  onScreen(figure, (on) => { visible = on; if (on) run.start(); else run.stop(); }, .05);
  new ResizeObserver(() => run.start()).observe(canvas);
  choose('C');
  return loadSurfels(figure.dataset.src).then((s) => { view.model = view.upload(s); age = 0; choose(who); });
}
