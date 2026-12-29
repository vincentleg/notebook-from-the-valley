import rss from '@astrojs/rss';
import { markdownToHtml } from 'satteri';
import type { APIContext } from 'astro';
import { published, storyLong, coverage, url, SITE_NAME, TAGLINE } from '@/lib/content';
// Full text, without the interactive figures: those link back to the site.
const html = (md: string) => markdownToHtml(md.replace(/<\/?(Pull|Update)>/g, '\n').replace(/^<[A-Z]\w*[^>]*\/>$/gm, '')).html;
// Served at /feed/, the historical address (see vercel.json). Author is a name, never an e-mail address.
export async function GET(ctx: APIContext) {
  const all = (await published()).filter((a) => a.data.status === 'published');
  return rss({
    title: SITE_NAME, description: TAGLINE, site: ctx.site!, trailingSlash: true,
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/', dcterms: 'http://purl.org/dc/terms/', atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>en</language><atom:link href="${new URL('/feed/', ctx.site)}" rel="self" type="application/rss+xml"/>`,
    // pubDate is the real publication date. The date of the story is given in words and as dcterms:temporal.
    items: [...all].sort((a, b) => +b.data.datePublished - +a.data.datePublished).map((a) => ({ title: a.data.title, link: url(a), description: a.data.eventDate || a.data.covers ? `${storyLong(a)}. ${a.data.description}` : a.data.description, pubDate: a.data.datePublished, content: html(a.body ?? ''), categories: a.data.tags, customData: `<dc:creator>Vincent Leguide</dc:creator><dcterms:temporal>${coverage(a)}</dcterms:temporal><dcterms:modified>${(a.data.dateModified ?? a.data.datePublished).toISOString()}</dcterms:modified>` })),
  });
}
