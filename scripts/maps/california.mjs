// Geometry for the maps of the California edition. Longitude and latitude only; the drawing happens in Map.astro.
// Inputs, all public: US Census cartographic boundary file cb_2023_us_county_500k (shp + dbf), the GTFS folders of Caltrain and BART, Natural Earth ne_110m_land.
// Usage: node scripts/maps/california.mjs <cb folder> <caltrain folder> <bart folder> <ne_110m_land.geojson>
import fs from 'node:fs';
const [cb, ct, ba, ne] = process.argv.slice(2), shp = fs.readFileSync(`${cb}/cb_2023_us_county_500k.shp`), dbf = fs.readFileSync(`${cb}/cb_2023_us_county_500k.dbf`);
const thin = (p, tol) => { if (p.length < 5) return p; const keep = new Set([0, p.length - 1]), st = [[0, p.length - 1]]; if (p[0].join() === p.at(-1).join()) { const m = p.length >> 1; keep.add(m); st.splice(0, 1, [0, m], [m, p.length - 1]); }
  while (st.length) { const [a, b] = st.pop(), [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, L = Math.hypot(dx, dy) || 1; let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - ax) * dy - (p[i][1] - ay) * dx) / L; if (d > m) { m = d; k = i; } } if (m > tol) { keep.add(k); st.push([a, k], [k, b]); } }
  return p.filter((_, i) => keep.has(i)); };
const r4 = (p) => p.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]);
const head = dbf.readUInt16LE(8), len = dbf.readUInt16LE(10), F = []; for (let o = 32, at = 1; dbf[o] !== 13; o += 32) { F.push([dbf.toString('latin1', o, o + 11).replace(/\0.*/, ''), at, dbf[o + 16]]); at += dbf[o + 16]; }
const row = (i) => Object.fromEntries(F.map(([k, a, l]) => [k, dbf.toString('utf8', head + i * len + a, head + i * len + a + l).trim()]));
const BAY = ['San Francisco', 'San Mateo', 'Santa Clara', 'Alameda', 'Contra Costa', 'Marin', 'Solano', 'Napa', 'Sonoma', 'Santa Cruz', 'San Joaquin', 'Sacramento', 'Yolo'], land = [];
for (let p = 100, i = 0; p < shp.length; i++) { const size = shp.readInt32BE(p + 4) * 2, r = row(i), q = p + 8; if (r.STATEFP === '06' && BAY.includes(r.NAME)) { const n = shp.readInt32LE(q + 36), pts = shp.readInt32LE(q + 40), at = [...Array.from({ length: n }, (_, k) => shp.readInt32LE(q + 44 + k * 4)), pts], base = q + 44 + n * 4;
  for (let k = 0; k < n; k++) { const ring = []; for (let j = at[k]; j < at[k + 1]; j++) ring.push([shp.readDoubleLE(base + j * 16), shp.readDoubleLE(base + j * 16 + 8)]); land.push(r4(thin(ring, 0.0004))); } } p += 8 + size; }
const csv = (f) => { const [h, ...t] = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).map((l) => [...l.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1])); return t.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const line = (dir, ids) => { const by = {}; for (const s of csv(`${dir}/shapes.txt`)) (by[s.shape_id] ??= []).push([+s.shape_pt_lon, +s.shape_pt_lat, +s.shape_pt_sequence]); let best = []; for (const t of csv(`${dir}/trips.txt`)) if (ids.includes(t.route_id) && (by[t.shape_id]?.length ?? 0) > best.length) best = by[t.shape_id]; return r4(thin([...best].sort((a, b) => a[2] - b[2]).map((p) => p.slice(0, 2)), 0.0005)); };
const rail = { caltrain: line(ct, ['77119']), south: line(ct, ['77123']), yellow: line(ba, ['1', '2']), orange: line(ba, ['3', '4']), red: line(ba, ['7', '8']), blue: line(ba, ['11', '12']) };
const world = JSON.parse(fs.readFileSync(ne, 'utf8')).features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((p) => p[0].map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10])));
fs.writeFileSync('src/data/geo.json', JSON.stringify({ land, rail, world }) + '\n'); console.log(land.length, land.flat().length, Object.entries(rail).map(([k, v]) => `${k} ${v.length}`).join(' '), world.length);
