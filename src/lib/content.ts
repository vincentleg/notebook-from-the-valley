import { getCollection, type CollectionEntry } from 'astro:content';
import { subjects, inks } from '../../scripts/plates/subjects.mjs';

export type Article = CollectionEntry<'articles'>;
export const SITE_NAME = 'Notebook from the Valley';
export const TAGLINE = 'Exploring the systems that shape the future.';
export const IS_PRODUCTION = import.meta.env.PUBLIC_SITE_ENV === 'production';

export const FORMATS: Record<string, string> = { essay: 'Essay', analysis: 'Analysis', 'field-note': 'Field note', profile: 'Profile', report: 'Report', 'reading-list': 'Reading list' };

const STAY = 'August 2025 to December 2026', END_OF_STAY = new Date('2026-12-15T00:00:00Z'), BACKGROUND = new Date('2025-01-01T00:00:00Z');
const month = (a: Article) => (a.data.dateline && a.data.dateline !== 'stay' ? a.data.dateline : undefined);
/** The day a story belongs to: its event, the month it is tied to, or the date it has always carried. Publication dates stay in the metadata. */
export const storyDate = (a: Article) => { const m = month(a), e = a.data.eventDate; return m ? (e?.toISOString().startsWith(m) ? e : new Date(`${m}-15T00:00:00Z`)) : (e ?? (shelf(a) === 'stay' ? END_OF_STAY : a.data.covers ? (SEASON.test(a.data.covers) ? new Date(`${a.data.coverage!.split('/')[1].slice(0, 7)}-15T00:00:00Z`) : BACKGROUND) : a.data.datePublished)); };
/** Where a story stands in the archive: under its month, across the whole stay in California, or among the histories, which belong to no month. */
export const shelf = (a: Article): 'month' | 'stay' | 'background' => (month(a) ? 'month' : a.data.dateline === 'stay' || (a.data.period ?? a.data.covers) === STAY ? 'stay' : a.data.covers && !SEASON.test(a.data.covers) ? 'background' : 'month');
const SEASON = /^(Spring|Summer|Autumn|Winter) \d{4}$/;
const newest = (a: Article, b: Article) => +storyDate(b) - +storyDate(a) || +b.data.datePublished - +a.data.datePublished;

/** Drafts are read while writing, and in a protected preview that asks for them. */
export const WITH_DRAFTS = import.meta.env.DEV || process.env.PREVIEW_DRAFTS === '1';
export const isDraft = (a: Article) => a.data.status === 'draft';
/** The single gate for everything public: pages, archive, search, feed and sitemap all read from here. */
export async function published(): Promise<Article[]> {
  const all = await getCollection('articles', ({ data }) => data.status === 'published' || WITH_DRAFTS);
  return all.sort(newest);
}
export const url = (a: Article) => `/${a.data.slug}/`;
export const minutes = (a: Article) => Math.max(1, Math.round((a.body ?? '').split(/\s+/).length / 230));
/** Keeps “Formula 1” and “GPT-6” on one line in headlines. */
export const nb = (s: string) => s.replace(/(Formula|Flight) (\d)/g, '$1\u00a0$2').replace(/(\w)-(\d)/g, '$1\u2011$2');
export const longDate = (d: Date) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
/** The one date readers see: a day, a span of days, a month, a season or a period. */
const sameMonth = (a: Article) => a.data.eventStart && a.data.eventDate && monthOf(a.data.eventStart) === monthOf(a.data.eventDate);
export const storyLong = (a: Article) => (isDraft(a) ? 'Draft' : month(a) ? monthOf(storyDate(a)) : shelf(a) === 'stay' ? STAY : a.data.period ?? a.data.covers ?? (sameMonth(a) ? longDate(a.data.eventDate!).replace(/ (\d+),/, ` ${a.data.eventStart!.getUTCDate()} to $1,`) : longDate(storyDate(a))));
export const storyShort = (a: Article) => (shelf(a) === 'stay' ? '2025 to 2026' : storyLong(a).replace(/\b(January|February|August|September|October|November|December)\b/g, (m) => m.slice(0, 3)));
/** Machine-readable story date: a day, or a month. Seasons and longer periods have none that a time element accepts. */
export const isoDay = (a: Article) => { const words = a.data.period ?? a.data.covers, m = month(a); return isDraft(a) || shelf(a) !== 'month' || (!m && words && !/^[JFMASOND][a-z]{2,8} \d{4}$/.test(words)) || SEASON.test(words ?? '') && !m ? undefined : storyDate(a).toISOString().slice(0, m || words ? 7 : 10); };
/** ISO 8601 date or interval, for structured data and the feed. */
const day = (d: Date) => d.toISOString().slice(0, 10);
export const coverage = (a: Article) => a.data.coverage ?? (a.data.period === 'August 2025 to December 2026' ? '2025-08/2026-12' : a.data.eventStart ? `${day(a.data.eventStart)}/${day(storyDate(a))}` : storyDate(a).toISOString().slice(0, a.data.period ? 7 : 10));
export const monthOf = (d: Date) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' });

export type Plate = { slug: string; alt: string; dark: boolean };
export function plateFor(a: Article): Plate {
  const own = (subjects as Record<string, { alt: string; ground?: string }>)[a.data.slug];
  return own ? { slug: a.data.slug, alt: own.alt, dark: own.ground === 'ink' } : { slug: `open-ground-${a.data.topic.id}`, alt: '', dark: false };
}
export const inkOf = (topic: string) => (inks as Record<string, { ink: string; ramp: string[]; deep: string }>)[topic];

/** Shared topics and tags, then recency. */
export function related(a: Article, all: Article[], n = 3): Article[] {
  const topics = new Set([a.data.topic.id, ...a.data.secondaryTopics.map((t) => t.id)]);
  const score = (b: Article) => 3 * b.data.tags.filter((t) => a.data.tags.includes(t)).length + (b.data.topic.id === a.data.topic.id ? 2 : 0) + b.data.secondaryTopics.filter((t) => topics.has(t.id)).length;
  return all.filter((b) => b.id !== a.id).map((b) => [score(b), b] as const).sort((x, y) => y[0] - x[0] || newest(x[1], y[1])).slice(0, n).map(([, b]) => b);
}

/** The essays of a collection, in the order of the path. */
export const collectionOf = (all: Article[], id: string) => all.filter((a) => a.data.collection === id).sort((a, b) => a.data.order! - b.data.order!);
