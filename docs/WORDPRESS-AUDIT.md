# Audit of the WordPress site, 27 December 2026

All figures were recomputed from the public REST API and pages on that date. Raw responses are in `private/` (not in Git).

## Confirmed

| | |
|---|---|
| Articles | 26, 19,233 words including two stray demo captions |
| Pages | 14, of which 10 are theme demonstrations |
| Media | 45: 44 JPEG, 1 PNG. All 45 have empty alt text |
| Categories / tags | 1 (Article) / 44, none in use |
| Theme and plugins | Loren, Elementor 4.4.1, WPForms, WordPress 7.0.9, PHP 8.3 |
| Hosting | Hostinger with its CDN. HTTPS by Let's Encrypt, valid to 23 February 2027 |
| Redirects | http to https, and www to the bare domain |

## Metadata

`lang="fr-FR"` on English content. No meta description, no Open Graph, no structured data. Titles use "Notebook from the valley" with a lower-case v. Canonicals are present on articles, not on the home page.

## Personal data exposed (still live)

- The RSS feed gives a personal e-mail address as the author of every item.
- The author archive URL, listed in the public sitemap, contains the same address in another form.

Both can be fixed in WordPress today: Users, Profile, change the public display name; the author slug needs a plugin or a database edit.

## Content faults

- About opens with a French drafting sentence and says the author is based in Silicon Valley.
- "Cloud, edge…" has placeholder text as its excerpt. The article itself is intact.
- "The people who build civilization…" and "Luma…" end with a demo gallery whose images no longer exist.
- The four-conferences article has two H1s, two reading times, and a closing sentence marked as a heading.
- Seven articles contain an empty heading.
- Seven links carry `utm_source=chatgpt.com`.

## Media

43 of the 45 files are 1168 × 784 JPEGs. On visual inspection these, and the 1920 × 1080 crop of one of them, appear AI-generated: garbled lettering, impossible buildings, a baseball field with a basketball court. The files carry no provenance metadata, so this is a judgement, not a proof. The one file that is plainly a photograph shows Google I/O with the author's own badge. `image22.jpg` and `image22-1.jpg` are identical.

## Dates: needs the author's attention

Nine articles (WordPress IDs 504 to 553) carry dates from 8 January to 30 May 2026, but their IDs and lead images all sit around 5 June 2026. WordPress assigns IDs in order, which suggests they were entered in June with earlier dates. Internal evidence points the same way in places:

- "The rise of physical AI", dated 27 January, mentions an event on 14 May 2026.
- The four-conferences article, dated 3 April, reports on Google I/O 2026 and links to a page dated 28 May.
- Several articles dated January to April speak of "nearly a year" in California. The move was in August 2025.

No date was changed. Each article shows its original date and, at the end, its last update as recorded by WordPress.

## Not measured

Search rankings, traffic and Search Console data are not public. No Lighthouse run was made on the WordPress site.
