import data from '@/data/photos.json';
import type { Article } from './content';
export interface Photo { file: string; kind: string; alt: string; caption: string; credit: string; licence: string; licenceUrl: string; source: string; original: string; changes: string; focus?: string; width: number; height: number }
export const photos = data as Record<string, Photo>;
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/photos/*.jpg', { eager: true });
const overlays = import.meta.glob<{ default: { w: number; h: number; lines: string[] } }>('/src/assets/overlays/*.json', { eager: true });

/** A photograph from the register. Everything shown on the site comes through here, so nothing can appear without a credit. */
export function photo(id: string) {
  const p = photos[id]; if (!p) throw new Error(`Unknown photograph "${id}": add it to src/data/photos.json`);
  return { id, ...p, src: files[`/src/assets/photos/${p.file}`].default, survey: overlays[`/src/assets/overlays/${id}.json`]?.default };
}
export type Cover = Omit<ReturnType<typeof photo>, 'src'> & { src: ImageMetadata; ai?: boolean };
/** The article's own cover: a registered photograph, or one declared in the front matter. Otherwise the plate is used. */
export function coverOf(a: Article): Pick<Cover, 'src' | 'alt' | 'caption' | 'credit' | 'licence' | 'kind'> & Partial<Cover> | undefined {
  if (a.data.photo) return photo(a.data.photo);
  const c = a.data.cover; return c && { src: c.src, alt: c.alt, caption: c.caption ?? '', credit: c.credit, licence: c.licence, kind: c.aiGenerated ? 'AI-generated illustration' : 'Photograph', ai: c.aiGenerated };
}
