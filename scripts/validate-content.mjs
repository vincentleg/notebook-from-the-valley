// Editorial checks the schema cannot express. Fails the build pipeline on any problem.
import fs from 'node:fs/promises';
import path from 'node:path';
import YAML from 'yaml';
import { subjects } from './plates/subjects.mjs';
const dir = 'src/content/articles', errors = [], warnings = [], arts = {};
const photos = JSON.parse(await fs.readFile('src/data/photos.json', 'utf8'));
for (const [id, p] of Object.entries(photos)) { for (const k of ['alt', 'caption', 'credit', 'licence', 'source']) if (!p[k]) errors.push(`photos.json: ${id} has no ${k}`); await fs.access(`src/assets/photos/${p.file}`).catch(() => errors.push(`photos.json: ${p.file} is missing`)); }
const RESERVED = new Set(['about', 'manifesto', 'contact', 'archive', 'topics', 'dossiers', 'search', 'feed', 'editorial-policy', 'getting-started-in-silicon-valley', 'og', '404', 'brand', 'pagefind', 'essays']);
for (const f of await fs.readdir(dir)) {
  if (!/\.mdx?$/.test(f)) continue;
  const s = await fs.readFile(path.join(dir, f), 'utf8'), m = s.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/); if (!m) { errors.push(`${f}: no front matter`); continue; }
  const d = YAML.parse(m[1]), body = m[2], e = (t) => errors.push(`${f}: ${t}`);
  if (arts[d.slug]) e('duplicate slug'); arts[d.slug] = { d, body };
  if (d.slug !== f.replace(/\.mdx?$/, '')) e('file name and slug differ');
  if (RESERVED.has(d.slug)) e('slug collides with a page');
  if (/TODO|lorem ipsum|Maecenas|bla bla/i.test(m[0])) e('placeholder text');
  if (/^# /m.test(body)) e('level 1 heading in the body: the title is already the H1');
  if (/!\[\]\(/.test(body)) e('image without alternative text');
  if (/utm_|fbclid|gclid/.test(body)) e('tracking parameter in a link');
  if (/notebookfromthevalley\.com\/wp-content/.test(body)) e('depends on the WordPress host');
  if (/[\w.+-]+@(gmail|outlook|hotmail|icloud)\.\w+/i.test(m[0])) e('personal e-mail address');
  if (d.status === 'draft') e('draft in the public folder: keep drafts in drafts/');
  if (d.pullQuote && !body.replace(/\*\*/g, '').includes(d.pullQuote)) e('pullQuote is not a verbatim sentence of the article');
  if (d.legacyUrl && new URL(d.legacyUrl).pathname !== `/${d.slug}/`) e('historical URL would change');
  if (d.eventDate && new Date(d.eventDate) > new Date(d.datePublished)) e('eventDate is after datePublished: it cannot have been reported');
  if (d.eventStart && !(d.eventDate && new Date(d.eventStart) < new Date(d.eventDate))) e('eventStart needs a later eventDate');
  if (d.period && !d.eventDate) e('period needs an eventDate, which places the article in the archive');
  // Outside the update boxes, the text may not mention a day of 2026 later than the story.
  const told = new Date(d.eventDate ?? d.datePublished), M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  for (const [t, m, n, y] of body.replace(/<Update>[\s\S]*?<\/Update>/g, '').matchAll(new RegExp(`(${M.join('|')}) (\\d{1,2})(?:, (\\d{4}))?\\b`, 'g'))) { const x = Date.UTC(+(y ?? 2026), M.indexOf(m), +n); if ((y ?? '2026') === '2026' && x > +told + 864e5 && !(d.later ?? []).includes(t)) e(`"${t}" is later than the story date`); }
  if (/[—–]/.test(body) && !d.legacyWordPressId) e('long dash in the text');
  if (new Date(d.datePublished) > new Date()) e('datePublished is in the future');
  if (d.photo && !photos[d.photo]) e(`photograph "${d.photo}" is not in src/data/photos.json`);
  for (const [, id] of body.matchAll(/<Photo id="([^"]+)"/g)) if (!photos[id]) e(`photograph "${id}" is not in src/data/photos.json`);
  if (!subjects[d.slug] && !d.cover && !d.photo) warnings.push(`${f}: no plate or photograph yet, using open ground`);
}
const home = JSON.parse(await fs.readFile('src/data/home.json', 'utf8'));
for (const s of [home.lead, home.core, home.quote, ...home.covers.map((c) => c.article), ...Object.values(home.sections).flatMap((x) => x.articles)]) if (!arts[s]) errors.push(`home.json: unknown article ${s}`);
for (const f of await fs.readdir('src/content/dossiers')) { const d = YAML.parse(await fs.readFile(`src/content/dossiers/${f}`, 'utf8'));
  const kinds = Object.keys(d.kinds ?? {}); let prev = '';
  for (const x of d.entries ?? []) { if (!kinds.includes(x.kind)) errors.push(`${f}: unknown kind "${x.kind}" in "${x.title}"`); if (x.article && !arts[x.article]) errors.push(`${f}: unknown article ${x.article}`); if (x.article && !d.articles.includes(x.article)) errors.push(`${f}: ${x.article} is missing from articles`); if (x.date.slice(0, 7) < prev) errors.push(`${f}: "${x.title}" is out of order`); prev = x.date.slice(0, 7); }
  for (const s of d.strata ?? []) { const b = arts[s.article]?.body.toLowerCase(); if (!b?.includes(s.quote.toLowerCase())) errors.push(`${f}: "${s.name}" quote is not in ${s.article}`); } }
warnings.forEach((w) => console.warn('warning:', w)); errors.forEach((x) => console.error('error:', x));
console.log(`${Object.keys(arts).length} articles checked, ${errors.length} errors, ${warnings.length} warnings`); process.exit(errors.length ? 1 : 0);
