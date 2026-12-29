import fs from 'node:fs';
export const articles = fs.readdirSync('src/content/articles').filter((f) => /\.mdx?$/.test(f)).map((f) => `/${f.replace(/\.mdx?$/, '')}/`);
export const topics = fs.readdirSync('src/content/topics').map((f) => `/topics/${f.replace('.md', '')}/`);
export const pages = ['/', '/about/', '/manifesto/', '/contact/', '/editorial-policy/', '/getting-started-in-silicon-valley/', '/archive/', '/essays/', '/dossiers/the-systems-beneath-ai/', '/dossiers/sixteen-months-in-silicon-valley/', '/dossiers/the-ground-under-silicon-valley/', '/dossiers/the-california-dream/', '/topics/'];
export const all = [...pages, ...topics, ...articles];
