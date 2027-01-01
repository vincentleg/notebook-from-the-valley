// Favicons and logo files, drawn from the mark. Run after changing Mark.astro.
import fs from 'node:fs/promises';
import sharp from 'sharp';
const V = (ink) => `<g fill="none" stroke="${ink}" stroke-linejoin="round"><path stroke-width="7.5" d="M4.500 8 32 57 59.500 8"/><path stroke-width="5" d="M18.500 8 32 33 45.500 8"/><path stroke-width="3" d="M28 8l4 7.500L36 8"/></g>`.replace(/(\.\d)00/g, '$1');
const mark = (ink) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${V(ink)}</svg>\n`;
const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#16201C" d="M0 0h64v64H0z"/><g transform="translate(9 9) scale(.72)">${V('#DCE6D0')}</g></svg>\n`;
await fs.mkdir('public/brand', { recursive: true });
await fs.writeFile('public/brand/mark.svg', mark('#16201C')); await fs.writeFile('public/brand/mark-reversed.svg', mark('#F6F7F2')); await fs.writeFile('public/favicon.svg', tile);
const png = (n) => sharp(Buffer.from(tile), { density: 72 * (n / 64) * 2 }).resize(n, n).png().toBuffer();
await fs.writeFile('public/apple-touch-icon.png', await png(180)); for (const n of [96, 192]) await fs.writeFile(`public/favicon-${n}x${n}.png`, await png(n)); await fs.writeFile('public/brand/avatar-800.png', await png(800));
// One .ico with three sizes. Google asks for at least 48 pixels.
const sizes = [16, 32, 48], pngs = await Promise.all(sizes.map(png)), h = Buffer.alloc(6 + 16 * sizes.length); h.writeUInt16LE(1, 2); h.writeUInt16LE(sizes.length, 4);
let at = h.length; sizes.forEach((n, i) => { const o = 6 + 16 * i; h[o] = h[o + 1] = n; h.writeUInt16LE(1, o + 4); h.writeUInt16LE(32, o + 6); h.writeUInt32LE(pngs[i].length, o + 8); h.writeUInt32LE(at, o + 12); at += pngs[i].length; });
await fs.writeFile('public/favicon.ico', Buffer.concat([h, ...pngs]));
