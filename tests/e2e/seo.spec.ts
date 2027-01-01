import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { all, articles } from './routes';
// Run on a build made with PUBLIC_SITE_ENV=production: what the official domain serves.
const get = (h: string, re: RegExp) => h.match(re)?.[1];
test('every public page may be indexed, says what it is, and says it once', async ({ request }) => {
  const titles = new Map<string, string>(), dek = new Map<string, string>(), pages = await Promise.all(all.map(async (p) => [p, await (await request.get(p)).text()] as const));
  for (const [p, h] of pages) {
    expect(get(h, /<meta name="robots" content="([^"]*)"/), p).toBe('index, follow, max-image-preview:large');
    const t = get(h, /<title>(.*?)<\/title>/s)!, d = get(h, /<meta name="description" content="([^"]*)"/)!;
    expect(titles.get(t), `${p} title`).toBeUndefined(); titles.set(t, p); expect(dek.get(d), `${p} description`).toBeUndefined(); dek.set(d, p);
    for (const k of ['property="og:title"', 'property="og:image"', 'property="og:url"', 'name="twitter:card"', 'name="twitter:image"']) expect(h, `${p} ${k}`).toContain(k);
    const data = [...h.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1])), types = data.map((x) => x['@type']);
    expect(types.length, p).toBeGreaterThan(0); if (p !== '/') expect(types, p).toContain('BreadcrumbList');
    if (articles.includes(p)) { const a = data.find((x) => /Article|BlogPosting/.test(x['@type'])); expect(a.author['@id'], p).toBe('https://notebookfromthevalley.com/about/#vincent-leguide'); expect(a.author.sameAs).toContain('https://vincentleguide.com'); expect(a.publisher.name).toBe('Notebook from the Valley'); expect(Date.parse(a.datePublished)).toBeLessThanOrEqual(Date.parse(a.dateModified ?? a.datePublished)); }
  }
});
test('search and the missing page stay out, robots.txt names the sitemap', async ({ request }) => {
  for (const p of ['/search/', '/no-such-page/']) expect(await (await request.get(p)).text(), p).toMatch(/<meta name="robots" content="noindex/);
  const r = await (await request.get('/robots.txt')).text(); expect(r).toContain('Allow: /'); expect(r).not.toContain('Disallow'); expect(r).toContain('Sitemap: https://notebookfromthevalley.com/sitemap-index.xml');
});
test('the vercel.app address sends readers to the official domain, previews do not', () => {
  const r = JSON.parse(fs.readFileSync('vercel.json', 'utf8')).redirects.filter((x: { has?: { type: string }[] }) => x.has?.some((h) => h.type === 'host')); expect(r).toHaveLength(1); expect(r[0]).toMatchObject({ has: [{ type: 'host', value: 'notebook-from-the-valley.vercel.app' }], destination: 'https://notebookfromthevalley.com/$1', permanent: true });
});
test('the reading lists by subject lead to articles', async ({ page }) => { await page.goto('/topics/'); await expect(page.locator('.t-subj h3')).toHaveCount(8); await page.locator('.t-subj').getByRole('link', { name: 'The Last Mile of Progress' }).click(); await expect(page.locator('h1')).toHaveText('The Last Mile of Progress'); });
