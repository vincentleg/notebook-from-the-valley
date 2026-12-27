// Draws the two maps of the winter 2026 reports from Natural Earth (public domain).
// Usage: node scripts/maps/regions.mjs ne_10m_land.geojson ne_10m_admin_0_boundary_lines_land.geojson ne_50m_land.geojson ne_50m_admin_1_states_provinces_lines.geojson ne_10m_minor_islands.geojson
import fs from 'node:fs/promises';
const [land10, border10, land50, states50] = await Promise.all(process.argv.slice(2, 6).map(async (f) => JSON.parse(await fs.readFile(f, 'utf8'))));
const W = 1000, r = (n) => Math.round(n * 10) / 10;
function sheet([w, s, e, n]) {
  const k = Math.cos((((s + n) / 2) * Math.PI) / 180), H = Math.round((W * (n - s)) / ((e - w) * k)), px = ([x, y]) => [((x - w) / (e - w)) * W, ((n - y) / (n - s)) * H];
  const clip = (ring) => { let p = ring.map(px); for (const [ax, lim, keep] of [[0, -20, 1], [0, W + 20, -1], [1, -20, 1], [1, H + 20, -1]]) { const out = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], ia = keep * (a[ax] - lim) >= 0, ib = keep * (b[ax] - lim) >= 0; if (ia) out.push(a); if (ia !== ib) { const t = (lim - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } } p = out; if (!p.length) return p; } return p; };
  const thin = (p, d) => p.filter((q, i) => i === 0 || i === p.length - 1 || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > d);
  const area = (g, d = 0) => g.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)).map((poly) => clip(poly[0])).filter((q) => q.length > 2).map((q) => thin(q, d).map((c, i) => `${i ? 'L' : 'M'}${c.map(r).join(' ')}`).join('') + 'Z').join('');
  const lines = (g, d = 0) => g.features.filter((f) => f.geometry).flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates)).flatMap((l) => { const runs = []; let cur = []; for (const c of l) { const [x, y] = px(c); if (x > -40 && x < W + 40 && y > -40 && y < H + 40) cur.push([x, y]); else if (cur.length) { runs.push(cur); cur = []; } } if (cur.length) runs.push(cur); return runs; }).filter((q) => q.length > 1).map((q) => thin(q, d).map((c, i) => `${i ? 'L' : 'M'}${c.map(r).join(' ')}`).join('')).join('');
  return { H, px, area, lines };
}
const spot = (px, l) => l.map(([name, x, y, what]) => ({ name, what, at: px([x, y]).map(Math.round) }));
const a = sheet([-97.75, 25.78, -97.0, 26.24]);
const texas = { w: W, h: a.H, land: a.area(land10), lines: a.lines(border10), places: spot(a.px, [['Brownsville', -97.497, 25.902, 'A border city of roughly 190,000 people. The port, east of the center, is where Saronic plans its shipyard.'], ['Starbase', -97.157, 25.997, 'The launch site and factory, and since 2025 a city of its own.'], ['Boca Chica Beach', -97.150, 25.985, ''], ['South Padre Island', -97.168, 26.11, 'A beach resort across the water, about 9 km from the pads.'], ['Matamoros', -97.504, 25.835, 'Mexico, on the other bank of the Rio Grande.']]) };
const b = sheet([-125.5, 24, -66, 50]);
const usa = { w: W, h: b.H, land: b.area(land50, 2), lines: b.lines(states50, 2), places: spot(b.px, [['San Francisco Bay Area', -122.2, 37.6, 'August 2025 to December 2026'], ['Las Vegas', -115.14, 36.17, 'CES in January, Dell Technologies World in May, Formula 1 in November'], ['Brownsville and Starbase', -97.3, 25.95, 'November 2026']]) };
await fs.writeFile('src/data/regions.json', JSON.stringify({ texas, usa }) + '\n'); console.log(a.H, b.H, JSON.stringify({ texas, usa }).length, JSON.stringify(texas.places.map((p) => [p.name, p.at])), JSON.stringify(usa.places.map((p) => p.at)));
