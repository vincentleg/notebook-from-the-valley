import { test, expect } from '@playwright/test';
// The California Dream: the dossier, its map, and the figures made for the new articles.
const DOSSIER = '/dossiers/the-california-dream/';
test('dossier: reachable from the front page, five chapters, every article listed once', async ({ page }) => {
  await page.goto('/'); await page.locator('main a[href="/dossiers/the-california-dream/"]').first().click(); await expect(page.locator('h1')).toContainText('The California Dream');
  await expect(page.locator('.dr-ch')).toHaveCount(5); await expect(page.locator('.dr-letter nav li')).toHaveCount(5);
  const h = await page.locator('.dr-ch a:not([aria-hidden])').evaluateAll((a) => a.map((x) => new URL((x as HTMLAnchorElement).href).pathname).filter((p) => p.length > 14 && !/topics|dossiers|wiki/.test(p))); expect(new Set(h).size).toBe(h.length); expect(h.length).toBeGreaterThan(35);
});
test('dossier map: three kinds of places, told apart and explained', async ({ page }) => {
  await page.goto(DOSSIER); const m = page.locator('.atlas').nth(1); await expect(m.locator('.at-key li')).toHaveCount(3); for (const k of ['visited', 'documented', 'historical']) expect(await m.locator(`.at-spot.is-${k}`).count(), k).toBeGreaterThan(0); await expect(m.locator('figcaption')).toContainText('itinerar');
});
test('lines: the slider reads the values, and the table holds them without it', async ({ page }) => {
  await page.goto('/the-ai-boom-is-coming-for-san-franciscos-rent/'); const f = page.locator('.lines'), i = f.locator('input'), p = f.locator('.li-read p'); await i.focus(); await page.keyboard.press('End'); await expect(p).toContainText('$4,824'); await page.keyboard.press('Home'); await expect(p).toContainText('2015'); expect(await f.locator('tbody tr').count()).toBe(12);
});
test('canyon: the slider goes down with the sea floor', async ({ page }) => {
  await page.goto('/monterey-and-the-world-beneath-the-pacific/'); const c = page.locator('.canyon'), i = c.locator('input'); await i.focus(); await page.keyboard.press('End'); await expect(c.locator('p[aria-live]')).toContainText(/3,\d{3} m down/);
});
test('dilution: more sold, less kept', async ({ page }) => {
  await page.goto('/raising-money-for-core-the-world-behind-the-application-forms/'); const d = page.locator('.dilute'), each = d.locator('[data-o=each]'); await expect(each).toHaveText('29.3%'); await d.locator('input').first().focus(); await page.keyboard.press('End'); await expect(each).toHaveText('22.8%'); await expect(d.locator('.di-say')).toContainText('no longer'); await expect(d.locator('figcaption')).toContainText('invented');
});
test('film: nothing is asked of YouTube before the button is pressed', async ({ page }) => {
  const asked: string[] = []; page.on('request', (r) => { if (/youtube|ytimg/.test(r.url())) asked.push(r.url()); }); await page.route(/youtube/, (r) => r.abort());
  await page.goto('/friday-night-robot-fights-in-san-francisco/'); await page.locator('.film').scrollIntoViewIfNeeded(); expect(asked).toEqual([]); await expect(page.locator('.film iframe')).toHaveCount(0); await page.getByRole('button', { name: 'Play the film here' }).click(); await expect(page.locator('.film iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/ZK9EFCzkgoQ/);
});
test('the space campus says that it is a concept', async ({ page }) => {
  await page.goto('/could-starfleet-become-real-in-san-francisco/'); const x = page.locator('.ex-space-campus'); await expect(x).toContainText('No such project has been approved'); await expect(x.locator('figcaption')).toContainText('Conceptual illustration');
});
