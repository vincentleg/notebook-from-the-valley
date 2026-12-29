# Testing

`npm test` covers the converter, the plates and a real build with a planted draft. `npm run test:e2e` starts the preview server and runs:

- every page: status, one H1, canonical, description, images decoded with alt attributes, no console errors, no third-party requests, no leftover demo text, axe WCAG 2.2 AA and best practices;
- phone accessibility with the menu open and closed;
- links, feed, sitemap, redirects, structured data, preview indexing rules;
- journeys in Chromium, Firefox and WebKit: search (six queries), filters, menu by keyboard, dossier, 404, no JavaScript, reduced motion;
- motion and figures in the three engines: everything revealed on the way down, nothing hidden or moving under reduced motion, masthead behaviour, system diagram, both calculators, gallery by keyboard, a credit under every photograph;
- layout at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px in the three engines: no overflow, nothing outside the screen, touch targets.

Against a deployment: `BASE_URL=https://… npx playwright test --project=chromium`.

## Opening to search engines, December 29, 2026 (local build)

- Browser: 365 passed (Chromium 232, Firefox 67, WebKit 66), none failed, two skipped as before.
- `tests/e2e/seo.spec.ts`: robots, title, description, social tags and structured data on every public page. It needs a build made with `PUBLIC_SITE_ENV=production`.
- Lighthouse, mobile, performance and LCP: front page 98, 2.4 s; essays 99, 2.0 s; About 100, 1.9 s; topics 100, 1.5 s; The California Dream 98, 2.3 s; Highway 1 99, 2.0 s. Desktop: 100. SEO 100 on every page measured (it was 69), accessibility and best practices 100.
- Privacy: no e-mail address, telephone number, key, draft, private file or withheld name in the site or in the history of `main`.

## Photographic edition, December 28, 2026 (local build, not published)

- Unit: 23 passed. Browser: 289 passed (Chromium 172, Firefox 59, WebKit 58), none failed. Two skipped, as before.
- New: `tests/e2e/magazine.spec.ts` covers the About page, the map zoom, the front page strip, the archive sections and the framing of covers on phones.
- One Firefox test opens nine illustrated pages. It takes 6 s alone and went past 30 s with three browsers side by side, so its limit is now 75 s.
- Content: 82 articles, 0 errors. Secrets: 0 problems. No employer or relative named.
- External links: 443 checked, no dead address found. About twenty sites refuse automated visits.

Lighthouse, one run each. Accessibility and best practices 100 everywhere, blocking time 0 to 30 ms, layout shift 0 to 0.003.

| Page | Mobile | Mobile LCP | Desktop | Desktop LCP |
|---|---|---|---|---|
| Front page | 93 | 3.2 s | 100 | 0.6 s |
| About | 99 | 2.1 s | 100 | 0.5 s |
| Bridge (full opening) | 97 | 2.6 s | 100 | 0.6 s |
| Presidio (map) | 96 | 2.7 s | 100 | 0.8 s |

These mobile times are estimated by simulation. With the slow network really applied, the front page scored 100 with an LCP of 0.9 s. Three of the four simulated times are above the 2.5 s target.

## Corrections to the California edition, December 28, 2026

- Unit: 22 passed, one of them new: no employer or relative of the author is named.
- Browser: 274 passed (Chromium 167, Firefox 54, WebKit 53). Two skipped: Safari does not tab to links by default, and the preview indexing rule, which passed on its own server.
- One test counted the notes of every figure on the bridge page and now checks both figures, since the page has two.
- Secrets: 0 problems in 518 files. Content: 82 articles, 0 errors.

## Results, 28 December 2026 (California edition, 82 articles)

- Unit: 21 passed. Browser: 268 passed (Chromium 165, Firefox 52, WebKit 51). Two skipped: Safari does not tab to links by default, and the preview indexing rule, which passed on its own server.
- `tests/e2e/california.spec.ts` covers the nine maps, the nine explorable figures and the third dossier.
- External links of the thirty articles and new figures: 157 of 172 answered on the first pass. Three dead addresses were replaced, six refuse automated visits, one timed out, and five were misread by the checker because their address contains a parenthesis.
- Lighthouse, one run each, local build: performance 100 on the archive, bridge, bay and transit pages (mobile) and on the front page (desktop). The front page on mobile gave 63 on the first run, with 2.4 s of blocking, then 100 three times in a row. Accessibility and best practices 100 throughout.

## Results, 27 December 2026 (front page, maps and DEFCON, 52 articles)

- Unit: 19 passed. Browser: 220 passed (Chromium 127, Firefox 47, WebKit 46), and one skipped by design in WebKit, where Safari does not tab to links by default. The preview indexing rule starts its own server and passed separately.

Lighthouse, default settings, headless Chrome, local build, one run each. Accessibility and best practices scored 100 on all six. Layout shift was 0.

| Page | Device | Performance | LCP | TBT | Transfer |
|---|---|---|---|---|---|
| Home | Mobile | 100 | 0.9 s | 10 ms | 413 KB |
| Home | Desktop | 100 | 0.5 s | 0 ms | 769 KB |
| Stanford DEFCON | Mobile | 100 | 1.7 s | 0 ms | 412 KB |
| Stanford DEFCON | Desktop | 100 | 0.4 s | 0 ms | 454 KB |
| Sixteen months, chronology | Mobile | 100 | 0.9 s | 60 ms | 215 KB |
| Hawaiʻi | Mobile | 99 | 1.9 s | 110 ms | 404 KB |

To run the three browsers side by side: `npm run preview`, then one `BASE_URL=http://localhost:4321 npx playwright test --project=…` per browser.

SEO scores 69 on previews, only because they ask not to be indexed.

These are laboratory figures from one computer, not field data. INP needs real visitors.

Not tested: real phones, screen readers with a person, Safari on iOS.

Contact and profile: `node --test tests/unit/contact.test.mjs` needs no network. `profile.spec.ts` replaces the function's answers, so no test sends a message. Front page, Lighthouse mobile, December 28, 2026: see `NEXT-STEPS.md`.

## Results, 28 December 2026, evening (corrections by the author)

Unit 33 passed. Chromium 176, Firefox 63, WebKit 62 passed. Content 82 articles, 0 errors. Secrets 0 problems.
Lighthouse mobile, performance and LCP: front page 98, 2.4 s (was 93, 3.2 s); About 100, 1.9 s; Contact 99, 2.0 s; the bridge 99, 2.1 s. Desktop: front page and About 100. Accessibility and best practices 100 everywhere. SEO 69 because the site still asks not to be indexed.

## Results, December 29, 2026 (The California Dream, 111 articles)

- Unit 33 passed. Browser: Chromium 213, Firefox 63, WebKit 62 passed. Two skipped, as before. One test counted articles in the archive filter and was brought up to date.
- New: `tests/e2e/dream.spec.ts` covers the dossier, its maps, the slider of the line charts, the canyon, the dilution calculator, the film that loads on request and the label on the space campus concept.
- Content: 111 articles, 0 errors. Secrets: 0 problems. No employer or relative named. No EXIF block in the photographs.
- Six widths (320, 390, 768, 1024, 1440, 1920) on 35 pages: no overflow. The contact page overflowed by 4 px at 320 and was corrected.
- External links of the new articles: 371 addresses, all answered.

Lighthouse, one run each, local build. Accessibility and best practices 100, blocking time 0 ms, layout shift 0 everywhere. SEO 69 because the site asks not to be indexed.

| Page | Mobile | Mobile LCP | Desktop | Desktop LCP |
|---|---|---|---|---|
| Front page | 98 | 2.4 s | 100 | 0.5 s |
| About | 100 | 1.9 s | 100 | 0.4 s |
| The California Dream | 98 | 2.3 s | 100 | 0.6 s |
| California’s $126 Billion Train | 99 | 2.1 s | 100 | 0.6 s |
| Friday Night Robot Fights | 99 | 2.2 s | 100 | 0.6 s |

Not tested: a real phone, a screen reader with a person.

## Essays, December 29, 2026

With the ten essays public, 121 articles:

- Unit tests: 39 passed. Chromium 228 passed and 1 skipped, Firefox 67 passed, WebKit 66 passed and 1 skipped.
- `essays.spec.ts` runs in the three engines: the ten essays at six widths, accessibility, the models at the keyboard, text-only reading, one visible date, and their presence in the feed, the sitemap, the archive and the front page.
- External addresses in the publications dated that day: 505. 504 answer; one state PDF has a certificate chain that the checker cannot verify.
- Do not run an ordinary build and a build with drafts at the same time: they share a content cache.

| Page | Mobile | Mobile LCP | Desktop |
|---|---|---|---|
| Front page | 98 | 2.4 s | 100 |
| Essays | 99 | 2.0 s | 100 |
| An essay with figures | 98 to 99 | 2.1 to 2.3 s | 100 |
| About | 100 | 1.9 s | not measured |

Accessibility 100 on all. The italic face weighs 57 KB: it is not used on the front page, where it cost 0.3 s.
