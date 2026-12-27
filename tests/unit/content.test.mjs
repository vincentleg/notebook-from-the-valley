import crypto from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { clean, toMarkdown } from '../../scripts/wp/import.mjs';
import { plain } from '../../scripts/wp/lib.mjs';
import { draw } from '../../scripts/plates/build.mjs';
import { subjects } from '../../scripts/plates/subjects.mjs';
import { map } from '../../scripts/wp/editorial-map.mjs';

test('cleaning removes clutter and keeps every word', () => {
  const html = '<p>One &amp; two.</p><h2></h2><h2>Three</h2><p>See <a href="https://x.org/a?utm_source=chatgpt.com">this</a>.</p><script>alert(1)</script><figure class="wp-block-gallery"><img data-link="https://matchthemes.com/x"/><figcaption>This is a text caption</figcaption></figure>';
  const c = clean(html, 'x'); assert.doesNotMatch(c, /script|gallery|utm_|<h2><\/h2>/); assert.equal(plain(c), 'One & two. Three See this.');
  assert.equal(toMarkdown(c), 'One & two.\n\n## Three\n\nSee [this](https://x.org/a).\n');
});
test('lists, quotes and emphasis survive conversion', () => assert.equal(toMarkdown('<ul><li>a</li><li><strong>b</strong></li></ul><blockquote><p>q</p></blockquote>'), '-   a\n-   **b**\n\n> q\n'));
const photos = JSON.parse(fs.readFileSync('src/data/photos.json', 'utf8')), article = (s) => fs.readFileSync(`src/content/articles/${s}.mdx`, 'utf8');
test('every article has its own cover with alternative text', () => { for (const s of Object.keys(map)) { const id = article(s).match(/^photo: (\S+)$/m)?.[1]; assert.ok((id ? photos[id] : subjects[s])?.alt.length > 20, s); } });
test('no two articles share a cover photograph', () => { const ids = Object.keys(map).map((s) => article(s).match(/^photo: (\S+)$/m)?.[1]).filter(Boolean); assert.equal(new Set(ids).size, ids.length); });
test('every photograph has a credit, a free licence and a source', () => { for (const [id, p] of Object.entries(photos)) { assert.ok(p.credit && /^https:\/\//.test(p.source), id); assert.match(p.licence, /^(CC0|CC BY(-SA)? \d\.\d|Public domain)$/, id); } });
test('the 26 first versions are intact', () => { for (const l of fs.readFileSync('docs/originals/SHA256SUMS', 'utf8').trim().split('\n')) { const [h, f] = l.split(/\s+/); assert.equal(crypto.createHash('sha256').update(fs.readFileSync(`docs/originals/${f.replace(/^.*\//, '')}`)).digest('hex'), h, f); } });
test('plates are deterministic', () => { const s = 'visiting-apple-park-where-vision-becomes-reality'; assert.equal(draw(s, subjects[s]), draw(s, subjects[s])); });
test('26 historical articles are present', () => assert.equal(fs.readdirSync('src/content/articles').filter((f) => /\.mdx?$/.test(f) && /legacyWordPressId/.test(fs.readFileSync(`src/content/articles/${f}`, 'utf8'))).length, 26));
