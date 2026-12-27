# Design system: The Field Atlas

## Three directions considered

1. **Field notebook.** Cream paper, copper accent, literary serif, monospaced captions. Warm, but it is now the default look of independent publications (Works in Progress owns the best version) and says little about infrastructure.
2. **Technical section.** Engineering drawings, dark ground, cutaways. Strong for data centers, wrong for Apple Park or longevity.
3. **Survey sheet (chosen).** Every subject is surveyed as if it were terrain and drawn in contour lines. It joins the Valley, the field and the atlas in one idea, can draw anything from a chip to a crescent moon, and is recognisable without the name.

## What the benchmark showed

Seen on 27 December 2026: Works in Progress, MIT Technology Review, Wired, Quanta, Noema, The New Atlantis, Stratechery, Not Boring, a16z, The Verge, Our World in Data, The Pudding, Emergence. The Economist blocked the visit. Taken as principles, not forms: one dominant story (Noema, Quanta), strong display serif against plain sans (New Atlantis), topics as navigation (Our World in Data). Avoided: overlays on arrival, present on most of them.

## Colour

Inks follow the colour code of US topographic maps, so colour carries meaning.

| Token | Value | On maps | Here |
|---|---|---|---|
| `--wood` | #DCE6D0 | Woodland | Masthead and footer: the brand colour |
| `--brown` | #8A4B1C | Contours | Silicon Valley & Entrepreneurship |
| `--red` | #B3261E | Major roads, built works | Infrastructure & Energy |
| `--purple` | #6B3A82 | Revisions not yet field-checked | AI & Emerging Technology |
| `--blue` | #1B6286 | Water | Civilization & Progress |
| `--ink` / `--paper` | #16201C / #F6F7F2 | | Text and page |

The initial proposal (Paper, Ink, Forest, Copper, Stone) informed the ink and the green; the cream was replaced by a cooler sheet so that four topic colours could work on it.

## Type

- **Literata** (variable, optical sizes 7 to 72) for headlines and reading. Designed for long reading on screens; its display sizes are sharp enough for the masthead.
- **Overpass** for navigation and metadata. Drawn from the lettering of American road signs.

Both are SIL OFL and self-hosted. Reading: 18 to 20 px, line height 1.66, at most 41 rem, about 70 characters. No monospace: it had no job to do.

## Mark

Contours crossing a valley bend into a V. Three nested contours make the mark, which also reads as an open notebook. Files in `public/brand/`; run `node scripts/brand.mjs` after a change. Use it in ink, or in paper on a dark ground, never in a topic colour. Below 20 px use the favicon tile.

## Plates

`scripts/plates/subjects.mjs` describes each subject as geometry. `build.mjs` turns it into an elevation field, surrounds it with rolling ground, and traces the contours. The output is deterministic: no AI, no stock. An article without a plate gets open ground in its topic colour. `ground: 'ink'` gives the dark version; use it for about one in four.

Social images (`/og/…png`) are made at build time from the plate and the title. For LinkedIn or a newsletter header, use the same file or the SVG plate.

## Page compositions

Essay: centred title, plate laid across the edge of the colour field. Analysis: half and half. Profile: plate first, tall. Field note: small square plate on paper. Report: long title beside the plate, with contents in the margin. Dossier: dark, with the layered diagram.

In article bodies, series of short lines ("Engineers. Researchers. Founders.") are set close together. The pull quote is a verbatim sentence.

## Motion

Three effects: the plate you click becomes the plate of the article (View Transitions), a reading line at the top of articles, and the layers of the dossier diagram settling as they enter. All CSS apart from a few lines, all off under `prefers-reduced-motion`, none needed to read.
