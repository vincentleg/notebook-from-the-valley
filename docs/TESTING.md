# Testing

`npm test` covers the converter, the plates and a real build with a planted draft. `npm run test:e2e` starts the preview server and runs:

- every page: status, one H1, canonical, description, images decoded with alt attributes, no console errors, no third-party requests, no leftover demo text, axe WCAG 2.2 AA and best practices;
- phone accessibility with the menu open and closed;
- links, feed, sitemap, redirects, structured data, preview indexing rules;
- journeys in Chromium, Firefox and WebKit: search (six queries), filters, menu by keyboard, dossier, 404, no JavaScript, reduced motion;
- motion and figures in the three engines: everything revealed on the way down, nothing hidden or moving under reduced motion, masthead behaviour, system diagram, both calculators, gallery by keyboard, a credit under every photograph;
- layout at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px in the three engines: no overflow, nothing outside the screen, touch targets.

Against a deployment: `BASE_URL=https://… npx playwright test --project=chromium`.

## Results, 27 December 2026 (winter edition, 46 articles, after review)

- Unit: 15 passed. Browser: 194 passed, 1 skipped by design (Safari does not tab to links by default).

Lighthouse, default settings, headless Chrome, local build, one run each. Performance, accessibility and best practices scored 100 on all seven. Layout shift was 0.

| Page | Device | LCP | TBT | Transfer |
|---|---|---|---|---|
| Home | Mobile | 1.2 s | 20 ms | 382 KB |
| Home | Desktop | 0.3 s | 0 ms | 509 KB |
| Sixteen months, article | Mobile | 1.1 s | 0 ms | 203 KB |
| Sixteen months, article | Desktop | 0.3 s | 0 ms | 217 KB |
| Starship report | Mobile | 1.5 s | 0 ms | 261 KB |
| O-1 analysis | Mobile | 1.0 s | 10 ms | 194 KB |
| Sixteen months, chronology | Mobile | 0.8 s | 10 ms | 203 KB |

SEO scores 69 on previews, only because they ask not to be indexed.

These are laboratory figures from one computer, not field data. INP needs real visitors.

Not tested: real phones, screen readers with a person, Safari on iOS.
