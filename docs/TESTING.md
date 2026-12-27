# Testing

`npm test` covers the converter, the plates and a real build with a planted draft. `npm run test:e2e` starts the preview server and runs:

- every page: status, one H1, canonical, description, images decoded with alt attributes, no console errors, no third-party requests, no leftover demo text, axe WCAG 2.2 AA and best practices;
- phone accessibility with the menu open and closed;
- links, feed, sitemap, redirects, structured data, preview indexing rules;
- journeys in Chromium, Firefox and WebKit: search (six queries), filters, menu by keyboard, dossier, 404, no JavaScript, reduced motion;
- motion and figures in the three engines: everything revealed on the way down, nothing hidden or moving under reduced motion, masthead behaviour, system diagram, both calculators, gallery by keyboard, a credit under every photograph;
- layout at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px in the three engines: no overflow, nothing outside the screen, touch targets.

Against a deployment: `BASE_URL=https://… npx playwright test --project=chromium`.

## Results, 27 December 2026 (second version)

- Unit: 9 passed. Browser: 151 passed, 1 skipped by design (Safari does not tab to links by default).

Lighthouse, default settings, headless Chrome, local build served by `npm run preview`, one run each. Performance, accessibility and best practices scored 100 on all eight.

| Page | Device | LCP | CLS | TBT | Transfer |
|---|---|---|---|---|---|
| Home | Mobile | 1.58 s | 0 | 38 ms | 385 KB |
| Home | Desktop | 0.36 s | 0 | 0 ms | 484 KB |
| Physical AI | Mobile | 1.58 s | <0.001 | 9 ms | 247 KB |
| Physical AI | Desktop | 0.37 s | <0.001 | 0 ms | 247 KB |
| Why infrastructure | Mobile | 1.28 s | <0.001 | 0 ms | 224 KB |
| Why infrastructure | Desktop | 0.32 s | <0.001 | 0 ms | 224 KB |
| Second age of engineering | Mobile | 1.28 s | <0.001 | 0 ms | 763 KB |
| Second age of engineering | Desktop | 0.36 s | <0.001 | 0 ms | 648 KB |

SEO scores 69 on previews because they ask not to be indexed. The same pages built with `PUBLIC_SITE_ENV=production` score 100 (home and Physical AI measured).

Photographs and motion have a cost: the first version of the home page loaded in 0.98 s on mobile, with 225 KB.

These are laboratory figures from one computer, not field data. INP needs real visitors.

Not tested: real phones, screen readers with a person, Safari on iOS.
