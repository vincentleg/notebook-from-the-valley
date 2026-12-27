import crypto from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clean, toMarkdown } from '../../scripts/wp/import.mjs';
import { plain } from '../../scripts/wp/lib.mjs';
import { draw } from '../../scripts/plates/build.mjs';
import { subjects } from '../../scripts/plates/subjects.mjs';
import { map } from '../../scripts/wp/editorial-map.mjs';
import YAML from 'yaml';

const every = fs.readdirSync('src/content/articles').map((f) => ({ f, ...YAML.parse(fs.readFileSync(`src/content/articles/${f}`, 'utf8').split('\n---\n')[0].slice(4)) }));

test('cleaning removes clutter and keeps every word', () => {
  const html = '<p>One &amp; two.</p><h2></h2><h2>Three</h2><p>See <a href="https://x.org/a?utm_source=chatgpt.com">this</a>.</p><script>alert(1)</script><figure class="wp-block-gallery"><img data-link="https://matchthemes.com/x"/><figcaption>This is a text caption</figcaption></figure>';
  const c = clean(html, 'x'); assert.doesNotMatch(c, /script|gallery|utm_|<h2><\/h2>/); assert.equal(plain(c), 'One & two. Three See this.');
  assert.equal(toMarkdown(c), 'One & two.\n\n## Three\n\nSee [this](https://x.org/a).\n');
});
test('lists, quotes and emphasis survive conversion', () => assert.equal(toMarkdown('<ul><li>a</li><li><strong>b</strong></li></ul><blockquote><p>q</p></blockquote>'), '-   a\n-   **b**\n\n> q\n'));
const photos = JSON.parse(fs.readFileSync('src/data/photos.json', 'utf8')), article = (s) => fs.readFileSync(`src/content/articles/${s}.mdx`, 'utf8');
test('every article has its own cover with alternative text', () => { for (const { slug: s } of every) { const id = article(s).match(/^photo: (\S+)$/m)?.[1]; assert.ok((id ? photos[id] : subjects[s])?.alt.length > 20, s); } });
test('no two articles share a cover photograph', () => { const ids = every.map(({ slug: s }) => article(s).match(/^photo: (\S+)$/m)?.[1]).filter(Boolean); assert.equal(new Set(ids).size, ids.length); });
test('every photograph has a credit, a free licence and a source', () => { for (const [id, p] of Object.entries(photos)) { assert.ok(p.credit && /^https:\/\//.test(p.source), id); assert.match(p.licence, /^(CC0|CC BY(-SA)? \d\.\d|Public domain)$/, id); } });
test('the 26 first versions are intact', () => { for (const l of fs.readFileSync('docs/originals/SHA256SUMS', 'utf8').trim().split('\n')) { const [h, f] = l.split(/\s+/); assert.equal(crypto.createHash('sha256').update(fs.readFileSync(`docs/originals/${f.replace(/^.*\//, '')}`)).digest('hex'), h, f); } });
test('plates are deterministic', () => { const s = 'visiting-apple-park-where-vision-becomes-reality'; assert.equal(draw(s, subjects[s]), draw(s, subjects[s])); });
test('26 historical articles are present', () => assert.equal(fs.readdirSync('src/content/articles').filter((f) => /\.mdx?$/.test(f) && /legacyWordPressId/.test(fs.readFileSync(`src/content/articles/${f}`, 'utf8'))).length, 26));
test('historical articles keep their publication date and address', () => { const inv = every.filter((a) => a.legacyWordPressId); for (const a of inv) { assert.equal(new URL(a.legacyUrl).pathname, `/${a.slug}/`); assert.ok(new Date(a.datePublished) < new Date('2026-06-06'), a.slug); } });
test('a report published after its event shows both dates, and is not backdated', () => { const late = every.filter((a) => !a.legacyWordPressId); assert.equal(late.length, 20); for (const a of late) { assert.ok(a.eventDate && a.eventLabel, a.slug); assert.ok(new Date(a.datePublished) >= new Date('2026-12-27'), a.slug); } });
test('every topic has at least two articles, counting secondary ones', () => { for (const t of fs.readdirSync('src/content/topics').map((f) => f.replace('.md', ''))) assert.ok(every.filter((a) => a.topic === t || a.secondaryTopics?.includes(t)).length >= 2, t); });
test('every article is linked from the text of another', () => { const all = every.map((a) => article(a.slug)); for (const { slug } of every) assert.ok(all.some((t, i) => every[i].slug !== slug && t.includes(`](/${slug}/)`)), slug); });
test('Flight 15 is never confused with Flight 16', () => { const t = article('starship-flight-15-from-south-texas'), body = t.split('\n---\n')[1]; assert.match(t, /spacex\.com\/launches\/starship-flight-15/); assert.ok(body.indexOf('Flight 16') > body.indexOf('## A later flight, for the record')); assert.match(t, /eventDate: 2026-11-13/); });
test('no visa, contract or event session is claimed', () => { assert.match(article('the-o-1-visa-earning-the-right-to-return'), /I do not have this visa/); for (const s of ['stanford-defcon-technology-and-national-security', 'inside-techcrunch-disrupt-2026']) assert.doesNotMatch(article(s).split('\n---\n')[1], /I (listened|heard|watched|sat in on|attended (the|a) (panel|session|keynote))/); });
