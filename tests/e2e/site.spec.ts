import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { all, articles } from './routes';

for (const path of [...all, '/search/']) test(`page ${path}`, async ({ page, baseURL }) => {
  const problems: string[] = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text())); page.on('pageerror', (e) => problems.push(String(e))); page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(baseURL!) && !u.startsWith('data:')) problems.push(`third-party request ${u}`); });
  expect((await page.goto(path))!.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en'); await expect(page.locator('h1')).toHaveCount(1);
  if (path !== '/search/') { expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(`https://notebookfromthevalley.com${path}`); }
  const d = (await page.locator('meta[name=description]').getAttribute('content'))!; expect(d.length).toBeGreaterThan(40); expect(d.length).toBeLessThanOrEqual(180);
  expect(await page.locator('body').innerText()).not.toMatch(/Voici une version|Maecenas|Bla bla|text caption|lorem ipsum|currently based in Silicon Valley/i);
  await page.evaluate(async () => { document.querySelectorAll('img').forEach((i) => (i.loading = 'eager')); await Promise.all([...document.images].map((i) => i.decode())); });
  expect(await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth || !i.hasAttribute('alt')).length)).toBe(0);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`)).toEqual([]); expect(problems).toEqual([]);
});

test('accessible on a phone, menu open and closed', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const p of ['/', '/the-rise-of-physical-ai/', '/archive/', '/search/?q=energy', '/dossiers/the-systems-beneath-ai/', '/dossiers/sixteen-months-in-silicon-valley/', '/from-gpt-6-astra-to-gpt-6-3-the-changing-economics-of-ai-work/']) {
    await page.goto(p); const run = async () => (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${p} ${v.id}`); expect(await run()).toEqual([]);
    await page.getByRole('button', { name: 'Menu' }).click(); expect(await run()).toEqual([]);
  }
});

test('titles, descriptions and social images are unique', async ({ request }) => {
  const seen = new Set<string>();
  for (const p of all) { const h = await (await request.get(p)).text(), t = h.match(/<title>(.*?)<\/title>/)![1], d = h.match(/name="description" content="(.*?)"/)![1]; for (const k of [t, d]) { expect(seen.has(k), k).toBe(false); seen.add(k); }
    const og = h.match(/property="og:image" content="(.*?)"/)![1]; const r = await request.get(new URL(og).pathname); expect(r.headers()['content-type']).toBe('image/jpeg'); }
});
test('structured data describes each article', async ({ request }) => {
  for (const p of articles) { const h = await (await request.get(p)).text(), l = [...h.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])), a = l.find((x) => /Article|BlogPosting/.test(x['@type']));
    expect(a.author.name).toBe('Vincent Leguide'); expect(a.mainEntityOfPage).toBe(`https://notebookfromthevalley.com${p}`); expect(Date.parse(a.dateModified)).toBeGreaterThanOrEqual(Date.parse(a.datePublished)); expect(l.some((x) => x['@type'] === 'BreadcrumbList')).toBe(true); if (a.contentReferenceTime) expect(Date.parse(a.contentReferenceTime)).toBeLessThanOrEqual(Date.parse(a.datePublished)); }
});
test('every internal link resolves', async ({ request }) => {
  const links = new Set<string>(); for (const p of all) for (const m of (await (await request.get(p)).text()).matchAll(/href="(\/[^"#?]*)/g)) links.add(m[1]);
  for (const l of links) expect((await request.get(l, { maxRedirects: 0 })).status(), l).toBe(200);
});
test('feed is valid, complete and private', async ({ request }) => {
  const r = await request.get('/feed/', { maxRedirects: 0 }), x = await r.text(); expect(r.headers()['content-type']).toContain('application/rss+xml');
  expect(x.match(/<item>/g)).toHaveLength(articles.length); expect(x).toContain('<language>en</language>'); expect(x).toContain('<dc:creator>Vincent Leguide</dc:creator>'); expect(x).not.toMatch(/@gmail|gmail/i); expect(x.match(/<dcterms:temporal>/g)).toHaveLength(articles.length); expect(x).toContain('October 7, 2026. ');
});
test('sitemap lists every public page and nothing else', async ({ request }) => {
  const x = await (await request.get('/sitemap-0.xml')).text(), u = [...x.matchAll(/<loc>https:\/\/notebookfromthevalley\.com(.*?)<\/loc>/g)].map((m) => m[1]); expect(u.sort()).toEqual([...all].sort());
});
test('historical addresses redirect once, to a page that exists', async ({ request }) => {
  const map: Record<string, string> = { '/about-2/': '/about/', '/category/article/': '/archive/', '/page/2/': '/archive/', '/author/someone/': '/about/', '/category/article/feed/': '/feed/', '/wp-sitemap.xml': '/sitemap-index.xml', '/?p=553': '/waymo-the-first-time-i-felt-like-i-was-living-in-the-future/', '/fei-fei-li-the-godmother-of-ai/image51/': '/fei-fei-li-the-godmother-of-ai/' };
  for (const [from, to] of Object.entries(map)) { const r = await request.get(from, { maxRedirects: 0 }); expect(r.status(), from).toBe(308); expect(new URL(r.headers().location, 'http://x').pathname).toBe(to); expect((await request.get(to, { maxRedirects: 0 })).status()).toBe(200); }
  for (const p of ['/home-2/', '/home-3/', '/home-4/', '/home-5/', '/home-6/', '/home-7/', '/header-2/', '/header-3/', '/full-width/', '/full-width-post/']) expect((await request.get(p)).status(), p).toBe(404);
});
test('previews are never indexable', async ({ request }) => {
  test.skip(!!process.env.BASE_URL, 'checked against the live host separately');
  expect((await request.get('/', { headers: { host: 'notebook-from-the-valley-abc.vercel.app' } })).headers()['x-robots-tag']).toContain('noindex'); expect((await request.get('/')).headers()['x-robots-tag']).toBeUndefined();
});
