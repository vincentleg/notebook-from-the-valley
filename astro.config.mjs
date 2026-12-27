import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';

export default defineConfig({
  site: 'https://notebookfromthevalley.com',
  trailingSlash: 'always', // the historical WordPress URLs all end in a slash
  build: { format: 'directory', inlineStylesheets: 'always' },
  // Typography is the author's: never rewrite quotes or dashes.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
  integrations: [mdx(), sitemap({ filter: (p) => !/\/(search|404)\/$/.test(p) })],
  devToolbar: { enabled: false },
});
