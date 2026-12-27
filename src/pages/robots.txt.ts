import type { APIContext } from 'astro';
import { IS_PRODUCTION } from '@/lib/content';
// Previews stay crawlable on purpose: a crawler must be able to read the noindex instruction.
export const GET = ({ site }: APIContext) => new Response(IS_PRODUCTION ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site)}\n` : 'User-agent: *\nAllow: /\n');
