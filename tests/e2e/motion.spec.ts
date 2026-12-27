import { test, expect, type Page } from '@playwright/test';
const INFRA = '/why-infrastructure-is-becoming-the-most-important-technology-sector-of-the-ai-era/', EDGE = '/cloud-edge-and-the-new-geography-of-intelligence/', YC = '/y-combinator-silicon-valleys-ultimate-startup-stamp-of-approval/', ENG = '/we-are-living-through-the-second-age-of-engineering/';
// Stops at each element, as a reader would; browsers do not load lazy images that are scrolled past in an instant.
const walk = async (p: Page) => { for (const e of await p.locator('[data-r]').all()) { await e.scrollIntoViewIfNeeded(); await expect(e).toHaveClass(/\bin\b/); } };

for (const path of ['/', INFRA]) test(`everything revealed while reading ${path}`, async ({ page }) => {
  await page.goto(path); await walk(page); await expect(page.locator('[data-r]:not(.in)')).toHaveCount(0);
  await expect.poll(() => page.locator('.r-img, .photo-in').evaluateAll((l) => l.filter((i) => getComputedStyle(i, '::after').transform !== 'matrix(1, 0, 0, 0, 0, 0)').length)).toBe(0);
});
test('reduced motion: nothing hidden, nothing running', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); for (const path of ['/', INFRA, EDGE]) { await page.goto(path);
    expect(await page.locator('.r-img, .photo-in, .w').evaluateAll((l) => l.filter((i) => getComputedStyle(i).clipPath !== 'none' || getComputedStyle(i, '::after').content !== 'none').length), path).toBe(0);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length), path).toBe(0); }
});
test('front page masthead: navigation stays and takes the colour of the section', async ({ page }) => {
  await page.goto('/'); const h = page.locator('.site-head'), at = (s: string) => page.evaluate((q) => { const e = document.querySelector(q)!; scrollTo({ top: e.getBoundingClientRect().top + scrollY + 60, behavior: 'instant' }); }, s);
  await at('.band'); await expect(h).toHaveAttribute('data-on', 'night'); await expect(page.locator('.brand-mini')).toBeVisible(); await expect(h).toBeInViewport();
  await at('.infra'); await expect(h).toHaveAttribute('data-on', 'red'); await at('.latest'); await expect(h).toHaveAttribute('data-on', 'paper');
});
test('article masthead steps aside, then returns with the title', async ({ page }) => {
  await page.goto(INFRA); const h = page.locator('.site-head'); await page.evaluate(() => scrollTo({ top: 1500, behavior: 'instant' })); await expect(h).toHaveClass(/is-away/);
  await page.evaluate(() => scrollTo({ top: 1300, behavior: 'instant' })); await expect(h).not.toHaveClass(/is-away/); await expect(page.locator('.brand-title')).toBeVisible();
});
test('system diagram: choosing a part explains it and lights what it rests on', async ({ page }) => {
  await page.goto(INFRA); const s = page.locator('.system'); await expect(s.locator('details.on')).toHaveCount(8); await s.getByText('Transformers', { exact: true }).click(); await expect(s.locator('.sys-panel')).toContainText('128 weeks'); await expect(s.locator('details.on')).toHaveCount(3);
  await s.locator('summary', { hasText: 'Water' }).focus(); await page.keyboard.press('Enter'); await expect(s.locator('.sys-panel')).toContainText('Evaporated'); await expect(s.locator('details.on')).toHaveCount(2);
});
test('distance calculator', async ({ page }) => { await page.goto(EDGE); await expect(page.locator('#l-ms')).toHaveText('62 ms'); await page.getByRole('radio', { name: 'Paris to Frankfurt' }).check(); await expect(page.locator('#l-ms')).toHaveText('4.8 ms'); await expect(page.locator('#l-car')).toHaveText('6.7 cm'); });
test('deal calculator', async ({ page }) => { await page.goto(YC); await page.locator('#deal-v').fill('30'); await expect(page.locator('#deal-b')).toHaveText('1.3%'); await expect(page.locator('#deal-t')).toHaveText('8.3%'); });
test('gallery: move, enlarge, browse with the keyboard, close', async ({ page }) => {
  await page.goto(ENG); const g = page.locator('.gallery'); await g.scrollIntoViewIfNeeded(); await g.getByRole('button', { name: 'Next photograph' }).click(); await expect.poll(() => g.locator('.g-strip').evaluate((e) => e.scrollLeft)).toBeGreaterThan(100);
  await g.locator('.g-open').first().click(); const v = g.locator('dialog'); await expect(v).toBeVisible(); await expect(v).toContainText('1 of 5'); await page.keyboard.press('ArrowRight'); await expect(v).toContainText('2 of 5'); await page.keyboard.press('Escape'); await expect(v).toBeHidden();
});
test('credits accompany every photograph', async ({ page }) => { await page.goto(ENG); for (const t of await page.locator('.photo figcaption, .g-strip figcaption, .story-plate figcaption').allInnerTexts()) expect(t).toMatch(/(CC0|CC BY|Public domain)/); });
test('globe: choose a place, turn it, and read about it', async ({ page }) => {
  await page.goto('/core-virtual-earth/'); const g = page.locator('.earth'), paris = g.locator('.ea-dot[data-id=paris]'), before = await paris.getAttribute('transform');
  await g.locator('.chips label', { hasText: 'Paris' }).click(); await expect(g.locator('[data-note].on')).toContainText('Paris'); await expect.poll(() => paris.getAttribute('transform')).not.toBe(before);
  await page.waitForTimeout(1500); const turned = await paris.getAttribute('transform'); await g.getByRole('button', { name: 'Turn the globe to the east' }).focus(); await page.keyboard.press('Enter'); await expect.poll(() => paris.getAttribute('transform')).not.toBe(turned);
});
test('agents, phases, processor table and truck answer the keyboard', async ({ page }) => {
  await page.goto('/core-virtual-earth/'); await page.getByRole('radio', { name: 'Each finds its own' }).check(); await expect(page.locator('.agents')).toHaveAttribute('data-mode', 'own');
  await page.goto('/cerebras-supernova-the-race-to-make-ai-think-faster/'); const rows = page.locator('.specs tbody tr:visible'), n = await rows.count(); await page.locator('.specs input').first().focus(); await page.keyboard.press('ArrowRight'); expect(await rows.count()).toBeLessThan(n);
  await page.getByRole('radio', { name: 'Two kinds' }).check(); await expect(page.locator('.phases').getByText('Wafer-scale engines')).toBeVisible();
  await page.goto('/monster-jam-oakland-the-engineers-behind-the-spectacle/'); await page.locator('.truck input').first().focus(); await page.keyboard.press('ArrowRight'); await expect(page.locator('.tk-notes li.on')).toContainText('Suspension');
});
test('the new figures are complete without JavaScript', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto(`${baseURL}/monster-jam-oakland-the-engineers-behind-the-spectacle/`); await expect(p.locator('.tk-notes li:visible')).toHaveCount(6);
  await p.goto(`${baseURL}/core-virtual-earth/`); await expect(p.locator('.earth [data-note]').first()).toBeVisible(); await expect(p.locator('.earth .chips')).toBeHidden(); await c.close();
});
const DEFCON = '/stanford-defcon-technology-and-national-security/';
test('front page opening: one readable title, clear of the menu, words apart', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 }); await page.goto('/'); await expect(page.locator('h1')).toHaveText(/Notebook\s+from the\s+Valley/);
    const box = async (s: string) => (await page.locator(s).first().boundingBox())!, [t1, t3, nav, story] = [await box('.hero-title .t-1'), await box('.hero-title .t-3'), await box('.site-head'), await box('.hero-story')];
    expect(t1.x, String(width)).toBeGreaterThanOrEqual(0); expect(t3.x + t3.width, String(width)).toBeLessThanOrEqual(width); expect(t3.y + t3.height * .8, String(width)).toBeLessThan(story.y); expect(nav.y).toBe(0);
    if (width >= 1024) { const t2 = await box('.hero-title .t-2'); expect(t3.x - (t2.x + t2.width), String(width)).toBeGreaterThan(0); }
  }
});
test('maps: lines are drawn when seen, stay drawn, and a place opens its reports', async ({ page }) => {
  await page.goto('/'); const m = page.locator('.places'); await m.scrollIntoViewIfNeeded(); await expect(m).toHaveClass(/\bin\b/);
  await expect.poll(() => m.locator('.way-line').evaluateAll((l) => l.every((p) => parseFloat(getComputedStyle(p).strokeDashoffset) === 0)), { timeout: 9000 }).toBe(true);
  await m.locator('.pl-usa [data-way="las-vegas"] .way-dot').hover(); await expect(m.locator('.pl-panel > .on')).toContainText('Las Vegas');
  await m.locator('.pl-usa [data-way="los-angeles"]').focus(); await expect(m.locator('.pl-panel > .on')).toContainText('Los Angeles');
  await m.locator('.pl-inset [data-way="gilroy"] .way-dot').click(); await expect(m.locator('.pl-panel > .on')).toContainText('Gilroy'); await expect(m.locator('.pl-panel > .on a').first()).toBeVisible();
});
test('DEFCON figures answer the keyboard', async ({ page }) => {
  await page.goto(DEFCON); const e = page.locator('.eco'), t = page.locator('.triad'), r = page.locator('.runs');
  await e.scrollIntoViewIfNeeded(); await e.locator('[data-way="radiant"]').focus(); await expect(e.locator('.pl-panel > .on')).toContainText('had not started'); await expect(e.locator('.pl-panel > .on')).toHaveCount(1);
  await t.scrollIntoViewIfNeeded(); await t.locator('[data-way="cyber-power"]').focus(); await expect(t.locator('.pl-panel > .on')).toContainText('225,000');
  await r.scrollIntoViewIfNeeded(); await r.locator('.runs-cut').click(); await expect(r.locator('.runs-say')).toContainText('No answer'); await r.getByRole('radio', { name: 'Edge' }).check(); await expect(r.locator('.runs-say')).toContainText('Nothing changes for the device');
});
test('maps and DEFCON figures are complete without JavaScript', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto(baseURL + DEFCON);
  await expect(p.locator('.eco .pl-panel > li:visible')).toHaveCount(11); await expect(p.locator('.triad .pl-panel > li:visible')).toHaveCount(6); await expect(p.locator('.runs table')).toBeVisible(); await expect(p.locator('.runs-ctl :is(input):visible')).toHaveCount(0);
  await p.goto(baseURL + '/'); await expect(p.locator('.pl-panel > li').last()).toBeVisible(); await expect(p.locator('h1')).toBeVisible(); await c.close();
});
