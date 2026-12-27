// Integrity check: every word of every WordPress body must appear, in order, in the migrated Markdown.
// Runs from the private archive. Only the differences listed in ALLOWED are accepted.
import fs from 'node:fs/promises';
import path from 'node:path';
import { RAW, ROOT, readJson, plain, words, decode } from './lib.mjs';

const ALLOWED = { 'what-nvidia-gtc-ces-google-i-o-and-dell-technologies-world-reveal-about-the-next-decade-of-computing': (t, title) => t.replace(`${title} 4 min read `, '') };
const gallery = (t) => t.replace(/ ?This is a text caption$/, '');
const mdPlain = (s) => decode(s.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/\\\n/g, ' ').replace(/^#+ /gm, '').replace(/^- +/gm, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '').replace(/(^|[^\\])\*([^*]+)\*/g, '$1$2').replace(/\\([\\*_[\]#.\-+>~`])/g, '$1')).replace(/[\s\u00a0]+/g, ' ').replace(/ ([.,;:!?)])/g, '$1').trim();
const rows = []; let bad = 0;
for (const p of await readJson(path.join(RAW, 'api/posts.json'))) {
  const title = decode(p.title.rendered); let a = gallery(plain(p.content.rendered)); a = ALLOWED[p.slug]?.(a, title) ?? a;
  const b = mdPlain(await fs.readFile(path.join(ROOT, `src/content/articles/${p.slug}.md`), 'utf8'));
  const n = (h) => (h.match(/<p[\s>]/g) ?? []).length, same = a === b;
  if (!same) { bad++; let i = 0; while (a[i] === b[i]) i++; console.error(`DIFF ${p.slug} @${i}\n  wp: ${a.slice(i - 30, i + 80)}\n  md: ${b.slice(i - 30, i + 80)}`); }
  const lk = (h) => [...h.matchAll(/<a [^>]*href="(https?:[^"]+)"/g)].filter((m) => !/wp-content/.test(m[1])).length;
  const md = await fs.readFile(path.join(ROOT, `src/content/articles/${p.slug}.md`), 'utf8');
  const ml = [...md.replace(/^---[\s\S]*?\n---/, '').matchAll(/\]\(https?:/g)].length;
  if (lk(p.content.rendered) !== ml) { bad++; console.error('LINKS', p.slug, lk(p.content.rendered), ml); }
  rows.push({ slug: p.slug, wordsWordPress: words(a), wordsMigrated: words(b), paragraphs: n(p.content.rendered), links: ml, identical: same });
}
await fs.writeFile(path.join(ROOT, 'docs/inventory/integrity.json'), JSON.stringify(rows, null, 2) + '\n');
console.log(`${rows.filter((r) => r.identical).length}/${rows.length} bodies identical, ${rows.reduce((a, r) => a + r.wordsMigrated, 0)} words`);
process.exit(bad ? 1 : 0);
