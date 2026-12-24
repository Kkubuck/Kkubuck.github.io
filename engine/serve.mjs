// Development server: builds on start and on every change, then reloads the open pages.
// Each rebuild runs in a fresh process, so edited content and templates are always picked up.

import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { BASE_PATH, OUT, ROOT } from './config.mjs';

const PORT = Number(process.env.PORT || 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2',
};
const RELOAD = '<script>new EventSource("/__reload").onmessage=()=>location.reload()</script>';
const clients = new Set();

const build = () => new Promise((resolve) => {
  spawn(process.execPath, [path.join(ROOT, 'engine/build.mjs')], { stdio: 'inherit', cwd: ROOT }).on('exit', (code) => resolve(code === 0));
});

let timer, busy = false, again = false;
async function rebuild() {
  if (busy) { again = true; return; }
  busy = true;
  if (await build()) for (const res of clients) res.write('data: reload\n\n');
  busy = false;
  if (again) { again = false; rebuild(); }
}

await build();
for (const dir of ['content', 'site', 'engine']) {
  watch(path.join(ROOT, dir), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(rebuild, 120); });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/__reload') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    res.write(':\n\n'); clients.add(res); req.on('close', () => clients.delete(res));
    return;
  }
  let file = path.join(OUT, decodeURIComponent(url.pathname).replace(BASE_PATH, ''));
  let status = 200;
  if (!file.startsWith(OUT)) { res.writeHead(403).end(); return; }
  let data;
  try {
    if ((await fs.stat(file)).isDirectory()) file = path.join(file, 'index.html');
    data = await fs.readFile(file);
  } catch {
    status = 404; file = path.join(OUT, '404.html');
    data = await fs.readFile(file).catch(() => 'The last build failed; see the terminal.');
  }
  const type = TYPES[path.extname(file)] || 'application/octet-stream';
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.write(data);
  res.end(type.startsWith('text/html') ? RELOAD : '');
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}${BASE_PATH}/`));
