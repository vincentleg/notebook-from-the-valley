// Survey lines drawn over a photograph: the hybrid covers. Output is committed; run `node scripts/plates/overlays.mjs` after changing a photograph.
// the-dalles: the ridge line is read from the picture, then repeated into the sky, flattening as it climbs.
// apple-park: contours spread outward from the ring.
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { contours } from 'd3-contour';
const W = 1200, H = 800, r = (n) => Math.round(n * 2) / 2;
const smooth = (a, w) => a.map((_, i) => { let s = 0, n = 0; for (let k = -w; k <= w; k++) if (a[i + k] !== undefined) { s += a[i + k]; n++; } return s / n; });
const line = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r(x)} ${r(y)}`).join('');
const out = async (name, d) => { await fs.writeFile(`src/assets/overlays/${name}.json`, JSON.stringify({ w: W, h: H, lines: d }) + '\n'); console.log(name, d.length, 'lines', (JSON.stringify(d).length / 1024).toFixed(1), 'KB'); };

{ const { data, info } = await sharp('src/assets/photos/the-dalles.jpg').resize(W, H).blur(1.2).raw().toBuffer({ resolveWithObject: true }), c = info.channels;
  const ridge = []; // first dark run below the sky, column by column
  for (let x = 0; x < W; x += 12) { let y = 250; for (; y < 420; y++) { let dark = 0; for (let k = 0; k < 7; k++) { const i = ((y + k) * W + x) * c; dark += (data[i] + data[i + 1] + data[i + 2]) / 3 < 118 ? 1 : 0; } if (dark >= 6) break; } ridge.push(y); }
  const med = ridge.map((_, i) => ridge.slice(Math.max(0, i - 3), i + 4).sort((a, b) => a - b)[3] ?? ridge[i]), base = smooth(med, 2), mean = base.reduce((a, b) => a + b) / base.length, d = [];
  for (let k = 0; k < 13; k++) { const f = 1 + k * 0.10, s = smooth(base, 1 + Math.round(k * 1.5)); d.push(line(s.map((y, i) => [Math.min(W, (i * W) / (s.length - 1)), mean + (y - mean) * f * (1 + k * 0.05) - 3 - k * 17 - k * k * 0.75 + 5 * Math.sin(i / 8.5 + k * 0.6) * (k / 12)]))); }
  await out('the-dalles', d); }
{ const cx = 0.515 * W, cy = 0.472 * H, a = 0.207 * W, b = 0.076 * H, cell = 8, gw = W / cell + 5, gh = H / cell + 5, v = new Float64Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const x = (i - 2) * cell, y = (j - 2) * cell, q = Math.hypot((x - cx) / a, (y - cy) / b); v[j * gw + i] = q + 0.28 * (q - 1) * (Math.sin(x / 130 + y / 90) * 0.5 + Math.sin(x / 71 - y / 57 + 1.7) * 0.3); }
  const d = [1.13, 1.32, 1.56, 1.86, 2.24, 2.7, 3.25, 3.9, 4.7].map((lv) => contours().size([gw, gh]).thresholds([lv])(v)[0].coordinates.flatMap((p) => p).map((ring) => { // keep only the parts inside the sheet
      const pts = ring.map(([x, y]) => [(x - 2.5) * cell, (y - 2.5) * cell]); let s = '', on = false; for (let i = 0; i < pts.length; i += 2) { const [x, y] = pts[i], ok = x > -9 && x < W + 9 && y > -9 && y < H + 9; if (ok) s += `${on ? 'L' : 'M'}${r(x)} ${r(y)}`; on = ok; } return s; }).join(''));
  await out('apple-park', d); }
