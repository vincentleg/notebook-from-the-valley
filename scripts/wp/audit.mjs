// Archives the public WordPress content in private/ (never committed) and writes the public inventory.
//   npm run audit:wp               fetch, then inventory
//   npm run audit:wp -- --offline  inventory from the saved archive only
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { RAW, ROOT, SITE, DEMO, readJson, plain, words, decode, slugOf } from './lib.mjs';

const offline = process.argv.includes('--offline');
const api = path.join(RAW, 'api'), media = path.join(RAW, 'media'), pages = path.join(RAW, 'html');
await Promise.all([api, media, pages].map((d) => fs.mkdir(d, { recursive: true })));

const get = async (url) => { const r = await fetch(url, { headers: { 'user-agent': 'content-migration-audit' } }); if (!r.ok) throw new Error(`${r.status} ${url}`); return r; };
if (!offline) {
  for (const type of ['posts', 'pages', 'media', 'categories', 'tags']) {
    let all = [], page = 1, last = 1;
    do { const r = await get(`${SITE}/wp-json/wp/v2/${type}?per_page=100&page=${page}`); last = +(r.headers.get('x-wp-totalpages') ?? 1); all = all.concat(await r.json()); } while (page++ < last);
    await fs.writeFile(path.join(api, `${type}.json`), JSON.stringify(all)); console.log(`${type}: ${all.length}`);
  }
  for (const [u, f] of [['/feed/', 'feed.xml'], ['/robots.txt', 'robots.txt'], ['/wp-sitemap.xml', 'sitemap.xml']]) await fs.writeFile(path.join(RAW, f), await (await get(SITE + u)).text());
  for (const m of await readJson(path.join(api, 'media.json'))) await fs.writeFile(path.join(media, path.basename(m.source_url)), Buffer.from(await (await get(m.source_url)).arrayBuffer()));
  for (const x of [...await readJson(path.join(api, 'posts.json')), ...await readJson(path.join(api, 'pages.json'))]) await fs.writeFile(path.join(pages, `${slugOf(x.link)}.html`), await (await get(x.link)).text());
}

const [posts, wpPages, files, cats, tags] = await Promise.all(['posts', 'pages', 'media', 'categories', 'tags'].map((t) => readJson(path.join(api, `${t}.json`))));
const byId = new Map(files.map((m) => [m.id, m]));
const sha = async (f) => crypto.createHash('sha256').update(await fs.readFile(f)).digest('hex');
const links = (h) => [...h.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => decode(m[1])).filter((u) => !/wp-content\/uploads/.test(u));
const articles = posts.map((p) => {
  const h = p.content.rendered, l = links(h);
  return { id: p.id, title: decode(p.title.rendered), slug: p.slug, url: p.link, status: p.status, date: p.date, dateGmt: p.date_gmt, modified: p.modified, modifiedGmt: p.modified_gmt,
    author: 'Vincent Leguide', words: words(plain(h)), categories: p.categories, tags: p.tags, featuredMedia: byId.get(p.featured_media)?.source_url ?? null,
    embeddedImages: [...h.matchAll(/<img [^>]*src="([^"]+)"/g)].map((m) => m[1]), internalLinks: l.filter((u) => u.startsWith(SITE)), externalLinks: l.filter((u) => !u.startsWith(SITE)),
    headings: [...h.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: +m[1], text: plain(m[2]) })), sha256: crypto.createHash('sha256').update(h).digest('hex') };
});
const pageRows = wpPages.map((p) => ({ id: p.id, title: decode(p.title.rendered), slug: p.slug, url: p.link, date: p.date, modified: p.modified, words: words(plain(p.content.rendered)), demo: DEMO.includes(p.slug) }));
const mediaRows = await Promise.all(files.map(async (m) => {
  const f = path.basename(m.source_url), used = articles.filter((a) => a.featuredMedia === m.source_url).map((a) => a.slug), photo = f === 'I_O-scaled.png';
  return { id: m.id, file: f, url: m.source_url, mime: m.mime_type, width: m.media_details.width, height: m.media_details.height, bytes: m.media_details.filesize, altOnWordPress: m.alt_text, usedBy: used, sha256: await sha(path.join(media, f)),
    assessment: photo ? 'Photograph, apparently taken by Vincent Leguide at Google I/O 2026' : 'Appears AI-generated (visual inspection; no provenance metadata)', author: 'unknown (not recorded in WordPress)', credit: null, licence: null,
    status: 'withheld pending confirmation' };
}));
const out = path.join(ROOT, 'docs/inventory'); await fs.mkdir(out, { recursive: true });
const csv = (rows, cols) => [cols.join(','), ...rows.map((r) => cols.map((c) => { const v = Array.isArray(r[c]) ? r[c].join(' ') : r[c] ?? ''; return /[",\n]/.test(v) ? `"${String(v).replaceAll('"', '""')}"` : v; }).join(','))].join('\n') + '\n';
await fs.writeFile(path.join(out, 'content.json'), JSON.stringify({ source: SITE, totals: { articles: articles.length, words: articles.reduce((a, b) => a + b.words, 0), pages: pageRows.length, media: files.length, categories: cats.length, tags: tags.length, tagsInUse: tags.filter((t) => t.count).length }, articles, pages: pageRows }, null, 2) + '\n');
await fs.writeFile(path.join(out, 'articles.csv'), csv(articles, ['id', 'title', 'slug', 'url', 'status', 'date', 'dateGmt', 'modified', 'modifiedGmt', 'words', 'featuredMedia', 'externalLinks', 'sha256']));
await fs.writeFile(path.join(out, 'pages.csv'), csv(pageRows, ['id', 'title', 'slug', 'url', 'date', 'modified', 'words', 'demo']));
await fs.writeFile(path.join(out, 'media.csv'), csv(mediaRows, ['id', 'file', 'url', 'mime', 'width', 'height', 'bytes', 'altOnWordPress', 'usedBy', 'assessment', 'author', 'credit', 'licence', 'status', 'sha256']));
console.log(JSON.stringify({ articles: articles.length, words: articles.reduce((a, b) => a + b.words, 0), pages: pageRows.length, demo: pageRows.filter((p) => p.demo).length, media: files.length, emptyAlt: files.filter((m) => !m.alt_text).length, tagsInUse: tags.filter((t) => t.count).length, external: articles.flatMap((a) => a.externalLinks).length }));
