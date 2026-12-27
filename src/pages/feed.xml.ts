import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { published, url, SITE_NAME, TAGLINE } from '@/lib/content';
// Served at /feed/, the historical address (see vercel.json). Author is a name, never an e-mail address.
export async function GET(ctx: APIContext) {
  const all = await published();
  return rss({
    title: SITE_NAME, description: TAGLINE, site: ctx.site!, trailingSlash: true,
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/', atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>en</language><atom:link href="${new URL('/feed/', ctx.site)}" rel="self" type="application/rss+xml"/>`,
    items: all.map((a) => ({ title: a.data.title, link: url(a), description: a.data.description, pubDate: a.data.datePublished, content: a.rendered?.html, categories: a.data.tags, customData: '<dc:creator>Vincent Leguide</dc:creator>' })),
  });
}
