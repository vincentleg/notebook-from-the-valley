# Architecture

## Astro or Next.js

The site is text, pictures and links. Astro sends plain HTML with no framework in the browser and has typed content collections built in. Next.js would add a React runtime and server features that nothing here uses. It would become the better choice only with accounts, comments or personalised pages. **Astro 7, static output.**

## Flow

`src/content` → schema (`src/content.config.ts`) → `published()` in `src/lib/content.ts` → pages, archive, topics, related articles, feed, sitemap, search and social images. `published()` is the only gate: a draft cannot pass it in a build.

JavaScript in the browser: page-transition helper, copy link, archive filters, search. Everything else works without it.

## Dependencies

Runtime: astro, mdx, sitemap, rss, sharp, satori (text in social images), fontsource (fonts). Development: pagefind, playwright, axe, turndown, node-html-parser, yaml, d3-contour.
`node-html-parser` is also used at build time, by `src/lib/html.ts`.

`npm audit` reports advisories (up to high) in `css-what` and `domutils`, reached through `svgo` inside Astro. They concern hostile CSS or HTML input at build time. The only input here is our own, and nothing of it ships to readers. The offered "fix" is a downgrade to Astro 5, so it was not applied. Check again at each Astro update.

## Constraints

- Node 24 (Astro 7 needs 22.23 or later).
- Smart punctuation is off: the author's punctuation is not rewritten.
- `@fontsource/*` 5.x is pinned because version 6 no longer ships WOFF, which satori needs.
- Search results exist only after a build.
