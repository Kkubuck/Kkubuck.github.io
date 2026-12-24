# AGENTS.md

Guide for coding agents and developers. This repository is the source of <https://kkubuck.github.io>, the one-page site of Jisang Lee (GitHub `Kkubuck`). The guide for the owner is [README.md](README.md), in Korean.

## Commands

Node 22 or newer. There are no dependencies and there is nothing to install.

| command | what it does |
|---|---|
| `npm run dev` | builds, serves `out/` on <http://localhost:4173>, rebuilds on change and reloads the open pages |
| `npm run build` | writes `out/` (only files that changed) |
| `npm run check` | checks `out/`: links, fragments, ids, images, modules, unused files, third-party requests, sizes |
| `npm run verify` | `build`, then `check`; CI runs exactly this before a deployment |

`SITE_URL` and `BASE_PATH` override the address in `engine/config.mjs`.

## Map

```
content/*.js          all texts and numbers, plain data
site/pages.mjs        pages(tools) -> [{ path, body }]: home, 404, redirect stubs, robots, sitemap, manifest
site/plates.mjs       markup of the figures, one function per name; complete without JavaScript
site/client/main.js   loads a figure module just before it scrolls into view; section index, theme, motion, BibTeX, filter
site/client/<name>.js mount(figure): the interaction of one figure
site/client/runtime.js shared: theme and motion settings, visibility, animation loop, numbered buttons
site/css/1..4         base, page, plates, media queries; joined in this order and written into the page
site/data/*.json      contours (SVG paths) and the drawn scene
site/assets/          copied to out/a/ with a content hash, icons and the link preview card included
engine/html.mjs       html`...` escapes every value; raw() marks trusted markup; <template data-verbatim> keeps its line breaks
engine/build.mjs      assets -> client modules -> styles -> pages
engine/serve.mjs      development server
engine/webp.mjs       pixel size of a WebP file, read from its header
engine/check.mjs      the checks
```

The hash in the name matters outside the browser too: chat apps and tabs keep a picture as long as its address stays the same.

Templates get `tools = { asset, client, styles, site, base }`. `asset('img/x.webp')` returns the hashed address and `asset.size('img/x.webp')` the pixel size. Client modules and styles refer to assets as `asset:img/x.webp`. An unknown name stops the build.

## Figures

| name | file | what it is |
|---|---|---|
| `find` | `find.js` | predicted contour, class label, then colour inside the contour |
| `layers` | `layers.js` | stages of a model as standing sheets, CSS 3D |
| `phase`, `radar` | `split.js` | two images and a bar; a real slider for the keyboard |
| `parcels` | `parcels.js` | parcels drawn over the photo |
| `figurine` | `figurine.js`, `stipple.js`, `orbit.js` | surfels drawn as dots whose area follows the tone, WebGL2 |
| `table` | `table.js`, `stipple.js`, `orbit.js` | drawn scene; lines from people to their cups |
| `ridges` | `ridges.js` | fingerprint grown from noise by an oriented filter, WebGL2 |
| `dots` | `dots.js` | page not found: visible only while it moves, follows the pointer |
| `picture` | none | one plain image |

To add one: a function in `plates.mjs`, a module with `mount(figure)` in `site/client/`, one line in `main.js`.

Scenes that are not shown at first wait in a `<template>` (`later()` in `plates.mjs`) and the module takes them out just before they are due, so nothing in them is downloaded early.

The WebGL2 figures also carry a still picture, `site/assets/img/still-<name>.webp`, shown without JavaScript or WebGL2. It is black on white, and CSS inverts it in the dark theme. Take a new one when the figure changes.

## Rules

- Black, white and gray only. The single exception is the inside of the contour in `find`. Images are turned gray in CSS.
- One font family, 11 to 15 px. No large type, no slogans, no cards, shadows or rounded boxes. Lines are 1 px.
- A figure must be readable before its module loads.
- `motion` in `runtime.js` is off when the system reduces motion, until the visitor presses the play button in the rail. When it is off, nothing moves or turns by itself; only short drawings that stay in place remain. In CSS, multiply the duration of a movement by `--move`.
- Loops run only on screen and stop when nothing changes.
- Everything interactive works with the keyboard and has a name. Text keeps a contrast of 4.5:1 in both themes.
- No external requests: fonts, scripts and images come from this repository.
- Numbers in `content/` come from the published papers and leaderboards. Do not change or add one without its source. Only published or accepted work is listed.
- Every picture that is not our own is named in `content/credits.js` with its licence.
- Plain English in short sentences. No quotation marks for emphasis, no exclamation marks.
- Do not push unless the owner asks. A push to `main` is the deployment.
