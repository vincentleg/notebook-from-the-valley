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

The topics are the files in `src/content/topics/`. A new one also needs its colours in `src/styles/tokens.css` and `scripts/plates/subjects.mjs`.

## Essays of a collection

The Conditions of Progress lives at `/essays/`. An essay is an article with five more fields: `collection`, `order`, `chapter`, `question` (shown beside the picture), `doubt` (shown at the end, under "What would change my mind"), and `step`, a word or two for the drawing.

- Drafts stay in `drafts/`, with their photographs in `drafts/photos.json` and `drafts/photos/`. Neither Git nor an ordinary build sees them.
- To read them: `npm run dev`, or `PREVIEW_DRAFTS=1 npm run build`. Drafts are marked, not indexed, and left out of the feed and the sitemap.
- To publish one: `node scripts/publish-essay.mjs <slug>`. It dates the essay today and moves it with its photographs. It refuses an essay that links to another draft. Then check, test, commit.
- Figures: `Yeses`, `Heat`, `Payback`, `Tries`, `Copies` and `Groups` are small models whose arithmetic is in `src/lib/models.ts`.

## Fields

Required: `title`, `slug`, `description`, `author`, `datePublished`, `topic`, `format`, `status`.
Optional: `eventDate` and `eventLabel` (the story date, shown first and used for ordering; `datePublished` stays the real one, see `CHRONOLOGY.md`), `eventStart`, `period`, `later`, `dateModified`, `secondaryTopics`, `tags`, `pullQuote`, `cover`, `sources`, `editorNote`, `seo`. `legacyWordPressId` and `legacyUrl` are for migrated articles only.

## Front page

Edit `src/data/home.json`. Each article appears once. Anything not placed goes to Latest, then to the archive list.

## Dossier

Copy the YAML file in `src/content/dossiers/`. Each quote must be verbatim; `npm run validate:content` checks it. Add its link to the header and footer.

A chronology uses `kinds` and `entries` instead of `strata`: see `sixteen-months-in-silicon-valley.yaml`. An entry may point to an article, which must then be listed under `articles`.

A dossier by chapters uses `photo`, `letter`, `maps` and `chapters`: see `the-california-dream.yaml`. An article belongs to one chapter only.

## Correcting an article

Edit the file, set `dateModified`, and for a factual correction add `editorNote`. Never change `slug` or `datePublished`.

A push is public at once: the repository can be read by anyone.

## Pictures, charts and revisions

- **Photograph:** put the file in `src/assets/photos/`, describe it in `src/data/photos.json` (credit, licence and source are required) and set `photo: its-id` in the article.
- **Figures inside an article:** use `.mdx` and the components listed in `DESIGN-SYSTEM.md`.
- **Substantial rewrite:** set `revised` and, if the title changes, `originalTitle`. Never change `datePublished` or `slug`. Put later facts inside `<Update>` and correct the date in `src/components/story/Update.astro`.

## Photograph framing

In `src/data/photos.json`, `focus` ("60% 40%") is the point kept in view when the picture is cropped, and `focusTall` replaces it on phones. `at` ([latitude, longitude]) prints the coordinates with the caption and on cards; leave it out if the place is not certain. After any change, look at the cover at 390 and 1440 pixels wide, and at `/og/<slug>.jpg`.
