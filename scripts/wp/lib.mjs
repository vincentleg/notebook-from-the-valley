import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const RAW = path.join(ROOT, 'private/wp-raw');
export const SITE = 'https://notebookfromthevalley.com';
export const readJson = async (f) => JSON.parse(await fs.readFile(f, 'utf8'));
const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…', laquo: '«', raquo: '»' };
export const decode = (s) => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (named[e] ?? m));
/** Visible text of an HTML fragment, one normalised string. Used to compare original and migrated bodies. */
export const plain = (html) => decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ')).replace(/[\s\u00a0]+/g, ' ').replace(/ ([.,;:!?)])/g, '$1').trim();
export const words = (t) => (t.match(/\S+/g) ?? []).length;
export const DEMO = ['home-2', 'home-3', 'home-4', 'home-5', 'home-6', 'home-7', 'header-2', 'header-3', 'full-width', 'full-width-post'];
export const slugOf = (url) => new URL(url).pathname.replace(/^\/|\/$/g, '');
