import { getCollection, type CollectionEntry } from 'astro:content';
import { subjects, inks } from '../../scripts/plates/subjects.mjs';

export type Article = CollectionEntry<'articles'>;
export const SITE_NAME = 'Notebook from the Valley';
export const TAGLINE = 'Exploring the systems that shape the future.';
export const IS_PRODUCTION = import.meta.env.PUBLIC_SITE_ENV === 'production';

export const FORMATS: Record<string, string> = { essay: 'Essay', analysis: 'Analysis', 'field-note': 'Field note', profile: 'Profile', report: 'Report', 'reading-list': 'Reading list' };

/** The day a story belongs to: its event, or the date it has always carried. Publication dates are kept apart, in datePublished. */
export const storyDate = (a: Article) => a.data.eventDate ?? a.data.datePublished;
const newest = (a: Article, b: Article) => +storyDate(b) - +storyDate(a) || +b.data.datePublished - +a.data.datePublished;
/** The domain was registered on May 29, 2026: an earlier date was set by the author and cannot be the day the page went online. */
export const ONLINE_SINCE = new Date('2026-06-01T00:00:00Z');

/** The single gate for everything public: pages, archive, search, feed and sitemap all read from here. */
export async function published(): Promise<Article[]> {
  const all = await getCollection('articles', ({ data }) => data.status === 'published' || import.meta.env.DEV);
  return all.sort(newest);
}
export const url = (a: Article) => `/${a.data.slug}/`;
export const minutes = (a: Article) => Math.max(1, Math.round((a.body ?? '').split(/\s+/).length / 230));
/** Keeps “Formula 1” and “GPT-6” on one line in headlines. */
export const nb = (s: string) => s.replace(/(Formula|Flight) (\d)/g, '$1\u00a0$2').replace(/(\w)-(\d)/g, '$1\u2011$2');
export const longDate = (d: Date) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
/** The story date as readers see it: a day, or a period when the day is not known. */
export const storyLong = (a: Article) => a.data.period ?? longDate(storyDate(a));
export const storyShort = (a: Article) => (a.data.period ? storyDate(a).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : shortDate(storyDate(a)));
export const isoDay = (a: Article) => storyDate(a).toISOString().slice(0, a.data.period ? 7 : 10);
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
