# Next steps

State on December 28, 2026: 82 articles, new front page, new About page, story dates corrected, portfolio link in the footer. What the last session did not finish:

1. **Editorial pass.** The final read-through of the 82 articles has not been done. Look for repeated openings and endings, forced conclusions, systematic oppositions, promotional words. Leave good articles alone. The manifesto (June 2026) is also more emphatic than the rest.
2. **Visual review.** Scroll-driven effects work again since `cssTarget` was set in `astro.config.mjs` (the minifier used to break them all). They were therefore never reviewed everywhere: check covers, full-width photographs, section edges and dossiers on desktop, tablet and phone, Safari included.
3. **Performance.** Run Lighthouse, mobile and desktop, on the front page, About, an article with a full opening and one with a map. Targets: performance 95 or more, LCP under 2.5 s, CLS under 0.1, INP under 200 ms.
4. **Unused CSS.** Rules for the former front page (`.focus`, `.field-in`, `.prof-in`, `.quote-card`, `.feature`, `.pager`) can go from `global.css`, `motion.css` and `hero.css`.
5. **Tests to add.** About page (timeline filter, fields, portfolio link), map zoom and note, front page strip, archive sections for the whole stay and for histories.
6. **Documentation.** Bring DESIGN-SYSTEM, EDITORIAL-CHANGES, CHRONOLOGY, SEO, TESTING and MEDIA-RIGHTS (author portrait) up to date with this version.
7. **External links.** Some sites refuse automated checks; open those by hand.
