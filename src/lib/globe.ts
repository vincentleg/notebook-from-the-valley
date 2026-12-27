// An orthographic globe drawn with lines only: coasts, and land engraved as parallels. The same code runs at build time and in the browser.
export interface Globe { coast: number[][]; land: [number, [number, number][]][] }
export const R = 300, C = 320, rad = Math.PI / 180;
/** Screen position of a point, and whether it is on the near side. */
export const project = (lon: number, lat: number, lon0: number, lat0: number): [number, number, boolean] => {
  const l = (lon - lon0) * rad, p = lat * rad, q = lat0 * rad, c = Math.cos(p), z = Math.sin(q) * Math.sin(p) + Math.cos(q) * c * Math.cos(l);
  return [C + R * c * Math.sin(l), C - R * (Math.cos(q) * Math.sin(p) - Math.sin(q) * c * Math.cos(l)), z > 0];
};
const line = (pts: [number, number][], lon0: number, lat0: number) => { let d = '', on = false; for (const [a, b] of pts) { const [x, y, v] = project(a, b, lon0, lat0); if (v) d += `${on ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; on = v; } return d; };
const steps = (a: number, b: number, s: number) => { const n = Math.max(1, Math.ceil((b - a) / s)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
export const grid = (lon0: number, lat0: number) => [...steps(-60, 60, 30).map((lat) => line(steps(-180, 180, 6).map((l) => [l, lat]), lon0, lat0)), ...steps(-180, 150, 30).map((lon) => line(steps(-80, 80, 5).map((l) => [lon, l]), lon0, lat0))].join('');
export const coast = (g: Globe, lon0: number, lat0: number) => g.coast.map((r) => { const p: [number, number][] = []; for (let i = 0; i < r.length; i += 2) p.push([r[i], r[i + 1]]); return line(p, lon0, lat0); }).join('');
export const land = (g: Globe, lon0: number, lat0: number) => g.land.map(([lat, s]) => s.map(([a, b]) => line(steps(a, b, 5).map((l) => [l, lat]), lon0, lat0)).join('')).join('');
