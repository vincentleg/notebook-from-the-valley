import { getEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import portrait from '@/assets/portrait/vincent-leguide.jpg';
/** The author as structured data: one entity, with one identifier, on every page. */
export async function person(site: URL) {
  const a = (await getEntry('authors', 'vincent-leguide'))!.data, img = await getImage({ src: portrait, width: 1000, format: 'jpg' });
  return { '@type': 'Person', '@id': new URL('/about/#vincent-leguide', site).href, name: a.name, url: a.url, sameAs: [a.url, new URL('/about/', site).href, ...a.sameAs], image: new URL(img.src, site).href, jobTitle: 'Innovation analyst, entrepreneur and author' };
}
