// One-off: converts the two WordPress pages worth keeping. Existing files are never overwritten.
import fs from 'node:fs/promises';
import path from 'node:path';
import { RAW, ROOT, readJson } from './lib.mjs';
import { toMarkdown } from './import.mjs';
const P = {
  manifesto: { title: 'Manifesto', description: 'Why Notebook from the Valley exists, what it covers and how it looks at technology: the systems behind the systems.', dateNote: 'Written in June 2026, from California.' },
  'getting-started-in-silicon-valley': { title: 'Getting Started in Silicon Valley', description: 'For students, founders and professionals considering a move to the Bay Area: what I can help with, and how to reach me.', dateNote: 'Written in June 2026, from California.' },
};
for (const p of await readJson(path.join(RAW, 'api/pages.json'))) {
  if (!P[p.slug]) continue;
  let h = p.content.rendered.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<div class="wpforms-container[\s\S]*$/, '').replace(/<h1[\s\S]*?<\/h1>/, '').replace(/<h3[^>]*>Notebook from the Valley<\/h3>/, '').replace(/<(\/?)h3/g, '<$1h2');
  h = h.replace('through the contact form below', 'through the <a href="/contact/">contact page</a>');
  await fs.writeFile(path.join(ROOT, `src/content/pages/${p.slug}.md`), `---\n${Object.entries(P[p.slug]).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n\n${toMarkdown(h)}`, { flag: 'wx' }).catch((e) => { if (e.code !== 'EEXIST') throw e; });
}
