// npm run new:article -- "Title of the article" [--topic infrastructure-energy] [--format essay] [--mdx]
// Creates a private draft in drafts/, which Git ignores. See docs/PUBLISHING.md.
import fs from 'node:fs/promises';
import { parseArgs } from 'node:util';
import YAML from 'yaml';
const { values: v, positionals } = parseArgs({ allowPositionals: true, options: { topic: { type: 'string', default: 'infrastructure-energy' }, format: { type: 'string', default: 'essay' }, mdx: { type: 'boolean' } } });
const title = positionals.join(' ').trim();
if (!title) { console.error('Usage: npm run new:article -- "Title" [--topic artificial-intelligence|infrastructure-energy|space-exploration|emerging-technology|mobility-engineering|national-security|entrepreneurship|american-culture|civilization-progress|personal-field-notes|science-research|california] [--format essay|analysis|field-note|profile|report|reading-list] [--mdx]'); process.exit(1); }
const slug = title.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ext = v.mdx ? 'mdx' : 'md', file = `drafts/${slug}.${ext}`;
for (const f of [`src/content/articles/${slug}.md`, `src/content/articles/${slug}.mdx`]) if (await fs.stat(f).catch(() => null)) { console.error(`${f} already exists`); process.exit(1); }
await fs.mkdir('drafts', { recursive: true });
const fm = { title, slug, description: 'TODO: one or two sentences, 50 to 180 characters, that say what the reader will learn.', author: 'vincent-leguide', datePublished: new Date(`${new Date().toISOString().slice(0, 10)}T08:00:00Z`), topic: v.topic, format: v.format, tags: [], status: 'draft' };
await fs.writeFile(file, `---\n${YAML.stringify(fm, { lineWidth: 0 })}---\n\nStart here.\n`, { flag: 'wx' });
console.log(`Created ${file}\nPreview:  npm run dev  ->  http://localhost:4321/${slug}/\nPublish:  set status to "published", then move the file to src/content/articles/`);
