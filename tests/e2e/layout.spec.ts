import { test, expect } from '@playwright/test';
const PATHS = ['/', '/stanford-defcon-technology-and-national-security/', '/core-virtual-earth/', '/cerebras-supernova-the-race-to-make-ai-think-faster/', '/hawaii-below-the-surface-beyond-the-mainland/', '/gilroy-rodeo-the-other-california/', '/monster-jam-oakland-the-engineers-behind-the-spectacle/', '/between-two-countries-the-french-community-in-california/', '/archive/', '/search/?q=energy', '/topics/', '/topics/entrepreneurship/', '/dossiers/the-systems-beneath-ai/', '/dossiers/sixteen-months-in-silicon-valley/', '/starship-flight-15-from-south-texas/', '/the-o-1-visa-earning-the-right-to-return/', '/brownsville-the-other-side-of-the-space-revolution/', '/from-gpt-6-astra-to-gpt-6-3-the-changing-economics-of-ai-work/', '/about/', '/the-people-who-build-civilization-rarely-become-famous/', '/fei-fei-li-the-godmother-of-ai/', '/cloud-edge-and-the-new-geography-of-intelligence/', '/the-invisible-university-of-silicon-valley/', '/y-combinator-silicon-valleys-ultimate-startup-stamp-of-approval/', '/we-are-living-through-the-second-age-of-engineering/', '/the-rise-of-physical-ai/', '/why-infrastructure-is-becoming-the-most-important-technology-sector-of-the-ai-era/', '/waymo-the-first-time-i-felt-like-i-was-living-in-the-future/', '/what-nvidia-gtc-ces-google-i-o-and-dell-technologies-world-reveal-about-the-next-decade-of-computing/'];
for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) test(`layout at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  for (const p of PATHS) {
    await page.goto(p); await page.evaluate(() => document.fonts.ready);
    // Leaving while the search worker is still loading crashes Playwright's WebKit inspector (not the page), so wait for the results.
    if (p.startsWith('/search/')) await expect(page.locator('#status')).toContainText('result');
    const r = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth,
      clipped: [...document.querySelectorAll('h1,h2,h3,p,li,a:not(.way, .tri, .eco-pt),summary,.way text,.eco-pt text')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && !e.closest('.pl-insets,.strip,.skip,.vh,.g-strip,.brand-mini,.edge') && (b.right > innerWidth + 1 || b.left < -1); }).map((e) => e.textContent!.trim().slice(0, 40)),
      small: innerWidth < 700 ? [...document.querySelectorAll('button,summary,.nav a,.site-foot nav a,.filters label')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && b.height < 40; }).map((e) => `${e.textContent!.trim()} ${Math.round(e.getBoundingClientRect().height)}`) : [] }));
    expect(r, p).toEqual({ over: 0, clipped: [], small: [] });
  }
});
