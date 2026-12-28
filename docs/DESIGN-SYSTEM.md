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

The initial proposal (Paper, Ink, Forest, Copper, Stone) informed the ink and the green; the cream was replaced by a cooler sheet so that the topic colours could work on it. Since December 2026 there are ten: six inks were added in the same range of depth, each with a darker step (`--t-text`) for small text on its own tint.

## Type

- **Literata** (variable, optical sizes 7 to 72) for headlines and reading. Designed for long reading on screens; its display sizes are sharp enough for the masthead.
- **Overpass** for navigation and metadata. Drawn from the lettering of American road signs.

Both are SIL OFL and self-hosted. Reading: 18 to 20 px, line height 1.66, at most 41 rem, about 70 characters. No monospace: it had no job to do.

## Mark

Contours crossing a valley bend into a V. Three nested contours make the mark, which also reads as an open notebook. Files in `public/brand/`; run `node scripts/brand.mjs` after a change. Use it in ink, or in paper on a dark ground, never in a topic colour. Below 20 px use the favicon tile.

## Plates

`scripts/plates/subjects.mjs` describes each subject as geometry. `build.mjs` turns it into an elevation field, surrounds it with rolling ground, and traces the contours. The output is deterministic: no image model, no stock. An article without a plate gets open ground in its topic colour. `ground: 'ink'` gives the dark version; use it for about one in four.

Social images (`/og/…png`) are made at build time from the plate and the title. For LinkedIn or a newsletter header, use the same file or the SVG plate.

## Page compositions

Essay: centred title, plate laid across the edge of the colour field. Analysis: half and half. Profile: plate first, tall. Field note: small square plate on paper. Report: long title beside the plate, with contents in the margin. Dossier: dark, with the layered diagram.

In article bodies, series of short lines ("Engineers. Researchers. Founders.") are set close together. The pull quote is a verbatim sentence.

## Covers

Contour plates are the signature, not the rule. A cover is chosen for its subject:

- a photograph or painting for a place, a person, a machine or a moment (18 articles);
- two of those are hybrids, with survey lines drawn over the picture (`node scripts/plates/overlays.mjs`);
- a technical drawing for a mechanism (`scripts/plates/drawings.mjs`: the accelerator, the four floors);
- a contour plate when the subject is an idea (6 articles).

## Motion

One idea: **a line is traced, then the land rises to meet it.**

| Where | What happens |
|---|---|
| Titles, large quotations | Words rise one after another, once |
| Plates | Levels build up, then contours are traced, inside the SVG itself |
| Photographs | A sheet in the topic colour drops away and uncovers the picture |
| Hover | A ridge line is traced across the picture; the headline draws its own rule |
| Between sections | A hillside in the next section's colour, with its contours |
| Masthead | Front page: the nameplate scrolls away, the navigation stays and takes the colour of the section. Article: it leaves on the way down, returns on the way up carrying the title |
| Reading | A hairline with one tick per section |
| Depth | Large pictures move slightly slower than the page, survey lines slower still |
| Page to page | The plate you click becomes the plate of the article |
| Charts, timelines, map | Drawn as they come into view |

`src/lib/motion.ts` decides when, `src/styles/motion.css` and `story.css` do the moving. Scroll-linked effects are skipped by browsers that lack them. Under `prefers-reduced-motion` nothing moves; without JavaScript nothing is hidden. Never clip a lazy image itself: browsers then never load it.

## Story components

Available in any `.mdx` article without an import: `<Pull>`, `<Update>`, `<Photo id>`, `<Gallery id>`, `<Chart id>`, `<Timeline id>`, `<System />`, `<Latency />`, `<Placement />`, `<YcDeal />`, `<Healthspan />`, `<BayMap />`. Their data is in `src/data/`. Charts use one hue, start at zero and print every value and its source.

## Added in December 2026

| Component | What it does |
|---|---|
| `Journey` | Chronology of a dossier: month rail, filters by kind, map. A plain ordered list without JavaScript |
| `TexasMap` | Cameron County, from Natural Earth (`scripts/maps/regions.mjs`) |
| `Flight` | The two paths of Starship Flight 15, not to scale |
| `Rework` | Cost of one correct result, with two invented models |
| `Baseline` | One machine against three references, with invented figures |
| `Criteria` | The eight O-1A criteria, summarized from the regulation |

Invented figures are always announced as such in the caption.

### Winter extension

| Component | What it does |
|---|---|
| `Places` | United States, Hawaiʻi and Bay Area panels, each true to its own scale (`scripts/maps/regions.mjs`) |
| `CoreEarth` | Orthographic globe engraved in lines: drag, buttons or a list of places. Data loads on first use (`scripts/maps/globe.mjs`) |
| `CoreFlow`, `CoreAgents` | The method and its real status; four agents and one wrong document |
| `Wafer`, `Specs`, `TwoPhases` | Cut or whole wafer to scale; CS-3 and CS-4 with a filter; prefill and decode |
| `Islands`, `Dive` | The two islands; pressure by depth |
| `Truck` | Side view to scale, six parts to choose |
| `LongTable` | The people of the French community article, by situation and never by name |

## Front page opening, maps and DEFCON figures

**Opening.** Three compositions were built and compared on real screens: the title standing between sky and tower (kept), the bridge at blue hour (a postcard), and white fog (title unreadable at the foot). `Hero.astro` stacks the photograph, the title, a cutout of the tower from the same photograph, the fog, and the real contours of the strait. The tower stands in the space between "the" and "Valley", so those words are placed in `vw`. While scrolling, the title sinks behind the bridge. A mouse moves the layers by a few pixels. Nothing waits for JavaScript.

**Full-width report.** `Feature.astro` gives one article the width of the page. Article, photograph and line are chosen in `src/data/home.json`.

**Maps.** `Way.astro` draws one destination: a curve traced with `stroke-dasharray` and `stroke-dashoffset`, a dot, three pulses, a name. The line stays. Every place is a link to its notes in the panel, with the pointer, a finger or the keyboard (`ways-live.ts`). Captions state that the lines show neither route nor order. Draw long lines first in the list, so that their touch area does not cover a nearer town.

| Component | What it does |
|---|---|
| `Ecosystem` | Eleven organizations as an atlas, with problem, interest and open question for each |
| `HowFar` | Nine companies by the kind of public evidence available |
| `WhereItRuns` | Cloud, on-premise and edge, with the outside line cut or not |
| `Triad` | Electricity, computing and networks: six dependencies, six documented cases |
| `OnRecord` | Announcements before, at and after the conference |

Their text is in `src/data/defcon.json`. Without JavaScript every note is shown.

## California edition

Six components, styled in `src/styles/california.css`. Each is complete without JavaScript and still under reduced motion.

| Component | Data | Use |
|---|---|---|
| `<Map id>` | `maps.json`, `geo.json` | Nine local maps with numbered places and layers. Shoreline built by `scripts/maps/california.mjs` |
| `<Explore id>` | `explore.json`, `src/figures/*.svg` | Nine drawings with numbered parts, by mouse or arrow keys |
| `<PhotoLine id>` | `photolines.json` | Timelines carrying period photographs |
| `<Sides id>` | `sides.json` | Two columns of facts, without a winner |
| `<Scale id>` | `scales.json` | Lengths drawn to one scale |
| `<Fabric />` | none | Switch ports against cluster size, computed in the page |
