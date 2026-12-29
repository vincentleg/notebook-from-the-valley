import data from '@/data/photos.json';
import type { Article } from './content';
export interface Photo { file: string; kind: string; alt: string; caption: string; credit: string; licence: string; licenceUrl: string; source: string; original: string; changes: string; focus?: string; /** Focal point on a phone, where a full opening is cropped to a tall frame. */ focusTall?: string; /** Where it was taken or what it shows, as latitude and longitude in degrees. */ at?: [number, number]; width: number; height: number }
// Photographs chosen for a draft stay beside it, outside Git, until the essay is published (scripts/publish-essay.mjs).
// @waiting is drafts/ in a preview that asks for it, and an empty folder in every other build.
const waiting = Object.values(import.meta.glob<{ default: Record<string, Photo> }>('@waiting/photos.json', { eager: true }))[0]?.default ?? {};
export const photos = { ...(data as unknown as Record<string, Photo>), ...waiting };
export const fileOf = (id: string) => `${id in waiting ? 'drafts/photos' : 'src/assets/photos'}/${photos[id].file}`;
const byName = (o: Record<string, { default: ImageMetadata }>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.split('/').pop()!, v.default]));
const files = { ...byName(import.meta.glob<{ default: ImageMetadata }>('/src/assets/photos/*.jpg', { eager: true })), ...byName(import.meta.glob<{ default: ImageMetadata }>('@waiting/photos/*.jpg', { eager: true })) };
const overlays = import.meta.glob<{ default: { w: number; h: number; lines: string[] } }>('/src/assets/overlays/*.json', { eager: true });

/** A photograph from the register. Everything shown on the site comes through here, so nothing can appear without a credit. */
export function photo(id: string) {
  const p = photos[id]; if (!p) throw new Error(`Unknown photograph "${id}": add it to src/data/photos.json`);
  return { id, ...p, src: files[p.file], survey: overlays[`/src/assets/overlays/${id}.json`]?.default };
}
export type Cover = Omit<ReturnType<typeof photo>, 'src'> & { src: ImageMetadata; ai?: boolean };
/** The article's own cover: a registered photograph, or one declared in the front matter. Otherwise the plate is used. */
export function coverOf(a: Article): Pick<Cover, 'src' | 'alt' | 'caption' | 'credit' | 'licence' | 'kind'> & Partial<Cover> | undefined {
  if (a.data.photo) return photo(a.data.photo);
  const c = a.data.cover; return c && { src: c.src, alt: c.alt, caption: c.caption ?? '', credit: c.credit, licence: c.licence, kind: c.aiGenerated ? 'AI-generated illustration' : 'Photograph', ai: c.aiGenerated };
}

/** Coordinates as an atlas prints them: 37°49′ N, 122°29′ W. */
export const coordinates = ([lat, lon]: [number, number]) => [[lat, 'N', 'S'], [lon, 'E', 'W']].map(([v, a, b]) => { const m = Math.round(Math.abs(v as number) * 60); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′\u00a0${(v as number) < 0 ? b : a}`; }).join(', ');
