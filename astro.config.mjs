import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { satteri } from '@astrojs/markdown-satteri';

// lastmod is the real date of the last change, read from each article.
const changed = Object.fromEntries(fs.readdirSync('src/content/articles').map((f) => { const s = fs.readFileSync(`src/content/articles/${f}`, 'utf8'); return [`/${f.replace(/\.mdx?$/, '')}/`, (s.match(/^dateModified: (.+)$/m) ?? s.match(/^datePublished: (.+)$/m))?.[1]]; }));

const drafts = new Set((fs.existsSync('drafts') ? fs.readdirSync('drafts') : []).map((f) => `/${f.replace(/\.mdx?$/, '')}/`));

export default defineConfig({
  site: 'https://notebookfromthevalley.com',
  trailingSlash: 'always', // the historical WordPress URLs all end in a slash
  build: { format: 'directory', inlineStylesheets: 'always' },
  // Typography is the author's: never rewrite quotes or dashes.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
  integrations: [mdx(), sitemap({ filter: (p) => !/\/(search|404)\/$/.test(p) && !drafts.has(new URL(p).pathname), serialize: (i) => { const d = changed[new URL(i.url).pathname]; return d ? { ...i, lastmod: new Date(d).toISOString() } : i; } })],
  // Without targets the CSS minifier folds animation-timeline into the animation shorthand, a form no browser accepts, and every scroll-driven effect is silently lost.
  vite: { resolve: { alias: { '@waiting': fileURLToPath(new URL(process.env.PREVIEW_DRAFTS === '1' || process.argv.includes('dev') ? './drafts' : './src/data/no-drafts', import.meta.url)) } }, build: { cssTarget: ['chrome111', 'safari16.4', 'firefox114'] } },
  // AVIF at full effort made a clean build ten times longer for files 3% smaller.
  image: { service: { entrypoint: 'astro/assets/services/sharp', config: { avif: { effort: 2 } } } },
  devToolbar: { enabled: false },
});
