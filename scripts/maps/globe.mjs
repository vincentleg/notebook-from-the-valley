// Data for the engraved globe of the CORE article: coastlines, and the land cut into parallels.
// Usage: node scripts/maps/globe.mjs land50.geojson   (Natural Earth, 1:50m land, public domain)
import fs from 'node:fs/promises';
const geo = JSON.parse(await fs.readFile(process.argv[2], 'utf8')), rings = geo.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)).flat();
const far = (p, a, b) => { const [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy); return l ? Math.abs(dy * (p[0] - a[0]) - dx * (p[1] - a[1])) / l : Math.hypot(p[0] - a[0], p[1] - a[1]); };
const thin = (r, e) => { let m = 0, k = 0; for (let i = 1; i < r.length - 1; i++) { const d = far(r[i], r[0], r.at(-1)); if (d > m) [m, k] = [d, i]; } return m > e ? [...thin(r.slice(0, k + 1), e).slice(0, -1), ...thin(r.slice(k), e)] : [r[0], r.at(-1)]; };
const span = (r) => Math.max(...[0, 1].map((k) => Math.max(...r.map((p) => p[k])) - Math.min(...r.map((p) => p[k]))));
const edge = (p) => p[1] < -89 || Math.abs(p[0]) > 179.8;
// Coast: open lines, without the artificial edge that a flat map needs at the date line.
const coast = []; for (const r of rings) { if (span(r) < 1.6) continue; const h = r.length >> 1, s = [...thin(r.slice(0, h + 1), 0.32).slice(0, -1), ...thin(r.slice(h), 0.32)]; let run = []; for (const p of s) { if (edge(p)) { if (run.length > 1) coast.push(run); run = []; } else run.push(p); } if (run.length > 1) coast.push(run); }
// Hatching: where each parallel crosses land.
const land = []; for (let lat = -84; lat <= 82; lat += 2) { const y = lat + 0.013, x = []; for (const r of rings) for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]]; if (a[1] > y !== b[1] > y) x.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); } x.sort((a, b) => a - b); const s = []; for (let i = 0; i + 1 < x.length; i += 2) if (x[i + 1] - x[i] > 0.7) s.push([x[i], x[i + 1]].map((v) => Math.round(v * 10) / 10)); if (s.length) land.push([lat, s]); }
const out = JSON.stringify({ coast: coast.map((r) => r.flatMap((p) => p.map((v) => Math.round(v * 10) / 10))), land });
await fs.writeFile('src/data/globe.json', out); console.log(coast.length, 'lines', coast.reduce((n, r) => n + r.length, 0), 'points', Math.round(out.length / 1024), 'KB');
