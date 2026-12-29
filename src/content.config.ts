import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const FORMATS = ['essay', 'analysis', 'field-note', 'profile', 'report', 'reading-list'] as const;

const articles = defineCollection({
  // drafts/ is ignored by Git. It is read by `npm run dev` and by a build that asks for it (PREVIEW_DRAFTS=1, for a protected preview), never by the ordinary build.
  loader: glob({ base: '.', pattern: ['src/content/articles/*.{md,mdx}', ...(import.meta.env.DEV || process.env.PREVIEW_DRAFTS === '1' ? ['drafts/*.{md,mdx}'] : []), ...(process.env.TEST_CONTENT_DIR ? [`${process.env.TEST_CONTENT_DIR}/*.md`] : [])], generateId: ({ data }) => String(data.slug) }),
  schema: ({ image }) => z.object({
    title: z.string().min(5).max(140),
    // The headline of the first publication, when it has been changed since.
    originalTitle: z.string().optional(),
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    description: z.string().min(50).max(180),
    author: reference('authors'),
    datePublished: z.coerce.date(),
    dateModified: z.coerce.date().optional(),
    // The story date: the day of the event, or the last day it covers. It orders the site and is shown first; datePublished stays the real one and is shown beside it.
    eventDate: z.coerce.date().optional(),
    eventStart: z.coerce.date().optional(),
    // Shown instead of a day when only a month, a season or a span is known, or when the piece looks back on one.
    // Days after the story date that the main text may name, because they were already on the calendar.
    later: z.array(z.string()).default([]),
    period: z.string().max(40).optional(),
    // The one date readers see, when it is neither the event day nor the publication: the month of the dated fact at the center of the piece, or 'stay' for what was observed all along the stay. Reasons: docs/CHRONOLOGY.md.
    dateline: z.string().regex(/^(\d{4}-\d{2}|stay)$/).optional(),
    place: z.string().max(80).optional(),
    // For a piece tied to no single event: the span it covers, in words and as an ISO 8601 interval. Shown in place of a day, so that a history of 1891 is not filed under the month it was written.
    covers: z.string().max(40).optional(),
    coverage: z.string().regex(/^\d{4}(-\d{2})?\/\d{4}(-\d{2})?$/).optional(),
    // Date of a substantial rewrite. Shown to readers; the original date never moves.
    revised: z.coerce.date().optional(),
    topic: reference('topics'),
    secondaryTopics: z.array(reference('topics')).default([]),
    format: z.enum(FORMATS),
    tags: z.array(z.string()).default([]),
    pullQuote: z.string().optional(),
    status: z.enum(['draft', 'published']),
    // A photograph from src/data/photos.json (preferred), or one described here. Without either, the article's plate is used.
    photo: z.string().optional(),
    cover: z.object({ src: image(), alt: z.string().min(10), caption: z.string().optional(), credit: z.string().min(2), licence: z.string().min(2), aiGenerated: z.boolean().default(false) }).optional(),
    sources: z.array(z.object({ title: z.string(), url: z.url(), publisher: z.string().optional() })).default([]),
    editorNote: z.string().optional(),
    // 'full' gives the cover the whole first screen, with the headline standing on it. For wide photographs only.
    opening: z.enum(['full']).optional(),
    // An essay of a collection: its place on the path, its chapter, the question it asks and what would prove it wrong.
    collection: z.enum(['conditions-of-progress']).optional(),
    order: z.number().int().positive().optional(),
    chapter: z.string().optional(),
    question: z.string().max(260).optional(),
    step: z.string().max(24).optional(),
    doubt: z.string().optional(),
    legacyWordPressId: z.number().optional(),
    legacyUrl: z.url().optional(),
    seo: z.object({ title: z.string().max(70).optional(), description: z.string().max(180).optional() }).optional(),
  }),
});
const topics = defineCollection({ loader: glob({ base: 'src/content/topics', pattern: '*.md' }), schema: z.object({ title: z.string(), short: z.string(), description: z.string(), order: z.number() }) });
const authors = defineCollection({ loader: glob({ base: 'src/content/authors', pattern: '*.md' }), schema: z.object({ name: z.string(), role: z.string(), url: z.url(), sameAs: z.array(z.url()) }) });
const pages = defineCollection({ loader: glob({ base: 'src/content/pages', pattern: '*.md' }), schema: z.object({ title: z.string(), description: z.string(), dateNote: z.string().optional() }) });
const dossiers = defineCollection({
  loader: glob({ base: 'src/content/dossiers', pattern: '*.yaml' }),
  schema: z.object({ title: z.string(), description: z.string(), intro: z.string(), articles: z.array(reference('articles')),
    // A large dossier opens on a photograph and is read by chapters. The first article of a chapter leads it.
    photo: z.string().optional(), letter: z.array(z.string()).default([]), maps: z.array(z.string()).default([]),
    chapters: z.array(z.object({ title: z.string(), line: z.string(), photo: z.string(), articles: z.array(reference('articles')).min(3) })).default([]),
    strata: z.array(z.object({ name: z.string(), link: z.string(), quote: z.string(), article: reference('articles') })).default([]),
    // A dossier is either a cross-section (strata) or a chronology (entries, each of one of the declared kinds).
    kinds: z.record(z.string(), z.string()).default({}),
    entries: z.array(z.object({ date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/), label: z.string(), title: z.string(), text: z.string(), place: z.string(), kind: z.string(), article: reference('articles').optional() })).default([]) }),
});
export const collections = { articles, topics, authors, pages, dossiers };
