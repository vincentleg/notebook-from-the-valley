// Publishes one essay from drafts/: node scripts/publish-essay.mjs <slug>. Dates it today, moves its text and the photographs it uses into the site, and leaves the rest of drafts/ alone. It neither commits nor pushes.
import fs from 'node:fs';
const slug = process.argv[2], from = `drafts/${slug}.mdx`, to = `src/content/articles/${slug}.mdx`;
if (!slug || !fs.existsSync(from)) { console.error(`No draft called "${slug}". Drafts: ${fs.readdirSync('drafts').filter((f) => f.endsWith('.mdx')).map((f) => f.slice(0, -4)).join(', ')}`); process.exit(1); }
if (fs.existsSync(to)) { console.error(`${to} already exists`); process.exit(1); }
const others = fs.readdirSync('drafts').filter((f) => f.endsWith('.mdx') && f !== `${slug}.mdx`).map((f) => f.slice(0, -4)), now = new Date(), today = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
let t = fs.readFileSync(from, 'utf8'); const missing = others.filter((s) => t.includes(`](/${s}/`));
if (missing.length) { console.error(`This essay links to essays that are still drafts: ${missing.join(', ')}. Publish them first, or remove the links.`); process.exit(1); }
t = t.replace(/^status: draft$/m, 'status: published').replace(/^datePublished: .*$/m, `datePublished: ${today}`);
const read = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}), wait = read('drafts/photos.json'), reg = read('src/data/photos.json');
const used = [t.match(/^photo: (\S+)$/m)?.[1], ...[...t.matchAll(/<Photo id="([^"]+)"/g)].map((m) => m[1])].filter((id) => wait[id]);
for (const id of used) { reg[id] = wait[id]; delete wait[id]; fs.renameSync(`drafts/photos/${reg[id].file}`, `src/assets/photos/${reg[id].file}`); }
fs.writeFileSync('src/data/photos.json', JSON.stringify(reg, null, 2) + '\n'); fs.writeFileSync('drafts/photos.json', JSON.stringify(wait, null, 2) + '\n');
fs.writeFileSync(to, t); fs.unlinkSync(from); console.log(`${to}, dated ${today}, with ${used.length} photographs. Next: npm run check, npm test, then review and commit.`);
