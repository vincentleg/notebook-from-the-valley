// The essays. The page of the section exists in every build. The ten essays of the collection have been public since December 29, 2026.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
const all = async (page: Page) => { await page.goto('/essays/'); return page.locator('.descent li a').evaluateAll((l) => l.map((a) => (a as HTMLAnchorElement).pathname)); };

test('every essay opens, can be read and leads to the next one', async ({ page }) => {
  const paths = await all(page); test.setTimeout(120_000);
  expect(paths).toHaveLength(10);
  for (const p of paths) {
    const errors: string[] = []; page.once('pageerror', (e) => errors.push(e.message));
    await page.goto(p); await expect(page.locator('h1')).toBeVisible(); await expect(page.locator('.es-draft')).toHaveCount(0); await expect(page.locator('.byline time')).toHaveCount(1);
    expect(await page.locator('.eh-pic img').evaluate(async (i: HTMLImageElement) => { await i.decode(); return i.naturalWidth; })).toBeGreaterThan(300);
    await expect(page.locator('.es-doubt')).toBeVisible(); await expect(page.locator('.next a')).toHaveAttribute('href', /^\//);
    for (const w of [320, 390, 768, 1024, 1440, 1920]) { await page.setViewportSize({ width: w, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${p} at ${w}`).toBeLessThanOrEqual(0); }
    expect(errors).toEqual([]);
  }
});
test('the essays are accessible', async ({ page }) => {
  const paths = await all(page); test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const p of ['/essays/', ...paths]) { await page.goto(p); const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze(); expect(r.violations.map((v) => `${p} ${v.id}: ${v.nodes[0].target}`)).toEqual([]); }
});
test('the models answer to the keyboard and the choice of a quiet page is kept', async ({ page }) => {
  const paths = await all(page);
  await page.goto('/the-economics-of-being-allowed-to-fail/');
  const range = page.locator('.prose input[type=range]').first(), out = page.locator('.prose figure:has(input[type=range])').first(), before = await out.innerText();
  await range.focus(); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight'); expect(await out.innerText()).not.toBe(before);
  await page.goto('/the-last-mile-of-progress/'); await page.getByRole('button', { name: 'Text only, larger type' }).click(); await expect(page.locator('.eh-pic')).toBeHidden();
  await page.reload(); await expect(page.locator('.eh-pic')).toBeHidden();
});
test('the essays are in the feed, the sitemap and the archive, and on the front page', async ({ page, request }) => {
  const paths = await all(page);
  const text = (await (await request.get('/feed/')).text()) + (await (await request.get('/sitemap-0.xml')).text()), archive = await (await request.get('/archive/')).text(), home = await (await request.get('/')).text();
  for (const p of paths) { expect(text.split(p).length, p).toBeGreaterThan(2); expect(archive).toContain(`href="${p}"`); expect(home).toContain(`href="${p}"`); }
});
test('the section offers a place to begin, three ways in and every essay once on the shelf', async ({ page }) => {
  await page.goto('/essays/');
  await expect(page.locator('.es-first h3 a')).toHaveAttribute('href', '/intelligence-is-becoming-abundant-infrastructure-is-not/');
  await expect(page.locator('.es-ways ol')).toHaveCount(3); await expect(page.locator('.es-ways li')).toHaveCount(9);
  const shelf = await page.locator('.es-shelf li > a').evaluateAll((l) => l.map((a) => (a as HTMLAnchorElement).pathname)); expect(new Set(shelf).size).toBe(shelf.length); expect(shelf).toHaveLength(27);
  const on = await page.locator('.es-on a').evaluateAll((l) => l.map((a) => (a as HTMLAnchorElement).pathname)); expect(new Set(on)).toEqual(new Set(await all(page)));
});
test('the cost of idle machines follows the sliders and the named cases', async ({ page }) => {
  await page.goto('/intelligence-is-becoming-abundant-infrastructure-is-not/'); const m = page.locator('.busy'), big = m.locator('[data-o=e]');
  await expect(big).toHaveText('1.8×'); await m.getByRole('button', { name: 'A training cluster' }).click(); await expect(big).toHaveText('1.1×');
  await m.locator('input[name=busy]').focus(); await page.keyboard.press('End'); await expect(big).toHaveText('1×');
});
test('figures never cover the contents in the margin', async ({ page }) => {
  for (const w of [1360, 1440, 1600, 1700]) { await page.setViewportSize({ width: w, height: 900 }); await page.goto('/intelligence-is-becoming-abundant-infrastructure-is-not/');
    const gap = await page.evaluate(() => Math.min(...[...document.querySelectorAll('.prose > figure')].map((f) => f.getBoundingClientRect().left)) - document.querySelector('.es-rail ol')!.getBoundingClientRect().right); expect(gap, `at ${w}`).toBeGreaterThan(0); }
});
