# Testing

`npm test` covers the converter, the plates and a real build with a planted draft. `npm run test:e2e` starts the preview server and runs:

- every page: status, one H1, canonical, description, images decoded with alt attributes, no console errors, no third-party requests, no leftover demo text, axe WCAG 2.2 AA and best practices;
- phone accessibility with the menu open and closed;
- links, feed, sitemap, redirects, structured data, preview indexing rules;
- journeys in Chromium, Firefox and WebKit: search (six queries), filters, menu by keyboard, dossier, 404, no JavaScript, reduced motion;
- motion and figures in the three engines: everything revealed on the way down, nothing hidden or moving under reduced motion, masthead behaviour, system diagram, both calculators, gallery by keyboard, a credit under every photograph;
- layout at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px in the three engines: no overflow, nothing outside the screen, touch targets.

Against a deployment: `BASE_URL=https://… npx playwright test --project=chromium`.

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
