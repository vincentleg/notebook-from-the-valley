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
test('every article has its own plate with alternative text', () => { for (const s of Object.keys(map)) assert.ok(subjects[s]?.alt.length > 20, s); });
test('plates are deterministic', () => { const s = 'visiting-apple-park-where-vision-becomes-reality'; assert.equal(draw(s, subjects[s]), draw(s, subjects[s])); });
test('26 historical articles are present', () => assert.equal(fs.readdirSync('src/content/articles').filter((f) => /\.mdx?$/.test(f) && /legacyWordPressId/.test(fs.readFileSync(`src/content/articles/${f}`, 'utf8'))).length, 26));
