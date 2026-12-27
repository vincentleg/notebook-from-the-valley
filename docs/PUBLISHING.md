# Publishing an article

1. `npm run new:article -- "The title" --topic infrastructure-energy --format essay`
   creates `drafts/the-title.md`. Git ignores that folder. Add `--mdx` only if the article needs components.
2. `npm run dev`, then open `http://localhost:4321/the-title/`.
3. Write. Fill in `description` (50 to 180 characters) and, if you like, `pullQuote`, an exact sentence from the text.
4. Illustration, one of:
   - a plate: add a subject to `scripts/plates/subjects.mjs`, then `npm run plates`;
   - a photograph: put the file in `src/assets/photos/` and fill in `cover` with `src`, `alt`, `caption`, `credit`, `licence`. The build refuses a photograph without credit and licence;
   - nothing: the article gets open ground in its topic colour.
5. Set `status: published` and the date, and move the file to `src/content/articles/`.
6. `npm run check && npm run check:secrets`, then commit and push.

The archive, topic pages, related articles, feed, sitemap, search and social image follow by themselves.

## Fields

Required: `title`, `slug`, `description`, `author`, `datePublished`, `topic`, `format`, `status`.
Optional: `dateModified`, `secondaryTopics`, `tags`, `pullQuote`, `cover`, `sources`, `editorNote`, `seo`. `legacyWordPressId` and `legacyUrl` are for migrated articles only.

## Front page

Edit `src/data/home.json`. Each article appears once. Anything not placed goes to Latest, then to the archive list.

## Dossier

Copy the YAML file in `src/content/dossiers/`. Each quote must be verbatim; `npm run validate:content` checks it. Add its link to the header and footer.

## Correcting an article

Edit the file, set `dateModified`, and for a factual correction add `editorNote`. Never change `slug` or `datePublished`.

A push is public at once: the repository can be read by anyone.
