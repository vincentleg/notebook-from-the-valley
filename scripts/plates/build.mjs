// Draws every plate: subject -> elevation field -> contour lines. Deterministic, no network, no AI.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { contours } from 'd3-contour';
import { subjects, inks } from './subjects.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = path.join(ROOT, 'src/assets/plates');
export const W = 1200, H = 800, CELL = 4;

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
const hash = (t) => [...t].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** Smooth rolling ground so the subject sits in country rather than on a blank page. */
function ground(seed) {
  const r = rng(seed), w = Array.from({ length: 9 }, (_, i) => {
    const a = r() * Math.PI * 2, f = (0.004 + r() * 0.007) * (i < 4 ? 0.8 : 1.5);
    return [Math.cos(a) * f, Math.sin(a) * f, r() * 6.28, i < 4 ? 1 : 0.45];
  });
  const n = w.reduce((a, b) => a + b[3], 0);
  return (x, y) => w.reduce((a, [p, q, o, m]) => a + m * Math.sin(x * p + y * q + o), 0) / n;
}

function simplify(p, tol) {
  if (p.length < 5) return p;
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
  const st = [[0, p.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let m = 0, k = -1; const [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, L = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) { const d = L ? Math.abs((p[i][0] - ax) * dy - (p[i][1] - ay) * dx) / L : Math.hypot(p[i][0] - ax, p[i][1] - ay); if (d > m) { m = d; k = i; } }
    if (m > tol) { keep[k] = 1; st.push([a, k], [k, b]); }
  }
  return p.filter((_, i) => keep[i]);
}

// The land builds up level by level, then its contours are traced. It plays once, inside the image, and not at all under reduced motion.
export const MOTION = '<style>@media (prefers-reduced-motion:no-preference){.b{animation:b .7s cubic-bezier(.2,.7,.1,1) backwards}.b2{animation-delay:.12s}.b3{animation-delay:.24s}.b4{animation-delay:.36s}.l{animation:l 1.5s cubic-bezier(.4,0,.2,1) .15s backwards}@keyframes b{from{opacity:0;transform:translateY(22px)}}@keyframes l{from{stroke-dasharray:3000;stroke-dashoffset:3000}to{stroke-dasharray:3000;stroke-dashoffset:0}}}</style>';

export function draw(slug, { f, topic, ground: mode = 'paper' }) {
  const land = ground(hash(slug)), PAD = 6, gw = W / CELL + 1 + PAD * 2, gh = H / CELL + 1 + PAD * 2, v = new Float64Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const x = (i - PAD) * CELL, y = (j - PAD) * CELL, s = f(x, y);
    // Outside: slopes fall away from the subject into rolling ground. The edge itself is a cliff. Inside: a dome.
    const out = 46 * Math.exp(-Math.max(s, 0) / 78) + (21 + 24 * land(x, y)) * (1 - Math.exp(-Math.max(s, 0) / 120));
    const cliff = 1 / (1 + Math.exp(s / 1.6));
    v[j * gw + i] = out + cliff * (20 + 26 * (1 - Math.exp(-Math.max(-s, 0) / 46)));
  }
  const path = (ring) => {
    const q = simplify(ring.map(([x, y]) => [(x - 0.5 - PAD) * CELL, (y - 0.5 - PAD) * CELL]), 0.35);
    let d = '', px = 0, py = 0;
    q.slice(0, -1).forEach(([x, y], i) => { const X = Math.round(x * 2) / 2, Y = Math.round(y * 2) / 2; d += i ? `${d.endsWith('m') ? '' : 'l'}${X - px} ${Y - py}` : `M${X} ${Y}`; px = X; py = Y; });
    return d.replace(/l(-?[\d.]+) (-?)/g, (_, a, b) => `l${a}${b || ' '}`) + 'z';
  };
  const at = (lv) => contours().size([gw, gh]).thresholds([lv])(v)[0].coordinates.flatMap((p) => p.filter((r) => r.length > 7).map(path)).join('');
  const { ink, ramp, deep } = inks[topic], dark = mode === 'ink';
  const fills = dark ? [deep, deep, ink, ramp[3], ramp[0]] : ramp;
  const low = dark ? ramp[3] : ink, high = dark ? ink : ramp[1];
  const bands = [[16, fills[1]], [28, fills[2]], [40, fills[3]], [56, fills[4]]];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${MOTION}<path fill="${fills[0]}" d="M0 0h${W}v${H}H0z"/>`;
  for (const [i, [lv, c]] of bands.entries()) s += `<path class="b b${i + 1}" fill="${c}"${dark && lv < 56 ? ` fill-opacity="${{ 16: 1, 28: 0.35, 40: 0.4 }[lv]}"` : ''} fill-rule="evenodd" d="${at(lv)}"/>`;
  s += `<g fill="none" stroke-linejoin="round">`;
  let fine = '', index = '';
  for (let lv = 5; lv <= 46; lv += 2.5) { const d = at(lv); (((lv - 5) / 2.5) % 4 === 0 ? (index += d) : (fine += d)); }
  s += `<path class="l" stroke="${low}" stroke-opacity=".62" stroke-width="1" d="${fine}"/><path class="l" stroke="${low}" stroke-width="2" d="${index}"/>`;
  let top = ''; for (let lv = 70; lv <= 91; lv += 3.5) top += at(lv);
  return s + `<path stroke="${high}" stroke-opacity=".8" stroke-width="1.1" d="${top}"/></g></svg>\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check'); await fs.mkdir(OUT, { recursive: true });
  let bad = 0, total = 0; const alts = {};
  for (const [slug, s] of Object.entries(subjects)) {
    const svg = s.svg ? s.svg() : draw(slug, s), file = path.join(OUT, `${slug}.svg`); total += svg.length; alts[slug] = s.alt;
    if (check) { if ((await fs.readFile(file, 'utf8').catch(() => '')) !== svg) { console.error('stale plate:', slug); bad++; } } else await fs.writeFile(file, svg);
  }
  console.log(`${Object.keys(subjects).length} plates ${check ? 'checked' : 'drawn'}, ${(total / 1024).toFixed(0)} KB before compression`);
  process.exit(bad ? 1 : 0);
}
