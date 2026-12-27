// The relief printed in the fog of the front page: real contours of the Golden Gate and the Marin Headlands, above and below the water.
// Source: Terrain Tiles on AWS (Mapzen/Tilezen; USGS 3DEP and NOAA in this area), read once. Output is committed. Run: node scripts/hero/relief.mjs
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { contours } from 'd3-contour';
const Z = 12, [west, south, east, north] = [-122.62, 37.785, -122.40, 37.872], T = 256 * 2 ** Z;
const X = (lon) => ((lon + 180) / 360) * T, Y = (lat) => ((1 - Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) / 2) * T;
const x0 = Math.floor(X(west)), x1 = Math.ceil(X(east)), y0 = Math.floor(Y(north)), y1 = Math.ceil(Y(south)), w = x1 - x0, h = y1 - y0, v = new Float64Array(w * h);
for (let ty = y0 >> 8; ty <= y1 >> 8; ty++) for (let tx = x0 >> 8; tx <= x1 >> 8; tx++) {
  const b = Buffer.from(await (await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${tx}/${ty}.png`)).arrayBuffer()), { data, info } = await sharp(b).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const x = tx * 256 + i - x0, y = ty * 256 + j - y0; if (x >= 0 && y >= 0 && x < w && y < h) { const k = (j * 256 + i) * info.channels; v[y * w + x] = data[k] * 256 + data[k + 1] + data[k + 2] / 256 - 32768; } }
}
const blur = (a, r) => { const o = new Float64Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = x + i, p = y + j; if (q >= 0 && p >= 0 && q < w && p < h) { s += a[p * w + q]; n++; } } o[y * w + x] = s / n; } return o; };
const f = blur(blur(v, 2), 1), k = 1000 / w, H = Math.round(h * k), r = (n) => Math.round(n * k);
const near = (p) => p[0] < 1.2 || p[1] < 1.2 || p[0] > w - 1.2 || p[1] > h - 1.2; // edges of the sheet are not contours
const lines = [-90, -60, -30, -15, 0, 40, 80, 120, 160, 200, 240, 280].map((lv) => ({ lv, d: contours().size([w, h]).thresholds([lv])(f)[0].coordinates.flat().filter((g) => g.length > 60).map((g) => { const runs = []; let run = []; for (const p of g) { if (near(p)) { if (run.length > 3) runs.push(run); run = []; continue; } const l = run.at(-1); if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) >= 7) run.push(p); } if (run.length > 3) runs.push(run);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], at = (p) => `${r(p[0])} ${r(p[1])}`; // rounded corners: each point pulls the line, and the line passes halfway between points
  return runs.map((q) => `M${at(q[0])}` + q.slice(1, -1).map((p, i) => `Q${at(p)} ${at(mid(p, q[i + 2]))}`).join('') + `L${at(q.at(-1))}`).join('')}).join('') })).filter((l) => l.d);
await fs.writeFile('src/assets/hero/relief.json', JSON.stringify({ w: 1000, h: H, lines }) + '\n'); console.log(w, h, H, (JSON.stringify(lines).length / 1024).toFixed(1), 'KB');
