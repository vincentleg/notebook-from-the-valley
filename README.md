# Notebook from the Valley

Independent publication by Vincent Leguide on technology, infrastructure and human progress.
Static site built with Astro. The live site at notebookfromthevalley.com is still the historical WordPress until the switch described in `docs/DEPLOYMENT.md`.

## Start

```sh
nvm use            # Node 24, see .nvmrc
npm install
npm run dev        # http://localhost:4321, includes private drafts
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local site with live reload. Search needs a build. |
| `npm run build` | Static site in `dist/`, then the search index |
| `npm run preview` | Serves `dist/` with the redirects and headers of `vercel.json` |
| `npm run new:article -- "Title"` | New private draft |
| `npm run validate:content` | Editorial checks |
| `npm run check` | Types, content and plates |
| `npm run plates` | Redraws the illustrations |
| `npm run check:secrets` | Scans files before a push |
| `npm test` | Unit tests, including a real build that proves drafts stay out |
| `npm run test:e2e` | Browser tests. Needs `npx playwright install` once and a build made with `PUBLIC_SITE_ENV=production` |
| `npm run audit:wp`, `import:wp`, `verify:wp` | WordPress archive, conversion and integrity check |

## Where things are

`src/content/articles` articles · `src/data/home.json` front page · `src/content/dossiers` dossiers · `scripts/plates/subjects.mjs` illustrations · `src/styles` design · `docs` everything else · `private/` and `drafts/` never leave this computer.

Text and illustrations © Vincent Leguide. This repository is public, but no licence to reuse them is granted. Fonts: SIL Open Font License.
