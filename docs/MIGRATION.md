# Migration from WordPress

`npm run audit:wp` archives the public API, pages and media in `private/`, and writes the inventory. `npm run import:wp` converts. `npm run verify:wp` compares.

**Result: 26 of 26 bodies identical, 19,203 words.** The check compares the full visible text of each WordPress body with the first versions kept in `docs/originals/`, in order, and the number of links. The 30 words of difference with the audit are the repeated title, the reading time and the two demo captions, all listed in `EDITORIAL-CHANGES.md`.

The importer writes to `docs/originals/` and never touches the edited articles in `src/content/articles/`. It can be run again: it keeps a checksum of what it wrote (`src/data/import-ledger.json`) and leaves alone any file edited since. `--force` overrides this and discards edits.

Pages: Manifesto and Getting Started were converted once and are now edited by hand. About was rewritten. The ten demo pages are archived only.

Nothing in the build contacts WordPress. Scripts, forms and embeds in the source are removed, never executed. If an unknown element appears, the importer reports `UNHANDLED element`.

A public API does not include drafts, revisions or private notes. Before the old hosting ends, export a WXR file (Tools, Export) and a full Hostinger backup, and keep both in `private/`.
