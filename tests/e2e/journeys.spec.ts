import { test, expect } from '@playwright/test';

for (const [q, hit] of [['NVIDIA', /NVIDIA/], ['Infrastructure', /infrastructure/i], ['Silicon Valley', /Silicon Valley/], ['Energy', /energy/i], ['Physical AI', /physical AI/i], ['Edge computing', /edge|cloud/i]] as const)
  test(`search for ${q}`, async ({ page }) => { await page.goto(`/search/?q=${encodeURIComponent(q)}`); await expect(page.locator('#status')).toContainText('result'); await expect(page.locator('#results h2').filter({ hasText: hit }).first()).toBeVisible(); });

test('search by typing, then open a result with the keyboard', async ({ page }) => {
  await page.goto('/search/'); await page.getByLabel('Search all articles').fill('waymo'); const first = page.locator('#results a').first(); await expect(first).toContainText('Waymo'); await first.focus(); await page.keyboard.press('Enter'); await expect(page.locator('h1')).toContainText('Waymo');
});
test('search with no match says so', async ({ page }) => { await page.goto('/search/?q=zzqxv'); await expect(page.locator('#status')).toContainText('Nothing found'); });
test('archive filters combine, survive a reload and can be reset', async ({ page }) => {
  await page.goto('/archive/'); const shown = page.locator('.month li:visible'); await expect(shown).toHaveCount(26);
  await page.getByRole('radio', { name: /^AI/ }).check(); await expect(shown).toHaveCount(5); await page.getByRole('radio', { name: /Profile/ }).check(); await expect(shown).toHaveCount(2); await expect(page.locator('#count')).toHaveText('2 articles');
  await page.reload(); await expect(shown).toHaveCount(2); await page.getByRole('radio', { name: /^Report/ }).check(); await page.getByRole('radio', { name: /^Progress/ }).check(); await expect(shown).toHaveCount(0); await page.getByRole('button', { name: 'Show all articles' }).click(); await expect(shown).toHaveCount(26);
});
test('front page to article and back', async ({ page }) => { await page.goto('/'); await page.getByRole('link', { name: 'The rise of physical AI' }).click(); await expect(page.locator('h1')).toHaveText('The rise of physical AI'); await page.goBack(); await expect(page.locator('h1')).toContainText('Notebook from the Valley'); });
test('front page shows each article once', async ({ page }) => { await page.goto('/'); const h = await page.locator('main a:not([aria-hidden])').evaluateAll((a) => a.map((x) => new URL((x as HTMLAnchorElement).href).pathname).filter((p) => p.length > 24 && !/topics|dossiers/.test(p))); expect(h.filter((x, i) => h.indexOf(x) !== i)).toEqual([]); expect(h).toHaveLength(26); });
test('mobile menu works with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 }); await page.goto('/about/'); const b = page.getByRole('button', { name: 'Menu' }); await b.focus(); await page.keyboard.press('Enter'); const m = page.locator('#menu'); await expect(m).toBeVisible(); await page.keyboard.press('Escape'); await expect(m).toBeHidden(); await b.click(); await m.getByRole('link', { name: 'Archive' }).click(); await expect(page).toHaveURL(/archive/);
});
test('dossier layers open one at a time', async ({ page }) => { await page.goto('/dossiers/the-systems-beneath-ai/'); await page.getByText('Cooling', { exact: true }).click(); await expect(page.locator('.strata details[open]')).toHaveCount(1); await expect(page.getByText('Cooling is a choice between water and electricity')).toBeVisible(); });
test('missing page is helpful', async ({ page }) => { const r = await page.goto('/no-such-page/'); expect(r!.status()).toBe(404); await expect(page.getByRole('link', { name: 'full archive' })).toBeVisible(); });
test('skip link is the first stop', async ({ page, browserName }) => { test.skip(browserName === 'webkit', 'Safari only tabs to links when the reader enables it'); await page.goto('/'); await page.keyboard.press('Tab'); await expect(page.locator('.skip')).toBeFocused(); });
test('reduced motion removes scroll effects', async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/the-rise-of-physical-ai/'); await expect(page.locator('.progress-line')).toBeHidden(); });
test('readable without JavaScript', async ({ browser, baseURL }) => { const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto(`${baseURL}/the-rise-of-physical-ai/`); await expect(p.locator('.prose > p').first()).toBeVisible(); await expect(p.locator('.pull')).toBeVisible(); const hidden = await p.locator('.r-img, .photo-in').evaluateAll((l) => l.filter((i) => getComputedStyle(i, '::after').content !== 'none').length); expect(hidden).toBe(0); await p.goto(`${baseURL}/archive/`); await expect(p.locator('.month li')).toHaveCount(26); await c.close(); });
