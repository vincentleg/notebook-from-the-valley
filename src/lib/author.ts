import { getEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import portrait from '@/assets/portrait/vincent-leguide.jpg';
import { SITE_NAME, TAGLINE } from '@/lib/content';
/** The author as structured data: one entity, with one identifier, on every page. */
export async function person(site: URL) {
  const a = (await getEntry('authors', 'vincent-leguide'))!.data, img = await getImage({ src: portrait, width: 1000, format: 'jpg' }), about = new URL('/about/', site).href;
  return { '@type': 'Person', '@id': `${about}#vincent-leguide`, name: a.name, url: about, sameAs: [a.url, ...a.sameAs], image: new URL(img.src, site).href, jobTitle: 'Innovation and technology analyst, independent journalist and writer' };
}
/** The publication: an independent title, founded and written by one person. It claims no newsroom and no company. */
export const publication = (site: URL) => ({ '@type': 'Organization', '@id': `${site.href}#publication`, name: SITE_NAME, url: site.href, description: `${TAGLINE} An independent publication founded and written by Vincent Leguide.`, logo: { '@type': 'ImageObject', url: new URL('/brand/avatar-800.png', site).href, width: 800, height: 800 }, founder: { '@id': new URL('/about/#vincent-leguide', site).href }, publishingPrinciples: new URL('/editorial-policy/', site).href });
/** Everything the About page says of the author, and nothing more. */
export async function profile(site: URL) {
  const p = await person(site), role = (roleName: string, startDate: string, url: string) => ({ '@type': 'Role', roleName, startDate, url, hasOccupation: { '@type': 'Occupation', name: roleName } });
  return { ...p, description: 'French innovation and technology analyst, independent journalist and writer. Founder of CORE and of Notebook from the Valley, judge for the CES Innovation Awards 2027 and the Globee Awards 2026, Climatebase Fellow.', nationality: { '@type': 'Country', name: 'France' },
    knowsAbout: ['Innovation analysis', 'Innovation judging', 'Artificial intelligence infrastructure', 'Edge AI', 'Sustainable computing', 'Immersion cooling', 'Data centers', 'Technology entrepreneurship', 'Silicon Valley', 'Human and technological progress'],
    hasOccupation: [role('CES Innovation Awards 2027 Judge', '2026-08', 'https://www.ces.tech/ces-innovation-awards/'), role('Globee Awards Judge', '2026-09', 'https://globeeawards.com/innovation/')],
    memberOf: { '@type': 'OrganizationRole', roleName: 'Climatebase Fellow', startDate: '2026-09', memberOf: { '@type': 'Organization', name: 'Climatebase', url: 'https://climatebase.org/' } },
    affiliation: { '@type': 'Project', name: 'CORE', url: new URL('/core-virtual-earth/', site).href, founder: { '@id': p['@id'] } } };
}
