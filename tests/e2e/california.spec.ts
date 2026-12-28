import { expect, test } from '@playwright/test';
// The California edition: maps, figures one can explore, picture timelines, and the third dossier.
const FIGURES = ['when-a-software-company-needs-a-physical-machine', 'what-an-immersion-tank-taught-me-about-ai', 'how-do-you-actually-build-an-ai-factory', 'the-bridge-everyone-photographs-but-few-understand', 'building-a-city-that-will-shake-again', 'what-californias-vineyards-can-teach-silicon-valley', 'the-engineers-who-want-hardware-to-be-open', 'the-port-that-makes-the-valley-possible', 'a-hackathon-in-walt-disneys-museum'];
const MAPS = ['silicon-valley-without-a-car', 'across-the-bridge-a-different-california', 'why-silicon-valley-is-called-silicon-valley', 'nasa-in-the-middle-of-silicon-valley', 'the-port-that-makes-the-valley-possible', 'the-other-silicon-valley', 'building-a-city-that-will-shake-again', 'the-bay-is-the-valleys-largest-piece-of-infrastructure', 'how-an-army-base-became-a-public-park'];
test('every figure to explore answers the mouse and the keyboard', async ({ page }) => {
  test.setTimeout(75_000); // Nine illustrated pages in one test: Firefox needs more than 30 s when three browsers run side by side.
  for (const f of FIGURES) { await page.goto(`/${f}/`); const x = page.locator('.explore').first(), notes = x.locator('.ex-notes li'), n = await notes.count(); expect(n, f).toBeGreaterThan(3); await expect(x.locator('.ex-spot')).toHaveCount(n); await expect(x.locator('.ex-notes li:visible')).toHaveCount(1);
    await x.locator('.chips label').nth(1).click(); await expect(notes.nth(1)).toBeVisible(); await expect(notes.nth(0)).toBeHidden(); await x.locator('.chips input').nth(1).focus(); await page.keyboard.press('ArrowRight'); await expect(notes.nth(2)).toBeVisible(); await expect(x.locator('.ex-spot.on')).toHaveCount(1); }
});
test('every map names its places and its source, and its filters keep the list readable', async ({ page }) => {
  for (const f of MAPS) { await page.goto(`/${f}/`); const m = page.locator('.atlas').first(); await expect(m.locator('svg').first()).toBeVisible(); expect(await m.locator('li').count(), f).toBeGreaterThan(2); await expect(m.locator('figcaption')).not.toBeEmpty(); const chips = m.locator('.chips label'); if (await chips.count()) { await chips.nth(1).click(); await expect(m.locator('.chips input').nth(1)).toBeChecked(); expect(await m.locator('li:visible').count(), f).toBeGreaterThan(0); } }
});
test('figures are complete without JavaScript', async ({ browser, baseURL }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto(`${baseURL}/the-bridge-everyone-photographs-but-few-understand/`); await expect(p.locator('.ex-bridge .ex-notes li:visible')).toHaveCount(8); await expect(p.locator('.ex-deck .ex-notes li:visible')).toHaveCount(6); await expect(p.locator('.explore .chips')).toHaveCount(2); await expect(p.locator('.explore .chips:visible')).toHaveCount(0); await c.close();
});
test('the third dossier is reachable from the front page and quotes its articles', async ({ page }) => {
  await page.goto('/'); await page.getByRole('link', { name: 'The ground under Silicon Valley, a dossier' }).click(); await expect(page.locator('h1')).toContainText('The ground'); await expect(page.locator('.reading li')).toHaveCount(12);
});
test('both new topics list their articles', async ({ page }) => {
  for (const t of ['california', 'science-research']) { await page.goto(`/topics/${t}/`); expect(await page.locator('main article, main .card, main li').count(), t).toBeGreaterThan(3); }
});
test('the sizing table recalculates when the number of racks changes', async ({ page }) => {
  await page.goto('/how-do-you-actually-build-an-ai-factory/'); const s = page.locator('.sizer'), cell = s.locator('tbody tr').nth(2).locator('td').nth(1); await expect(cell).toHaveText('78 MW'); await s.locator('input').focus(); await page.keyboard.press('End'); await expect(cell).toHaveText('312 MW'); await expect(s.locator('output')).toHaveText('2,000');
});
test('the shore and the deck open on their first part', async ({ page }) => {
  for (const [f, id, n] of [['the-bay-is-the-valleys-largest-piece-of-infrastructure', 'shore', 8], ['the-bridge-everyone-photographs-but-few-understand', 'deck', 6]] as const) { await page.goto(`/${f}/`); const x = page.locator(`.ex-${id}`); await expect(x.locator('.ex-spot')).toHaveCount(n); await x.locator('.chips label').last().click(); await expect(x.locator('.ex-notes li').last()).toBeVisible(); await expect(x.locator('.ex-notes li').first()).toBeHidden(); }
});
