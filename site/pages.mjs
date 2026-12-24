import { html, json, raw, tidy } from '../engine/html.mjs';
import { awards, certificates, education, experience, service, skills, teaching } from '../content/career.js';
import { competitions } from '../content/competitions.js';
import { credits } from '../content/credits.js';
import { papers } from '../content/papers.js';
import { profile } from '../content/profile.js';
import { projects } from '../content/projects.js';
import { publications } from '../content/publications.js';
import { hidden, plates } from './plates.mjs';

const link = ({ text, url }, cls = '') => html`<a href="${url}" ${cls ? html`class="${cls}"` : ''}>${text}</a>`;
const number = (n) => n.toLocaleString('en-US');
const ordinal = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

/** 'Jisang Lee†' -> name and mark; the owner of the site is set in full black. */
const author = (text, me) => {
  const [, name, mark] = text.match(/^(.*?)([†*]*)$/);
  return html`<span class="${me ? 'me' : ''}">${name}${mark ? html`<sup>${mark}</sup>` : ''}</span>`;
};
const authorList = (list, me) => list.map((a, i) => html`${i ? ', ' : ''}${author(a, i === me)}`);

const section = (id, title, note, body) => html`
  <section id="${id}" aria-labelledby="${id}-title">
    <header class="head"><h2 id="${id}-title">${title}</h2>${note ? html`<p>${note}</p>` : ''}</header>
    ${body}
  </section>`;

const paper = (tools) => (p) => html`
  <article class="paper" id="${p.id}">
    ${plates[p.plate](tools, p)}
    <div class="text">
      <h3>${p.title}</h3>
      <p class="by">${authorList(p.authors, p.authors.findIndex((a) => a.startsWith(profile.name)))}</p>
      <p class="venue"><b>${p.venue}</b><span>${p.venueFull}</span></p>
      <p class="about">${p.text}</p>
      ${p.facts ? html`<dl class="facts">${p.facts.map(([k, v, ref]) => html`<div><dt>${k}</dt><dd>${v}</dd><dd>${ref}</dd></div>`)}</dl>` : ''}
      <p class="links">${p.links.map((l) => link(l))}${p.bibtex ? html`<button type="button" data-copy>BibTeX</button>` : ''}</p>
      ${p.bibtex ? html`<template data-verbatim>${p.bibtex}</template>` : ''}
    </div>
  </article>`;

const project = (tools) => (p) => html`
  <article class="project" id="${p.id}">
    ${plates[p.plate](tools, p)}
    <div class="text">
      <h3>${p.title}</h3>
      <p class="venue"><b>${p.result}</b><span>${p.meta}</span></p>
      <p class="about">${p.text}</p>
      <p class="links">${p.links.map((l) => link(l))}</p>
    </div>
  </article>`;

const publication = (p) => html`
  <li data-kind="${p.kind}">
    <span class="year">${p.year}</span>
    <div><h3>${p.url ? html`<a href="${p.url}">${p.title}</a>` : p.title}</h3><p class="by">${authorList(p.authors, p.me)}</p></div>
    <p class="where">${p.venue}${p.award ? html`<b>${p.award}</b>` : ''}</p>
  </li>`;

/** Rank among teams on a shared log scale: the line is the field, the dot is the result. */
const SCALE = Math.log10(10000);
const at = (n) => `${((100 * Math.log10(n)) / SCALE).toFixed(2)}%`;
const competition = (c) => html`
  <li>
    <span class="year">${c.year}</span>
    <span class="rank"><b>${ordinal(c.rank)}</b> / ${number(c.teams)}</span>
    <span class="field" aria-hidden="true"><i style="width:${at(c.teams)}"></i><u style="left:${at(c.rank)}"></u></span>
    <div><h3><a href="${c.url}">${c.name}</a></h3><p>${c.about}</p></div>
    <p class="where">${c.host}${c.award ? html`<b>${c.award}</b>` : ''}</p>
  </li>`;

/** Time axis of the experience section: from the first year to the end of this one, in months. */
const today = new Date(Date.now() + 9 * 3600e3);                             // Seoul
const START = Math.min(...experience.map((e) => parseInt(e.from, 10)));
const END = today.getUTCFullYear() + 1;
const now = `${today.getUTCFullYear()}.${today.getUTCMonth() + 1}`;
const month = (t) => { const [y, m] = t.split('.').map(Number); return (y - START) * 12 + m - 1; };
const span = (n) => `${((100 * n) / ((END - START) * 12)).toFixed(2)}%`;
const job = (e) => {
  const [a, b] = [month(e.from), month(e.to ?? now) + 1];
  return html`
  <li>
    <span class="year">${e.from} – ${e.to ?? 'present'}</span>
    <span class="time" aria-hidden="true"><i class="${e.to ? '' : 'open'}" style="left:${span(a)};width:${span(b - a)}"></i></span>
    <div><h3>${e.role}<span>${e.place}</span></h3><p>${e.text}</p></div>
  </li>`;
};

const rows = (list) => html`<ul class="rows">${list.map((r) => html`
  <li><span class="year">${r.period}</span><div><h3>${r.title}</h3>${r.text ? html`<p>${r.text}${r.links ? html`<span class="nums">${r.links.map(([t, url, title]) => html`<a href="${url}" title="${title}" aria-label="${title}">${t}</a>`)}</span>` : ''}</p>` : ''}</div></li>`)}</ul>`;

const NAV = [
  ['papers', 'Papers'], ['projects', 'Projects'], ['publications', 'Publications'], ['competitions', 'Competitions'],
  ['experience', 'Experience'], ['background', 'Education and awards'], ['teaching', 'Teaching and skills'],
];

function head({ asset, client, styles, site, base }, { title, description, path, robots }) {
  const url = `${site}${base}/${path}`;
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${robots ? html`<meta name="robots" content="${robots}">` : html`<link rel="canonical" href="${url}">`}
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0c0c0c" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="profile">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}${asset('icon/card.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The letters js beside a figurine drawn with dots">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${asset('icon/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${asset('icon/apple-touch-icon.png')}">
<link rel="manifest" href="${base}/site.webmanifest">
<link rel="preload" href="${asset('font/sans.woff2')}" as="font" type="font/woff2" crossorigin>
<script>(function(r){r.classList.add('js');try{['theme','motion'].forEach(function(n){var v=localStorage.getItem(n);if(v)r.dataset[n]=v})}catch(e){}})(document.documentElement)</script>
<style>${raw(styles)}</style>
<script type="module" src="${client('main.js')}"></script>
</head>`;
}

const switches = html`
  <div class="switches">
    <button type="button" class="theme" aria-label="Switch between white and black" title="Switch between white and black"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M8 1.5a6.5 6.5 0 0 1 0 13z"/></svg></button>
    <button type="button" class="motion" aria-label="Pause motion" title="Pause motion"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="pause" d="M5.6 3v10M10.4 3v10"/><path class="play" d="M4.6 2.6v10.8L13.4 8z"/></svg></button>
  </div>`;

function home(tools) {
  const { asset, site, base } = tools;
  const person = {
    '@context': 'https://schema.org', '@type': 'Person', name: profile.name, alternateName: profile.native, url: `${site}${base}/`,
    jobTitle: 'M.S. student', affiliation: { '@type': 'CollegeOrUniversity', name: 'Hanbat National University' },
    knowsAbout: ['Computer vision', 'Vision–language models', 'Open-vocabulary segmentation', 'Camouflaged object detection', 'Multispectral imaging'],
    sameAs: profile.links.filter((l) => l.url.startsWith('http')).map((l) => l.url),
  };
  return html`${head(tools, { title: `${profile.name} · ${profile.title}`, description: profile.description, path: '' })}
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="page">
  <header class="rail">
    <div class="id">
      <img class="photo" src="${asset('img/jisang-lee.webp')}" width="288" height="288" alt="${profile.name} in front of a poster at ACCV 2026">
      <div>
        <h1>${profile.name}<span lang="ko">${profile.native}</span></h1>
        <p>${profile.place.map((p, i) => html`${i ? html`<br>` : ''}${p.url ? link(p) : p.text}`)}</p>
      </div>
    </div>
    <ul class="out">${profile.links.map((l) => html`<li>${link(l)}</li>`)}</ul>
    <nav aria-label="Sections"><ol>${NAV.map(([id, t]) => html`<li><a href="#${id}">${t}</a></li>`)}</ol></nav>
    ${switches}
  </header>
  <main id="main">
    <div class="bio">${profile.bio.map((p) => html`<p>${p}</p>`)}</div>
    ${section('papers', 'Papers', html`<sup>†</sup> equal contribution<span></span><sup>*</sup> corresponding author`, papers.map(paper(tools)))}
    ${section('projects', 'Projects', '', html`<div class="grid">${projects.map(project(tools))}</div>`)}
    ${section('publications', 'More publications', html`<span class="filter" role="group" aria-label="Type">${[['All', publications.length], ['Journal', publications.filter((p) => p.kind === 'Journal').length], ['Conference', publications.filter((p) => p.kind === 'Conference').length]].map(([k, n], i) => html`<button type="button" data-kind="${k}" aria-pressed="${i === 0 ? 'true' : 'false'}">${k} <small>${n}</small></button>`)}</span>`, html`<ul class="list pubs">${publications.map(publication)}</ul>`)}
    ${section('competitions', 'Competitions', html`<a href="https://www.kaggle.com/kkubuck">Kaggle Competitions Expert</a><span></span><a href="https://github.com/Kkubuck/AI-Competitions">Code and summaries</a>`, html`
      <div class="axis log" aria-hidden="true"><span></span><span></span><span class="ticks">${[1, 10, 100, 1000, 10000].map((n) => html`<i style="left:${at(n)}">${n < 1000 ? n : `${n / 1000}k`}</i>`)}</span></div>
      <ul class="list comps">${competitions.map(competition)}</ul>`)}
    ${section('experience', 'Experience', '', html`
      <div class="axis years" aria-hidden="true"><span></span><span class="ticks">${Array.from({ length: END - START }, (_, i) => START + i).map((y) => html`<i style="left:${span((y - START) * 12)}">${y}</i>`)}</span></div>
      <ul class="list jobs" style="--n:${END - START}">${experience.map(job)}</ul>`)}
    <section id="background" class="pair" aria-label="Education and awards">
      <div><header class="head"><h2>Education</h2></header>${rows(education)}</div>
      <div><header class="head"><h2>Awards</h2></header>${rows(awards)}</div>
    </section>
    <section id="teaching" class="pair" aria-label="Teaching and skills">
      <div><header class="head"><h2>Teaching and service</h2></header>${rows([...teaching, ...service])}</div>
      <div><header class="head"><h2>Skills and certificates</h2></header>${rows([...skills, ...certificates])}</div>
    </section>
    <footer>
      <p>${credits.map((c, i) => html`${i ? ' ' : ''}<span>${c.text}${c.url ? html` <a href="${c.url}">${c.label}</a>` : ''}.</span>`)}</p>
      <p>© ${END - 1} ${profile.name}</p>
    </footer>
  </main>
</div>
<script type="application/ld+json">${json(person)}</script>
</body>
</html>`;
}

function missing(tools) {
  return html`${head(tools, { title: `Page not found · ${profile.name}`, description: profile.description, path: '404.html', robots: 'noindex' })}
<body class="missing">
<main id="main">
  ${hidden}
  <h1>Page not found</h1>
  <p>The blog that used to be here is now a single page.</p>
  <p class="links"><a href="${tools.base}/">Home</a></p>
</main>
</body>
</html>`;
}

/** Old addresses of the site that still have a counterpart. */
const MOVED = { about: '', cv: '', blog: '', research: '#papers', papers: '#papers', projects: '#projects', notes: '' };
const moved = ({ base, site }, to) => html`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${profile.name}</title><meta name="robots" content="noindex"><link rel="canonical" href="${site}${base}/"><meta http-equiv="refresh" content="0; url=${base}/${to}"></head><body><a href="${base}/${to}">${profile.name}</a></body></html>`;

export async function pages(tools) {
  const { site, base } = tools;
  const text = (v) => `${tidy(String(v))}\n`;
  return [
    { path: 'index.html', body: text(home(tools)) },
    { path: '404.html', body: text(missing(tools)) },
    ...Object.entries(MOVED).map(([from, to]) => ({ path: `${from}/index.html`, body: text(moved(tools, to)) })),
    { path: 'robots.txt', body: `User-agent: *\nAllow: /\n\nSitemap: ${site}${base}/sitemap.xml\n` },
    { path: 'sitemap.xml', body: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}${base}/</loc></url></urlset>\n` },
    { path: 'site.webmanifest', body: JSON.stringify({ name: profile.name, short_name: profile.name, lang: 'en', start_url: './', scope: './', display: 'browser', background_color: '#ffffff', theme_color: '#ffffff', icons: [192, 512].map((s) => ({ src: tools.asset(`icon/icon-${s}.png`), sizes: `${s}x${s}`, type: 'image/png' })) }) },
  ];
}
