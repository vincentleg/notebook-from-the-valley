// Editorial checks the schema cannot express. Fails the build pipeline on any problem.
import fs from 'node:fs/promises';
import path from 'node:path';
import YAML from 'yaml';
import { subjects } from './plates/subjects.mjs';
const dir = 'src/content/articles', errors = [], warnings = [], arts = {};
const RESERVED = new Set(['about', 'manifesto', 'contact', 'archive', 'topics', 'dossiers', 'search', 'feed', 'editorial-policy', 'getting-started-in-silicon-valley', 'og', '404', 'brand', 'pagefind']);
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
  if (/wp-content/.test(body)) e('depends on the WordPress host');
  if (/[\w.+-]+@(gmail|outlook|hotmail|icloud)\.\w+/i.test(m[0])) e('personal e-mail address');
  if (d.status === 'draft') e('draft in the public folder: keep drafts in drafts/');
  if (d.pullQuote && !body.replace(/\*\*/g, '').includes(d.pullQuote)) e('pullQuote is not a verbatim sentence of the article');
  if (d.legacyUrl && new URL(d.legacyUrl).pathname !== `/${d.slug}/`) e('historical URL would change');
  if (new Date(d.datePublished) > new Date()) e('datePublished is in the future');
  if (!subjects[d.slug] && !d.cover) warnings.push(`${f}: no plate or photograph yet, using open ground`);
}
const home = JSON.parse(await fs.readFile('src/data/home.json', 'utf8'));
for (const s of [home.lead, ...home.focus, ...home.infrastructure, ...home.field, ...home.profiles, ...home.progress]) if (!arts[s]) errors.push(`home.json: unknown article ${s}`);
for (const f of await fs.readdir('src/content/dossiers')) { const d = YAML.parse(await fs.readFile(`src/content/dossiers/${f}`, 'utf8'));
  for (const s of d.strata) { const b = arts[s.article]?.body.toLowerCase(); if (!b?.includes(s.quote.toLowerCase())) errors.push(`${f}: "${s.name}" quote is not in ${s.article}`); } }
warnings.forEach((w) => console.warn('warning:', w)); errors.forEach((x) => console.error('error:', x));
console.log(`${Object.keys(arts).length} articles checked, ${errors.length} errors, ${warnings.length} warnings`); process.exit(errors.length ? 1 : 0);
