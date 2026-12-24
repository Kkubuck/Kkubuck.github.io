// The interactive figures. Each one is complete as static markup; site/client/<name>.js adds the interaction.

import fs from 'node:fs';
import { html, json } from '../engine/html.mjs';

const read = (name) => JSON.parse(fs.readFileSync(new URL(name, import.meta.url), 'utf8'));
const scenes = read('./data/scenes.json');
const parcels = read('./data/parcels.json');
const buildings = read('./data/buildings.json');
const table = read('./data/table.json');

function image({ asset }, name, alt = '', eager = false) {
  const file = `img/${name}.webp`, [w, h] = asset.size(file);
  return html`<img src="${asset(file)}" width="${w}" height="${h}" alt="${alt}" ${eager ? html`fetchpriority="high"` : html`loading="lazy" fetchpriority="low"`} decoding="async">`;
}

const pct = (v, of) => `${((100 * v) / of).toFixed(2)}%`;

const picks = (label, names, current = 0) => html`
  <span class="picks" role="group" aria-label="${label}">
    ${names.map((n, i) => html`<button type="button" aria-pressed="${i === current ? 'true' : 'false'}" ${n.title ? html`aria-label="${n.title}" title="${n.title}"` : ''}>${n.text}</button>`)}
  </span>`;

const plate = (name, stage, caption, controls = '', attrs = '') => html`
  <figure class="plate" data-plate="${name}" ${attrs}>
    <div class="stage ${name}">${stage}</div>
    <figcaption><span class="cap">${caption}</span>${controls}</figcaption>
  </figure>`;

/** Markup that a figure takes out when it is due; until then nothing in it is downloaded. */
const later = (markup) => html`<template>${markup}</template>`;

/** A drawing surface; the still picture stands in when there is no script or no WebGL2. */
const canvas = (tools, still, label) => {
  const src = tools.asset(`img/still-${still}.webp`);
  return html`<canvas tabindex="0" role="img" aria-label="${label}" data-still="${src}"></canvas><noscript><img src="${src}" width="960" height="640" alt="${label}"></noscript>`;
};

export const plates = {
  /** Any single image: { plate: 'picture', image, alt, caption } in the content file. */
  picture: (tools, p) => plate('picture', image(tools, p.image, p.alt), p.caption),

  /** ACCV 2026: the photo, the predicted contour, and colour only inside it. `tip` is where the label is attached. */
  find: (tools) => {
    const scene = (s, i) => html`
      <div class="scene ${i === 0 ? 'on' : ''}" ${i === 0 ? '' : html`aria-hidden="true"`}>
        ${image(tools, s.img, `A camouflaged ${s.name}, outlined by the predicted mask`, true)}
        <svg viewBox="0 0 ${s.size[0]} ${s.size[1]}" aria-hidden="true">
          <defs><clipPath id="cut-${i}"><path d="${s.d}" clip-rule="evenodd"/></clipPath></defs>
          <image class="lit" href="${tools.asset(`img/${s.img}.webp`)}" width="${s.size[0]}" height="${s.size[1]}" clip-path="url(#cut-${i})"/>
          <path class="edge" d="${s.d}" pathLength="1"/>
        </svg>
        <span class="tag" style="left:${pct(s.tip[0], s.size[0])};top:${pct(s.tip[1], s.size[1])}">${s.name}</span>
      </div>`;
    const [first, ...rest] = scenes.map(scene);
    return plate('find', html`${first}${later(rest)}`,
      'Contour and class predicted by IDS-SAM and CADER',
      picks('Scene', scenes.map((s, i) => ({ text: i + 1, title: `Scene ${i + 1}, ${s.name}` }))));
  },

  /** IEEE TMM: five stages of one scene as standing sheets; the chosen one turns to the front. */
  layers: (tools) => {
    const stages = [['input', 'Input'], ['weight', 'Relation weight'], ['memory', 'Memory'], ['residual', 'Boundary residual'], ['mask', 'Mask']];
    const names = ['leaves', 'grass', 'paving', 'butterfly'];
    return plate('layers',
      html`
        <div class="sheets" style="--s:0;--x:-56.4%">${stages.map(([k, t], i) => html`<div class="sheet" style="--i:${i}">${image(tools, `sarr-leaves-${k}`, t)}</div>`)}</div>
        <script type="application/json">${json(names.map((n) => stages.map(([k]) => tools.asset(`img/sarr-${n}-${k}.webp`))))}</script>`,
      html`<span class="stages" role="group" aria-label="Stage">${stages.map(([, t], i) => html`<button type="button" aria-pressed="${i === 0 ? 'true' : 'false'}">${t}</button>`)}</span>`,
      picks('Scene', names.map((n, i) => ({ text: i + 1, title: `Scene ${i + 1}, ${n}` }))));
  },

  /** Pattern Recognition: the image against its phase-only reconstruction. */
  phase: (tools) => plate('phase',
    html`${split(tools, ['phase-beetle-image', 'phase-beetle-phase'], ['Image', 'Phase only'], 'on')}${later(split(tools, ['phase-ray-image', 'phase-ray-phase'], ['Image', 'Phase only']))}`,
    'Phase alone keeps the boundary of the object',
    picks('Scene', [{ text: 1, title: 'Scene 1, beetle' }, { text: 2, title: 'Scene 2, stingray' }])),

  /** KJRS: field parcels on the UAV image. */
  parcels: (tools) => plate('parcels',
    html`${image(tools, 'parcels', 'Fields and roads seen from a UAV')}
      <svg viewBox="0 0 ${parcels.size[0]} ${parcels.size[1]}" aria-hidden="true">${parcels.d.map((d, i) => html`<path d="${d}" pathLength="1" style="--i:${i}"/>`)}</svg>`,
    'UAV image with its crop parcels'),

  /** Capstone: SAR against the generated optical image, with the building outlines. */
  radar: (tools) => plate('radar',
    split(tools, ['sar-sar', 'sar-gen'], ['SAR', 'Generated optical'], 'on', html`<svg viewBox="0 0 ${buildings.size[0]} ${buildings.size[1]}" aria-hidden="true">${buildings.d.map((d) => html`<path d="${d}"/>`)}</svg>`),
    'Buildings segmented on the generated image'),

  /** Instance 3D Capture: final meshes as stippled surfels. */
  figurine: (tools) => plate('figurine', canvas(tools, 'figurine', 'Reconstructed figurine, drag to rotate'),
    'Our reconstruction in 20,000 surfels, drag to rotate',
    picks('Figurine', [{ text: 1, title: 'Figurine 1' }, { text: 2, title: 'Figurine 2' }, { text: 3, title: 'Figurine 3' }]),
    html`data-src="${JSON.stringify(['fig3', 'fig4', 'fig1'].map((n) => tools.asset(`model/${n}.srf`)))}"`),

  /** Personal Item Detection: a drawn scene, each person linked to the cup they own. */
  table: (tools) => plate('table', html`${canvas(tools, 'table', 'Five people and six cups around a table, drag to rotate')}<svg class="link" aria-hidden="true"><path/><circle r="2.5"/><circle r="2.5"/></svg>`,
    'Drawn scene, select a person',
    picks('Person', ['A', 'B', 'C', 'D', 'E'].map((n) => ({ text: n, title: `Person ${n}` })), 2),
    html`data-src="${tools.asset('model/table.srf')}" data-scene="${JSON.stringify(table)}"`),

  /** Digital forensics: a synthetic fingerprint that grows from noise. */
  ridges: (tools) => plate('ridges', canvas(tools, 'ridges', 'Synthetic fingerprint, drag to smudge'),
    'Synthetic fingerprint grown from noise, drag to smudge',
    picks('Pattern', [{ text: 'Whorl' }, { text: 'Loop' }, { text: 'Arch' }])),
};

/** Page not found: an animal made of the same dots as its background. */
const animal = scenes.find((s) => s.name === 'goat');
export const hidden = html`<figure class="plate" data-plate="dots" data-shape="${animal.d}" data-size="${animal.size.join(' ')}"><div class="stage dots"><canvas aria-hidden="true"></canvas></div></figure>`;

function split(tools, [a, b], [la, lb], cls = '', over = '') {
  return html`
    <div class="split ${cls}" style="--x:50%" role="slider" tabindex="0" aria-label="${la} and ${lb}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
      ${image(tools, a, la)}
      <div class="over">${image(tools, b, lb)}${over}</div>
      <i class="bar"></i><span class="tag l">${la}</span><span class="tag r">${lb}</span>
    </div>`;
}
