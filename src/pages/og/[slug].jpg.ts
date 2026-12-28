// Social images, 1200 × 630. A photograph fills the card, its foot darkened just enough to carry the title. An article without one keeps its plate beside the title.
import fs from 'node:fs/promises';
import satori from 'satori';
import sharp from 'sharp';
import type { Sharp } from 'sharp';
import type { APIContext } from 'astro';
import { photos } from '@/lib/photos';
import { published, plateFor, inkOf, SITE_NAME, TAGLINE, type Article } from '@/lib/content';

const W = 1200, H = 630, HERO = 'src/assets/hero/golden-gate.jpg';
const font = (p: string) => fs.readFile(`node_modules/@fontsource/${p}`);
// The renderer gives the ʻokina of Hawaiʻi no width of its own. In the picture its twin, the opening quotation mark, stands in for it.
const fonts = [{ name: 'Literata', weight: 500 as const, data: await font('literata/files/literata-latin-500-normal.woff') }, { name: 'Overpass', weight: 600 as const, data: await font('overpass/files/overpass-latin-600-normal.woff') }];
export async function getStaticPaths() {
  return [{ params: { slug: 'default' }, props: {} }, ...(await published()).map((a) => ({ params: { slug: a.data.slug }, props: { a } }))];
}
const el = (type: string, style: object, children?: unknown) => ({ type, props: { style, children } });
const mark = (c: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="${c}" stroke-linejoin="round"><path stroke-width="7.5" d="M4.5 8 32 57 59.5 8"/><path stroke-width="5" d="M18.5 8 32 33 45.5 8"/><path stroke-width="3" d="M28 8l4 7.5L36 8"/></svg>`)}`;
const name = (c: string) => el('div', { display: 'flex', alignItems: 'center', fontFamily: 'Literata', fontSize: 27, color: c }, [{ type: 'img', props: { src: mark(c), width: 42, height: 42, style: { marginRight: 16 } } }, SITE_NAME]);
/** Crop around the focal point given in the register, in percent. */
async function cropped(file: string, focus = '50% 50%') {
  const [fx, fy] = focus.split(' ').map((v) => parseFloat(v) / 100), m = await sharp(file).metadata(), k = Math.max(W / m.width, H / m.height), w = Math.ceil(m.width * k), h = Math.ceil(m.height * k);
  return sharp(file).resize(w, h).extract({ left: Math.round((w - W) * fx), top: Math.round((h - H) * fy), width: W, height: H }).toBuffer();
}
const jpeg = (s: Sharp) => s.jpeg({ quality: 82, mozjpeg: true }).toBuffer();

export async function GET({ props }: APIContext) {
  const a = (props as { a?: Article }).a, title = (a?.data.title ?? TAGLINE).replaceAll('ʻ', '‘'), ink = a ? inkOf(a.data.topic.id).ink : '#16201C', id = a?.data.photo;
  const size = title.length > 85 ? 46 : title.length > 55 ? 56 : 68, by = a ? 'Vincent Leguide' : 'notebookfromthevalley.com';
  let out: Buffer;
  if (id || !a) {
    const base = await cropped(id ? `src/assets/photos/${photos[id].file}` : HERO, id ? photos[id].focus : '50% 40%');
    const text = await satori(el('div', { display: 'flex', boxSizing: 'border-box', flexDirection: 'column', justifyContent: 'space-between', width: W, height: H, padding: '44px 56px 48px', color: '#fff', backgroundImage: 'linear-gradient(180deg, rgba(24,35,30,.62) 0%, rgba(24,35,30,.05) 26%, rgba(24,35,30,.12) 40%, rgba(24,35,30,.82) 74%, rgba(24,35,30,.95) 100%)' }, [
      name('#fff'),
      el('div', { display: 'flex', flexDirection: 'column' }, [
        el('div', { display: 'flex', fontFamily: 'Literata', fontSize: size, lineHeight: 1.06, letterSpacing: '-0.025em', maxWidth: 1040 }, title),
        el('div', { display: 'flex', fontFamily: 'Overpass', fontSize: 23, marginTop: 20, color: '#E3E9E1' }, by),
      ]),
    ]) as never, { width: W, height: H, fonts });
    out = await jpeg(sharp(base).composite([{ input: Buffer.from(text) }]));
  } else {
    const svg = await satori(el('div', { display: 'flex', boxSizing: 'border-box', flexDirection: 'column', justifyContent: 'space-between', width: 620, height: H, padding: '52px 48px', background: '#F6F7F2', color: '#16201C', borderRight: `10px solid ${ink}` }, [
      name('#16201C'),
      el('div', { display: 'flex', fontFamily: 'Literata', fontSize: title.length > 85 ? 38 : title.length > 55 ? 46 : 54, lineHeight: 1.14, letterSpacing: '-0.015em' }, title),
      el('div', { display: 'flex', fontFamily: 'Overpass', fontSize: 22, color: ink }, by),
    ]) as never, { width: 620, height: H, fonts });
    const plate = await sharp(`src/assets/plates/${plateFor(a).slug}.svg`, { density: 110 }).resize(580, H, { fit: 'cover' }).png().toBuffer();
    out = await jpeg(sharp({ create: { width: W, height: H, channels: 3, background: '#F6F7F2' } }).composite([{ input: Buffer.from(svg), left: 0, top: 0 }, { input: plate, left: 620, top: 0 }]));
  }
  return new Response(new Uint8Array(out), { headers: { 'content-type': 'image/jpeg' } });
}
