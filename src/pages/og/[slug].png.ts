import fs from 'node:fs/promises';
import satori from 'satori';
import sharp from 'sharp';
import type { APIContext } from 'astro';
import { photos } from '@/lib/photos';
import { published, plateFor, inkOf, SITE_NAME, TAGLINE, type Article } from '@/lib/content';

const font = (p: string) => fs.readFile(`node_modules/@fontsource/${p}`);
const fonts = [{ name: 'Literata', weight: 500 as const, data: await font('literata/files/literata-latin-500-normal.woff') }, { name: 'Overpass', weight: 600 as const, data: await font('overpass/files/overpass-latin-600-normal.woff') }];
export async function getStaticPaths() {
  return [{ params: { slug: 'default' }, props: {} }, ...(await published()).map((a) => ({ params: { slug: a.data.slug }, props: { a } }))];
}
const el = (type: string, style: object, children?: unknown) => ({ type, props: { style, children } });
/** Cover crop around the photograph's focal point. */
async function cropped(file: string, fx: number, w = 580, h = 630) {
  const m = await sharp(file).metadata(), k = Math.max(w / m.width, h / m.height), W = Math.ceil(m.width * k), H = Math.ceil(m.height * k);
  return sharp(file).resize(W, H).extract({ left: Math.round((W - w) * fx), top: Math.round((H - h) * 0.4), width: w, height: h }).png().toBuffer();
}
export async function GET({ props }: APIContext) {
  const a = (props as { a?: Article }).a, title = a?.data.title ?? TAGLINE, ink = a ? inkOf(a.data.topic.id).ink : '#16201C';
  const slug = a ? plateFor(a).slug : 'these-are-my-notes-from-the-valley';
  const mark = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#16201C" stroke-linejoin="round"><path stroke-width="7.5" d="M4.5 8 32 57 59.5 8"/><path stroke-width="5" d="M18.5 8 32 33 45.5 8"/><path stroke-width="3" d="M28 8l4 7.5L36 8"/></svg>')}`;
  const svg = await satori(el('div', { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 620, height: 630, padding: '52px 48px', background: '#F6F7F2', color: '#16201C', borderRight: `10px solid ${ink}` }, [
    el('div', { display: 'flex', alignItems: 'center', fontFamily: 'Literata', fontSize: 27 }, [{ type: 'img', props: { src: mark, width: 42, height: 42, style: { marginRight: 16 } } }, SITE_NAME]),
    el('div', { display: 'flex', fontFamily: 'Literata', fontSize: title.length > 85 ? 38 : title.length > 55 ? 46 : 54, lineHeight: 1.14, letterSpacing: '-0.015em' }, title),
    el('div', { display: 'flex', fontFamily: 'Overpass', fontSize: 22, color: a ? ink : '#16201C' }, a ? 'Vincent Leguide' : 'notebookfromthevalley.com'),
  ]) as never, { width: 620, height: 630, fonts });
  const id = a?.data.photo, focus = id ? photos[id].focus?.split(' ')[0] : undefined;
  const plate = id ? await cropped(`src/assets/photos/${photos[id].file}`, parseFloat(focus ?? '50') / 100) : await sharp(`src/assets/plates/${slug}.svg`, { density: 110 }).resize(580, 630, { fit: 'cover' }).png().toBuffer();
  const png = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#F6F7F2' } }).composite([{ input: Buffer.from(svg), left: 0, top: 0 }, { input: plate, left: 620, top: 0 }]).png({ palette: true, colours: id ? 256 : 128, dither: id ? 0.8 : 0 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
}
