# Search

- Social images are JPEG photographs (`/og/….jpg`), with `og:image:type`, dimensions and alternative text.
- Each page has its own title, description, canonical and social image. Tests check that they are unique.
- Structured data: WebSite, Organization, Article or BlogPosting, Person, ProfilePage, CollectionPage, ContactPage, BreadcrumbList.
- `/sitemap-index.xml`, `/robots.txt`, `/feed/`. Search and 404 pages are `noindex`.
- Article addresses are the historical ones, character for character.

**Indexing is off unless `PUBLIC_SITE_ENV=production`**, which is set for the Production scope in Vercel and nowhere else. Previews say `noindex` in the page and in the `X-Robots-Tag` header. They are not blocked in robots.txt, because a crawler has to read the page to see `noindex`.

## Rules

- The browser title ends with the name of the site only when the whole fits in about 65 characters. `seo.title` and `seo.description` in an article change what a search engine reads and leave the headline and the standfirst alone. They say plainly what the article is about, and name nothing that the article does not contain.
- One author entity, `/about/#vincent-leguide`, and one publisher, `/#publication`, on every page (`src/lib/author.ts`). Article and BlogPosting are used. NewsArticle is not: the pieces are essays, analyses and field notes.
- Only confirmed roles appear in the structured data. Nothing there may be missing from the About page.
- `src/data/subjects.json` holds the reading lists by subject shown on `/topics/`. The build fails if an article in it does not exist.
- AI search engines need nothing special: Google says so, and robots.txt lets every crawler in, including `OAI-SearchBot`. Whether to refuse `GPTBot`, which collects for training, is a separate choice of the author.

## Where the publication can earn attention

AI infrastructure, edge and on-premise AI, cooling and sustainable data centers: that is where the author's experience is rare. The most useful next pieces are first-hand and specific, with sources: an immersion-cooling explainer, what a rack of GPUs needs, heat recovery in practice, Europe and the US compared. Several existing profiles (NVIDIA, Altman, YC) compete with thousands of similar pages and will not rank on their own.

No pages exist only for keywords.

Dates: `datePublished` and `pubDate` are always real. The story date is declared separately; see `CHRONOLOGY.md`.
