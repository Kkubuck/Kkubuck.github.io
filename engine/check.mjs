// Checks the finished site in out/: links, ids, images, modules, unused files, third-party requests and size.
// Runs in CI before every deployment (npm run verify).

import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { gzipSync } from 'node:zlib';
import { BASE_PATH, OUT, SITE_URL } from './config.mjs';

const LIMIT = { page: 40, script: 6, file: 280, total: 3000 };              // KB; page and script are gzip sizes
const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);

const names = (await fs.readdir(OUT, { recursive: true, withFileTypes: true }))
  .filter((e) => e.isFile()).map((e) => path.relative(OUT, path.join(e.parentPath, e.name)).split(path.sep).join('/'));
const files = new Map(await Promise.all(names.map(async (n) => [n, await fs.readFile(path.join(OUT, n))])));
const text = (n) => files.get(n).toString('utf8');
const kb = (bytes) => bytes / 1024;
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const pages = names.filter((n) => n.endsWith('.html'));
const ids = new Map(pages.map((n) => [n, [...text(n).matchAll(/\sid="([^"]*)"/g)].map((m) => m[1])]));
const used = new Set();

/** A path of this site: must exist, and so must its #fragment. */
function local(where, url) {
  const [route, fragment] = decode(url).split('#');
  if (BASE_PATH && route && !route.startsWith(`${BASE_PATH}/`)) fail(where, `${url} is outside ${BASE_PATH}`);
  let file = route ? route.slice(BASE_PATH.length + 1) : where;
  if (route && (file === '' || file.endsWith('/'))) file += 'index.html';
  if (!files.has(file)) return fail(where, `missing file ${url}`);
  used.add(file);
  if (fragment && !ids.get(file)?.includes(fragment)) fail(where, `missing target #${fragment}`);
}

for (const page of pages) {
  const source = text(page), tags = [...source.matchAll(/<([a-z][\w-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*\/?>/g)];
  const own = ids.get(page), twice = own.filter((id, i) => own.indexOf(id) !== i);
  if (twice.length) fail(page, `repeated id ${twice.join(', ')}`);
  for (const need of ['<html lang=', '<title>', '<meta charset=']) if (!source.includes(need)) fail(page, `no ${need}`);

  for (const [, tag, list] of tags) {
    const attrs = Object.fromEntries([...list.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2] ?? '']));
    if (tag === 'img') for (const a of ['alt', 'width', 'height', 'src']) if (!(a in attrs)) fail(page, `<img src="${attrs.src}"> without ${a}`);
    if (tag === 'button' && attrs.type !== 'button') fail(page, 'button without type="button"');
    if (tag === 'meta' && attrs.content?.startsWith(`${SITE_URL}/`)) local(page, attrs.content.slice(SITE_URL.length));
    for (const key of ['href', 'src']) {
      const url = attrs[key];
      if (url === undefined) continue;
      if (url.startsWith('/') || url.startsWith('#')) local(page, url);
      else if (url.startsWith(SITE_URL)) local(page, url.slice(SITE_URL.length));
      else if (tag !== 'a') fail(page, `<${tag}> loads ${url} from another site`);
      else if (!/^(https:\/\/|mailto:)/.test(url)) fail(page, `unexpected link ${url}`);
    }
  }
  for (const [, url] of decode(source).matchAll(/["(](\/[\w./~-]*a\/[\w.-]+)[")]/g)) local(page, url);
}

for (const { src } of JSON.parse(text('site.webmanifest')).icons) local('site.webmanifest', src);

const scripts = names.filter((n) => n.endsWith('.js'));
for (const name of scripts) {
  for (const [, dep] of text(name).matchAll(/(?:from\s*|import\s*\(?\s*)['"]\.\/([\w.-]+)['"]/g)) {
    const file = path.posix.join(path.posix.dirname(name), dep);
    if (files.has(file)) used.add(file); else fail(name, `missing module ${dep}`);
  }
  if (/https?:\/\/(?!www\.w3\.org)/.test(text(name))) fail(name, 'mentions another site');
  await promisify(execFile)(process.execPath, ['--check', path.join(OUT, name)]).catch((e) => fail(name, e.stderr.trim()));
  const size = kb(gzipSync(files.get(name)).length);
  if (size > LIMIT.script) fail(name, `${size.toFixed(1)} KB gzip, limit ${LIMIT.script}`);
}

for (const name of names) {
  if (name.startsWith('a/') && !used.has(name)) fail(name, 'is not used anywhere');
  if (kb(files.get(name).length) > LIMIT.file) fail(name, `${kb(files.get(name).length).toFixed(0)} KB, limit ${LIMIT.file}`);
}
const page = kb(gzipSync(files.get('index.html')).length), total = kb([...files.values()].reduce((n, b) => n + b.length, 0));
if (page > LIMIT.page) fail('index.html', `${page.toFixed(1)} KB gzip, limit ${LIMIT.page}`);
if (total > LIMIT.total) fail('out/', `${total.toFixed(0)} KB, limit ${LIMIT.total}`);

if (problems.length) { console.error(`${problems.length} problem(s)\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`Checked ${pages.length} pages, ${scripts.length} modules, ${names.length} files: ${page.toFixed(1)} KB page, ${(total / 1024).toFixed(2)} MB in all`);
