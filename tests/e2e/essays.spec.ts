// The essays. The page of the section exists in every build. The essays themselves are drafts: they are only in a build made with PREVIEW_DRAFTS=1, and these tests skip without one.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
const all = async (page: Page) => { await page.goto('/essays/'); return page.locator('.descent li a').evaluateAll((l) => l.map((a) => (a as HTMLAnchorElement).pathname)); };

test('every essay opens, can be read and leads to the next one', async ({ page }) => {
  const paths = await all(page); test.skip(!paths.length, 'no drafts in this build'); test.setTimeout(120_000);
  expect(paths).toHaveLength(10);
  for (const p of paths) {
    const errors: string[] = []; page.once('pageerror', (e) => errors.push(e.message));
    await page.goto(p); await expect(page.locator('h1')).toBeVisible(); await expect(page.locator('.es-draft')).toBeVisible();
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
    expect(await page.locator('.eh-pic img').evaluate(async (i: HTMLImageElement) => { await i.decode(); return i.naturalWidth; })).toBeGreaterThan(300);
    await expect(page.locator('.es-doubt')).toBeVisible(); await expect(page.locator('.next a')).toHaveAttribute('href', /^\//);
    for (const w of [320, 390, 768, 1024, 1440, 1920]) { await page.setViewportSize({ width: w, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${p} at ${w}`).toBeLessThanOrEqual(0); }
    expect(errors).toEqual([]);
  }
});
test('the essays are accessible', async ({ page }) => {
  const paths = await all(page); test.skip(!paths.length, 'no drafts in this build'); test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const p of ['/essays/', ...paths]) { await page.goto(p); const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze(); expect(r.violations.map((v) => `${p} ${v.id}: ${v.nodes[0].target}`)).toEqual([]); }
});
test('the models answer to the keyboard and the choice of a quiet page is kept', async ({ page }) => {
  const paths = await all(page); test.skip(!paths.length, 'no drafts in this build');
  await page.goto('/the-economics-of-being-allowed-to-fail/');
  const range = page.locator('.prose input[type=range]').first(), out = page.locator('.prose figure:has(input[type=range])').first(), before = await out.innerText();
  await range.focus(); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight'); expect(await out.innerText()).not.toBe(before);
  await page.goto('/the-last-mile-of-progress/'); await page.getByRole('button', { name: 'Text only, larger type' }).click(); await expect(page.locator('.eh-pic')).toBeHidden();
  await page.reload(); await expect(page.locator('.eh-pic')).toBeHidden();
});
test('drafts stay out of the feed and the sitemap', async ({ page, request }) => {
  const paths = await all(page); test.skip(!paths.length, 'no drafts in this build');
  const text = (await (await request.get('/feed/')).text()) + (await (await request.get('/sitemap-0.xml')).text()); for (const p of paths) expect(text).not.toContain(p);
});
