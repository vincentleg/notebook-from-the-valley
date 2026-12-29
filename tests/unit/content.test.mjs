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
test('every photograph has a credit, a free licence and a source', () => { for (const [id, p] of Object.entries(photos)) { assert.ok(p.credit && /^https:\/\//.test(p.source), id); assert.match(p.licence, /^(CC0|CC BY(-SA)? \d\.\d( fr)?|Public domain|No known copyright restrictions|Attribution|Copyrighted free use)$/, id); } });
test('the 26 first versions are intact', () => { for (const l of fs.readFileSync('docs/originals/SHA256SUMS', 'utf8').trim().split('\n')) { const [h, f] = l.split(/\s+/); assert.equal(crypto.createHash('sha256').update(fs.readFileSync(`docs/originals/${f.replace(/^.*\//, '')}`)).digest('hex'), h, f); } });
test('scroll-driven animations survive the build', { skip: !fs.existsSync('dist/index.html') }, () => { for (const p of ['', 'about/', 'the-rise-of-physical-ai/']) { const h = fs.readFileSync(`dist/${p}index.html`, 'utf8'); assert.match(h, /animation-timeline:/, p); assert.doesNotMatch(h, /animation:[^;}]*(view|scroll)\(/, p); } });
test('plates are deterministic', () => { const s = 'visiting-apple-park-where-vision-becomes-reality'; assert.equal(draw(s, subjects[s]), draw(s, subjects[s])); });
test('26 historical articles are present', () => assert.equal(fs.readdirSync('src/content/articles').filter((f) => /\.mdx?$/.test(f) && /legacyWordPressId/.test(fs.readFileSync(`src/content/articles/${f}`, 'utf8'))).length, 26));
test('historical articles keep their publication date and address', () => { const inv = every.filter((a) => a.legacyWordPressId); for (const a of inv) { assert.equal(new URL(a.legacyUrl).pathname, `/${a.slug}/`); assert.ok(new Date(a.datePublished) < new Date('2026-06-06'), a.slug); } });
test('a report published after its event carries a story date and keeps its real publication date', () => { const late = every.filter((a) => !a.legacyWordPressId); assert.equal(late.length, 95); for (const a of late) { if (a.collection) { assert.ok(!a.eventDate && !a.covers && new Date(a.datePublished) >= new Date('2026-12-29'), `${a.slug} shows its real publication date`); continue; } if (!a.eventDate) { assert.ok(a.covers && a.coverage && new Date(a.datePublished) >= new Date('2026-12-28'), a.slug); continue; } assert.ok(!a.covers, a.slug); assert.ok(a.eventDate, a.slug); assert.ok(new Date(a.datePublished) >= new Date('2026-12-27'), a.slug); } });
test('every topic has at least two articles, counting secondary ones', () => { for (const t of fs.readdirSync('src/content/topics').map((f) => f.replace('.md', ''))) assert.ok(every.filter((a) => a.topic === t || a.secondaryTopics?.includes(t)).length >= 2, t); });
test('every article is linked from the text of another', () => { const all = every.map((a) => article(a.slug)); for (const { slug } of every) assert.ok(all.some((t, i) => every[i].slug !== slug && t.includes(`](/${slug}/)`)), slug); });
test('Flight 15 is never confused with Flight 16', () => { const t = article('starship-flight-15-from-south-texas'), body = t.split('\n---\n')[1]; assert.match(t, /spacex\.com\/launches\/starship-flight-15/); assert.ok(body.indexOf('Flight 16') > body.indexOf('<Update>')); assert.match(t, /^eventStart: 2026-11-13$/m); assert.match(t, /^eventDate: 2026-11-14$/m); });
test('no visa, contract or event session is claimed', () => { assert.match(article('the-o-1-visa-earning-the-right-to-return'), /I do not have this visa/); for (const s of ['stanford-defcon-technology-and-national-security', 'inside-techcrunch-disrupt-2026']) assert.doesNotMatch(article(s).split('\n---\n')[1], /I (listened|heard|watched|sat in on|attended (the|a) (panel|session|keynote))/); });
test('maps join places to San Francisco by schematic lines, and say so', () => {
  const m = JSON.parse(fs.readFileSync('src/data/regions.json', 'utf8')), names = (k) => m[k].places.map((p) => p.name), src = ['charts/Places', 'story/Islands'].map((f) => fs.readFileSync(`src/components/${f}.astro`, 'utf8')).join('');
  assert.ok(names('usa').includes('Los Angeles')); for (const n of ['Oakland', 'Gilroy']) assert.ok(names('valley').includes(n), n); for (const n of ['Honolulu', 'Kailua-Kona']) assert.ok(names('hawaii').includes(n), n);
  assert.doesNotMatch(src, /bay-road/); assert.equal(src.match(/lines are schematic/g).length, 2); assert.equal(src.match(/neither the route nor the order/g).length, 2);
});
test('nothing unconfirmed is presented as experience', () => {
  const body = (s) => article(s).split('\n---\n')[1];
  assert.doesNotMatch(body('hawaii-below-the-surface-beyond-the-mainland'), /I (climbed|hiked|reached the (top|summit)|surfed)/); assert.match(body('gilroy-rodeo-the-other-california'), /program/);
  assert.match(body('core-virtual-earth'), /The author is the founder of CORE/); assert.match(body('monster-jam-oakland-the-engineers-behind-the-spectacle'), /I did not take notes on individual runs/);
  assert.match(body('between-two-countries-the-french-community-in-california'), /I do not hold a new visa/);
});
test('every registered photograph is used', () => { const all = every.map((a) => article(a.slug)).join('') + ['galleries', 'home', 'photolines'].map((f) => fs.readFileSync(`src/data/${f}.json`, 'utf8')).join('') + fs.readdirSync('src/content/dossiers').map((f) => fs.readFileSync(`src/content/dossiers/${f}`, 'utf8')).join('') + fs.readFileSync('src/pages/index.astro', 'utf8'); for (const id of Object.keys(photos)) assert.ok(new RegExp(`\\b${id}\\b`).test(all), id); });
test('the DEFCON report keeps to the public record', () => {
  const body = fs.readFileSync('src/content/articles/stanford-defcon-technology-and-national-security.mdx', 'utf8'), data = JSON.parse(fs.readFileSync('src/data/defcon.json', 'utf8'));
  for (const claim of ['independent journalist', 'quotes no private conversation', 'does not describe demonstrations']) assert.ok(body.includes(claim), claim);
  assert.doesNotMatch(body, /accredit|press pass|exclusive|told me|I (listened|heard|watched) /i);
  assert.ok(body.indexOf('December 16') > body.indexOf('<Update>')); assert.match(data.record.during[0][1], /no public record/); for (const o of data.orgs) { assert.ok(o.limit.length > 40 && /^https:/.test(o.source[1]), o.name); }
  for (const s of ['cerebras-supernova', 'the-rise-of-physical-ai', 'why-infrastructure', 'core-virtual-earth', 'starship-flight-15', 'what-nvidia-gtc', 'the-invisible-university']) assert.ok(body.includes(`](/${s}`), s);
});
test('the conference report is dated after its last conference', () => { const a = every.find((x) => x.slug.startsWith('what-nvidia-gtc')); assert.equal(String(new Date(a.eventDate).toISOString()).slice(0, 10), '2026-05-21'); assert.ok(new Date(a.datePublished) > new Date(a.eventDate)); assert.match(a.editorNote, /April 3/); });
test('story dates are spread as the events were, and only two belong to December 27', () => { const day = (a) => new Date(a.eventDate ?? a.datePublished).toISOString().slice(0, 10); assert.deepEqual(every.filter((a) => day(a) === '2026-12-27').map((a) => a.slug).sort(), ['core-virtual-earth', 'the-o-1-visa-earning-the-right-to-return']); const is = (s, d) => assert.equal(day(every.find((a) => a.slug.startsWith(s))), d, s); is('cerebras', '2026-08-18'); is('an-endless', '2026-09-12'); is('an-evening', '2026-09-17'); is('a-night', '2026-09-22'); is('stanford-defcon', '2026-10-07'); is('inside-techcrunch', '2026-10-14'); is('vercel-ship', '2026-10-15'); is('an-american-t', '2026-11-26'); is('back-in', '2026-12-15'); is('humanx', '2026-04-09'); is('speaking-about', '2025-09-22'); is('training-for', '2026-08-15'); });
test('no employer or relative of the author is named', () => { const files = ['src', 'docs'].flatMap((d) => fs.readdirSync(d, { recursive: true }).map((f) => `${d}/${f}`)).filter((f) => /\.(mdx?|json|ya?ml|astro|ts)$/.test(f) && !f.includes('docs/originals')); for (const f of files) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), new RegExp(['info' + 'dip', 'total' + 'inux', 'itr' + 'ium', 'half-' + 'brother'].join('|'), 'i'), f); });
test('the author was born in Paris; Charente-Maritime is family history', () => { const about = fs.readFileSync('src/pages/about.astro', 'utf8') + fs.readFileSync('src/data/profile.ts', 'utf8'); assert.match(about, /I was born in Paris/); assert.doesNotMatch(about, /Charente|cognac/i); const v = article('what-californias-vineyards-can-teach-silicon-valley'); assert.match(v, /I was born in Paris/); for (const { slug } of every) assert.doesNotMatch(article(slug), /(where I come from|I come from|I grew up|born)[^.]{0,30}(Charente|Cognac)|\b(my|home) region\b/i, slug); });
test('TreeHacks and Dell Technologies World are never presented as attended', () => {
  const list = fs.readFileSync('src/data/profile.ts', 'utf8').split('\n').filter((l) => !l.startsWith('//')).join('\n'); assert.doesNotMatch(list, /TreeHacks|name: '[^']*Dell/i); assert.doesNotMatch(fs.readFileSync('src/pages/about.astro', 'utf8'), /TreeHacks|Dell/);
  for (const f of ['src/data/regions.json', 'src/data/bay.json', 'src/content/dossiers/sixteen-months-in-silicon-valley.yaml']) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /TreeHacks|Dell/, f);
  const c = every.find((x) => x.slug.startsWith('what-nvidia-gtc')); assert.match(article(c.slug).split('\n---\n')[1], /I was not at the fourth, Dell Technologies World/); assert.match(article('the-invisible-university-of-silicon-valley'), /TreeHacks is the best known\. I did not take part in it/);
});
