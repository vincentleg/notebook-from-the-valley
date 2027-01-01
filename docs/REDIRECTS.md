# Addresses

| Old | New | Treatment |
|---|---|---|
| 26 article addresses | Unchanged | 200 |
| `/manifesto/`, `/contact/`, `/getting-started-in-silicon-valley/`, `/feed/` | Unchanged | 200 |
| `/about-2/` | `/about/` | 308 |
| `/category/article/` and its pages | `/archive/` | 308 |
| `/category/article/feed/` | `/feed/` | 308 |
| `/page/2/` and so on | `/archive/` | 308 |
| `/author/…/` | `/about/` | 308 |
| `/topics/silicon-valley/` (preview only, never on WordPress) | `/topics/entrepreneurship/` | 308 |
| `/?p=…`, WordPress short links of the 26 articles and 4 pages | The article or page | 308 |
| `/article/image11/` and similar, WordPress image pages | The article that held the image | 308 |
| `/wp-sitemap.xml`, `/sitemap.xml` | `/sitemap-index.xml` | 308 |
| `/home-2/` to `/home-7/`, `/header-2/`, `/header-3/`, `/full-width/`, `/full-width-post/` | None | 404 |
| `/tag/…`, `/image10/` and similar, `/comments/feed/`, the feed of comments of an article | None | 404 |
| `/type/audio/`, `/type/gallery/` | None | 404 |
| `/wp-content/uploads/…` | None | 404 |

Demo pages have no equivalent, so they return 404 rather than an artificial redirect to the home page. 410 would be marginally faster to drop out of search but needs a function on Vercel; not worth it.

Rules live in `vercel.json`. The local preview reads the same file, and tests confirm that each old address reaches its page in one step.
