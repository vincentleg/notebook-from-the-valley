# Search

- Social images are JPEG photographs (`/og/….jpg`), with `og:image:type`, dimensions and alternative text.
- Each page has its own title, description, canonical and social image. Tests check that they are unique.
- Structured data: WebSite, Article or BlogPosting, Person, ProfilePage, BreadcrumbList.
- `/sitemap-index.xml`, `/robots.txt`, `/feed/`. Search and 404 pages are `noindex`.
- Article addresses are the historical ones, character for character.

**Indexing is off unless `PUBLIC_SITE_ENV=production`.** Without it every page says `noindex`. In addition, any `*.vercel.app` host sends `X-Robots-Tag: noindex`. Previews are not blocked in robots.txt, because a crawler has to read the page to see `noindex`.

## Where the publication can earn attention

AI infrastructure, edge and on-premise AI, cooling and sustainable data centers: that is where the author's experience is rare. The most useful next pieces are first-hand and specific, with sources: an immersion-cooling explainer, what a rack of GPUs needs, heat recovery in practice, Europe and the US compared. Several existing profiles (NVIDIA, Altman, YC) compete with thousands of similar pages and will not rank on their own.

No pages exist only for keywords.

Dates: `datePublished` and `pubDate` are always real. The story date is declared separately; see `CHRONOLOGY.md`.
