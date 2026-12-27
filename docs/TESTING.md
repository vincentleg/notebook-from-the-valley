# Testing

`npm test` covers the converter, the plates and a real build with a planted draft. `npm run test:e2e` starts the preview server and runs:

- every page: status, one H1, canonical, description, images decoded with alt attributes, no console errors, no third-party requests, no leftover demo text, axe WCAG 2.2 AA and best practices;
- phone accessibility with the menu open and closed;
- links, feed, sitemap, redirects, structured data, preview indexing rules;
- journeys in Chromium, Firefox and WebKit: search (six queries), filters, menu by keyboard, dossier, 404, no JavaScript, reduced motion;
- motion and figures in the three engines: everything revealed on the way down, nothing hidden or moving under reduced motion, masthead behaviour, system diagram, both calculators, gallery by keyboard, a credit under every photograph;
- layout at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px in the three engines: no overflow, nothing outside the screen, touch targets.

Against a deployment: `BASE_URL=https://… npx playwright test --project=chromium`.

## Results, 27 December 2026 (winter edition, 46 articles)

- Unit: 12 passed. Browser: 191 passed, 1 skipped by design (Safari does not tab to links by default).

Lighthouse, default settings, headless Chrome, local build, one run each. Accessibility and best practices scored 100 on all nine; performance scored 100 on eight and 99 on the analysis.

| Page | Device | LCP | TBT | Transfer |
|---|---|---|---|---|
| Home | Mobile | 1.2 s | 50 ms | 382 KB |
| Home | Desktop | 0.3 s | 0 ms | 508 KB |
| Dossier, sixteen months | Mobile | 0.8 s | 0 ms | 202 KB |
| Dossier, sixteen months | Desktop | 0.2 s | 0 ms | 202 KB |
| Starship report | Mobile | 1.1 s | 0 ms | 260 KB |
| Starship report | Desktop | 0.3 s | 0 ms | 321 KB |
| Archive | Mobile | 0.8 s | 0 ms | 182 KB |
| Archive | Desktop | 0.2 s | 0 ms | 182 KB |
| GPT-6 analysis | Mobile | 1.1 s | not recorded | not recorded |

Layout shift was 0 on the eight pages where it was recorded. SEO scores 66 to 69 on previews, only because they ask not to be indexed.

These are laboratory figures from one computer, not field data. INP needs real visitors.

Not tested: real phones, screen readers with a person, Safari on iOS.
