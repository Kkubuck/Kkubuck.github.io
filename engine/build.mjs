// Static build: content/*.js + site/ -> out/. Plain Node, no dependencies.
//
//   assets   site/assets/**      copied to out/a/ with a content hash in the name
//   client   site/client/*.js    ES modules; imports are rewritten to the hashed names
//   styles   site/css/*.css      joined, minified and written into the page
//   pages    site/pages.mjs      exports pages(tools) -> [{ path, body }]

import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { BASE_PATH, OUT, ROOT, SITE_URL } from './config.mjs';
import { webpSize } from './webp.mjs';

const hash = (data) => createHash('sha256').update(data).digest('base64url').replace(/[-_]/g, '').slice(0, 8);
const posix = (p) => p.split(path.sep).join('/');

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const lists = await Promise.all(entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])));
  return lists.flat().sort();
}

/** Writes the collected files, leaves unchanged ones alone and deletes what is no longer produced. */
async function sync(files) {
  const old = new Set(await walk(OUT).catch(() => []));
  for (const [name, data] of files) {
    const file = path.join(OUT, name);
    old.delete(file);
    const same = await fs.readFile(file).then((b) => b.equals(Buffer.from(data)), () => false);
    if (same) continue;
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, data);
  }
  await Promise.all([...old].map((file) => fs.rm(file, { force: true })));
}

/** Copies the assets and returns the lookup used by templates, styles and client code; .size gives [width, height]. */
async function buildAssets(files) {
  const dir = path.join(ROOT, 'site/assets');
  const map = new Map(), sizes = new Map();
  for (const file of await walk(dir)) {
    const name = posix(path.relative(dir, file));
    const data = await fs.readFile(file);
    if (name.startsWith('root/')) { files.set(name.slice(5), data); continue; }
    const ext = path.extname(name);
    const target = `a/${path.basename(name, ext)}.${hash(data)}${ext}`;
    map.set(name, `${BASE_PATH}/${target}`);
    if (ext === '.webp') sizes.set(name, webpSize(data));
    files.set(target, data);
  }
  const find = (from) => (name) => {
    if (!from.has(name)) throw new Error(`Unknown asset: ${name}`);
    return from.get(name);
  };
  return Object.assign(find(map), { size: find(sizes) });
}

/** Hashes the client modules from the leaves up, so a change renames every module that imports it. */
async function buildClient(files, asset) {
  const dir = path.join(ROOT, 'site/client');
  const source = new Map();
  for (const file of await walk(dir)) source.set(path.basename(file), await fs.readFile(file, 'utf8'));
  const done = new Map();
  const IMPORT = /(from\s*|import\s*\(?\s*)(['"])\.\/([\w-]+\.js)\2/g;
  const visit = async (name, trail = []) => {
    if (done.has(name)) return done.get(name);
    if (trail.includes(name)) throw new Error(`Circular import: ${[...trail, name].join(' -> ')}`);
    let code = source.get(name);
    if (code === undefined) throw new Error(`Unknown module ${name} (imported by ${trail.at(-1)})`);
    for (const [, , , dep] of [...code.matchAll(IMPORT)]) await visit(dep, [...trail, name]);
    code = code
      .replace(IMPORT, (_, head, q, dep) => `${head}${q}./${path.posix.basename(done.get(dep))}${q}`)
      .replace(/asset:([\w./-]+)/g, (_, ref) => asset(ref));
    const target = `a/${path.basename(name, '.js')}.${hash(code)}.js`;
    files.set(target, code);
    done.set(name, `${BASE_PATH}/${target}`);
    return done.get(name);
  };
  for (const name of source.keys()) await visit(name);
  return (name) => {
    if (!done.has(name)) throw new Error(`Unknown module: ${name}`);
    return done.get(name);
  };
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();
}

async function buildStyles(asset) {
  const dir = path.join(ROOT, 'site/css');
  const parts = await Promise.all((await walk(dir)).map((f) => fs.readFile(f, 'utf8')));
  return minifyCss(parts.join('\n').replace(/asset:([\w./-]+)/g, (_, ref) => asset(ref)));
}

export async function build() {
  const started = performance.now();
  const files = new Map([['.nojekyll', '']]);
  const asset = await buildAssets(files);
  const client = await buildClient(files, asset);
  const styles = await buildStyles(asset);
  const { pages } = await import(pathToFileURL(path.join(ROOT, 'site/pages.mjs')).href);
  for (const page of await pages({ asset, client, styles, site: SITE_URL, base: BASE_PATH })) files.set(page.path, page.body);
  await sync(files);
  return { files: files.size, ms: Math.round(performance.now() - started) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { files, ms } = await build();
  console.log(`Built ${files} files in ${ms} ms -> ${path.relative(process.cwd(), OUT) || 'out'}`);
}
