# Testing

`npm test` covers the converter, the plates and a real build with a planted draft. `npm run test:e2e` starts the preview server and runs:

- every page: status, one H1, canonical, description, images decoded with alt attributes, no console errors, no third-party requests, no leftover demo text, axe WCAG 2.2 AA and best practices;
- phone accessibility with the menu open and closed;
- links, feed, sitemap, redirects, structured data, preview indexing rules;
- journeys in Chromium, Firefox and WebKit: search (six queries), filters, menu by keyboard, dossier, 404, no JavaScript, reduced motion;
- layout at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px in the three engines: no overflow, nothing outside the screen, touch targets.

Against a deployment: `BASE_URL=https://… npx playwright test --project=chromium`.

## Results, 27 December 2026

- Unit: 6 passed. Browser: 121 passed, 1 skipped by design (Safari does not tab to links by default).
- Same suite on the Vercel preview, Chromium: 71 passed, 1 not applicable.

Lighthouse 13.9.1, default settings, headless Chrome, local production build served by `npm run preview`, one run each:

| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT | Transfer |
|---|---|---|---|---|---|---|---|---|---|
| Home | Mobile | 100 | 100 | 100 | 100 | 0.98 s | 0 | 0 ms | 225 KB |
| Home | Desktop | 100 | 100 | 100 | 100 | 0.25 s | 0 | 0 ms | 269 KB |
| Article | Mobile | 100 | 100 | 100 | 100 | 0.90 s | 0 | 0 ms | 186 KB |
| Article | Desktop | 100 | 100 | 100 | 100 | 0.22 s | 0 | 0 ms | 186 KB |
| Archive | Mobile | 100 | 100 | 100 | 100 | 0.61 s | 0 | 0 ms | 174 KB |
| Archive | Desktop | 100 | 100 | 100 | 100 | 0.17 s | 0 | 0 ms | 174 KB |

The preview scores lower on SEO on purpose: it asks not to be indexed.

These are laboratory figures from one computer, not field data. INP needs real visitors.

Not tested: real phones, screen readers with a person, Safari on iOS.
