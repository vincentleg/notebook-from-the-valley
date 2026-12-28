import { test, expect } from '@playwright/test';

test('about: the timeline filters by kind, and one field is open at a time', async ({ page }) => {
  await page.goto('/about/'); const li = page.locator('.ab-path ol > li'), total = await li.count(); expect(total).toBe(12);
  const second = page.locator('.ab-path .chips input').nth(1), kind = (await second.getAttribute('value'))!; await second.check({ force: true });
  const expected = await page.locator(`.ab-path ol > li[data-k="${kind}"]`).count(); expect(expected).toBeLessThan(total); await expect(page.locator('.ab-path ol > li:visible')).toHaveCount(expected);
  await page.locator('.ab-path .chips input').first().check({ force: true }); await expect(page.locator('.ab-path ol > li:visible')).toHaveCount(total);
  const f = page.locator('.ab-core details'); await expect(f.first()).toHaveAttribute('open', ''); await f.nth(2).locator('summary').focus(); await page.keyboard.press('Enter');
  await expect(f.nth(2)).toHaveAttribute('open', ''); await expect(page.locator('.ab-core details[open]')).toHaveCount(1);
  await expect(page.locator('a.ab-folio')).toHaveAttribute('href', /^https:\/\/(www\.)?vincentleguide\.com/);
});
test('maps: a closer look at one place, then the whole map again', async ({ page }) => {
  await page.goto('/how-an-army-base-became-a-public-park/'); const map = page.locator('.atlas').first(), svg = map.locator('.at-stage svg'), whole = (await svg.getAttribute('viewBox'))!, go = map.locator('.at-go').first(), out = map.locator('.at-out');
  await expect(out).toBeHidden(); await go.focus(); await page.keyboard.press('Enter'); await expect(go).toHaveAttribute('aria-pressed', 'true'); await expect(out).toBeVisible(); await expect(svg).not.toHaveAttribute('viewBox', whole);
  await out.click(); await expect(out).toBeHidden(); await expect(go).toHaveAttribute('aria-pressed', 'false'); await expect.poll(async () => (await svg.getAttribute('viewBox'))!.split(' ').map(Number)).toEqual(whole.split(' ').map(Number));
});
test('front page: the California strip moves with its buttons and stops at both ends', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/'); const s = page.locator('.strip'), b = page.locator('.sh-nav button'); await s.scrollIntoViewIfNeeded();
  await expect(b.first()).toBeDisabled(); await b.last().click(); await expect.poll(() => s.evaluate((e) => e.scrollLeft)).toBeGreaterThan(50); await expect(b.first()).toBeEnabled();
  await s.evaluate((e) => e.scrollTo({ left: e.scrollWidth, behavior: 'instant' })); await expect(b.last()).toBeDisabled();
});
test('archive: months, then the whole stay, then histories, with no empty section', async ({ page }) => {
  await page.goto('/archive/'); const h = await page.locator('.month > h2').allInnerTexts(); expect(h.slice(-2)).toEqual(['Across the whole stay', 'Histories and background']);
  expect(await page.locator('.month').evaluateAll((l) => l.filter((s) => !s.querySelector('li')).length)).toBe(0);
});
test('covers: the photograph keeps its subject in view on a phone and names its place', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/across-the-bridge-a-different-california/');
  const img = page.locator('.story-plate img'); await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(390); expect(await img.evaluate((i) => getComputedStyle(i).objectPosition)).toBe('40% 50%');
  await expect(page.locator('.story-plate figcaption .at')).toHaveText(/37°50′\sN, 122°29′\sW/);
});
