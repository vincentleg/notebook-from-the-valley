// Converts the saved WordPress archive to Markdown. Safe to run again:
// a file edited since the last import is left alone unless --force is given.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import TurndownService from 'turndown';
import YAML from 'yaml';
import { parse } from 'node-html-parser';
import { RAW, ROOT, readJson, decode } from './lib.mjs';
import { map } from './editorial-map.mjs';

export function clean(html, slug, log = []) {
  const note = (what) => log.push({ slug, what });
  let h = html;
  // Theme demo gallery ("This is a text caption"), whose files no longer exist.
const doc = parse(h);
  for (const g of doc.querySelectorAll('.wp-block-gallery')) if (/matchthemes\.com/.test(g.outerHTML)) { g.remove(); note('removed a theme demonstration gallery whose images no longer exist'); }
  h = doc.toString();
  h = h.replace(/<h([1-6])[^>]*>(\s|&nbsp;|<br\s*\/?>|<\/?strong>)*<\/h\1>/g, () => { note('removed an empty heading'); return ''; });
  if (slug.startsWith('what-nvidia-gtc')) {
    h = h.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => { note('removed the title repeated as a second H1'); return ''; });
    h = h.replace(/<p[^>]*>\s*<em>4 min read<\/em>\s*<\/p>/, () => { note('removed the hard-coded "4 min read" (reading time is computed)'); return ''; });
    h = h.replace(/<h2[^>]*>(And increasingly, those systems[\s\S]*?)<\/h2>/, (_, t) => { note('closing sentence was marked up as a heading; now a paragraph'); return `<p><strong>${t.replace(/<\/?strong>/g, '')}</strong></p>`; });
  }
  h = h.replace(/([?&](?:amp;)?)utm_source=chatgpt\.com/g, () => { note('removed a tracking parameter from an external link'); return ''; });
  h = h.replace(/<(script|style|iframe|form|noscript)[\s\S]*?<\/\1>/g, (_, t) => { note(`removed a <${t}> element`); return ''; });
  for (const t of new Set([...h.matchAll(/<([a-z][\w-]*)/g)].map((m) => m[1]))) if (!['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'b', 'i', 'br', 'blockquote', 'div', 'span', 'section'].includes(t)) note(`UNHANDLED element <${t}>`);
  return h;
}
const td = new TurndownService({ headingStyle: 'atx', emDelimiter: '*', bulletListMarker: '-' });
td.addRule('br', { filter: 'br', replacement: () => '\\\n' });
export const toMarkdown = (html) => td.turndown(html).replace(/\u00a0/g, ' ').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim() + '\n';

if (import.meta.filename === process.argv[1]) {
  const force = process.argv.includes('--force'), dir = path.join(ROOT, 'docs/originals') /* the first versions; the edited articles in src/content/articles are never touched */, ledgerFile = path.join(ROOT, 'src/data/import-ledger.json');
  await fs.mkdir(dir, { recursive: true });
  const ledger = await readJson(ledgerFile).catch(() => ({})), sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
  const log = []; let wrote = 0, kept = 0;
  for (const p of await readJson(path.join(RAW, 'api/posts.json'))) {
    const m = map[p.slug]; if (!m) throw new Error(`No editorial classification for ${p.slug}`);
    const [topic, format, description, tags, pullQuote, secondaryTopics] = m;
    const body = toMarkdown(clean(p.content.rendered, p.slug, log));
    const fm = { title: decode(p.title.rendered), slug: p.slug, description, author: 'vincent-leguide', datePublished: `${p.date_gmt}Z`, dateModified: `${p.modified_gmt}Z`, topic, ...(secondaryTopics.length && { secondaryTopics }), format, tags, pullQuote, status: 'published', legacyWordPressId: p.id, legacyUrl: p.link };
    const text = `---\n${YAML.stringify(fm, { lineWidth: 0 })}---\n\n${body}`, file = path.join(dir, `${p.slug}.md`), now = await fs.readFile(file, 'utf8').catch(() => null);
    if (now !== null && !force && sha(now) !== ledger[p.slug]) { kept++; console.log('kept (edited since import):', p.slug); continue; }
    await fs.writeFile(file, text); ledger[p.slug] = sha(text); wrote++;
  }
  await fs.mkdir(path.dirname(ledgerFile), { recursive: true });
  await fs.writeFile(ledgerFile, JSON.stringify(ledger, null, 2) + '\n');
  const g = {}; for (const { slug, what } of log) ((g[slug] ??= {})[what] ??= 0, g[slug][what]++);
  await fs.writeFile(path.join(ROOT, 'docs/inventory/import-changes.json'), JSON.stringify(g, null, 2) + '\n');
  console.log({ wrote, kept }); console.log(JSON.stringify(g, null, 1));
}
