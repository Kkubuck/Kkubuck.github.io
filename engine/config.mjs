import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = path.join(ROOT, 'out');

const trim = (s) => s.replace(/\/+$/, '');

/** Origin of the live site and the folder it is served from ('' for a user page). */
export const SITE_URL = trim(process.env.SITE_URL || 'https://kkubuck.github.io');
export const BASE_PATH = trim(process.env.BASE_PATH || '');

if (!/^https?:\/\/[^/]+$/.test(SITE_URL)) throw new Error(`SITE_URL must be an origin without a path: ${SITE_URL}`);
if (BASE_PATH && !/^\/[\w.~/-]+$/.test(BASE_PATH)) throw new Error(`BASE_PATH must start with a slash: ${BASE_PATH}`);
