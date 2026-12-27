// Signed distance helpers. Coordinates are in plate units (1200 x 800, y down).
// Negative = inside the subject, positive = distance to its edge.
export const circle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;
export const ring = (cx, cy, r, w) => (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) - w / 2;
export const box = (cx, cy, w, h, r = 0, deg = 0) => {
  const a = (-deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return (x, y) => {
    const X = x - cx, Y = y - cy;
    const qx = Math.abs(X * c - Y * s) - w / 2 + r, qy = Math.abs(X * s + Y * c) - h / 2 + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };
};
export const seg = (x1, y1, x2, y2, w) => {
  const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy || 1;
  return (x, y) => {
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / l));
    return Math.hypot(x - x1 - t * dx, y - y1 - t * dy) - w / 2;
  };
};
export const line = (pts, w) => union(...pts.slice(1).map((p, i) => seg(...pts[i], ...p, w)));
export const poly = (pts, r = 0) => (x, y) => {
  let d = Infinity, inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[j];
    const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay;
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t));
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return (inside ? -d : d) - r;
};
export const union = (...f) => (x, y) => { let m = Infinity; for (const g of f) m = Math.min(m, g(x, y)); return m; };
export const inter = (...f) => (x, y) => { let m = -Infinity; for (const g of f) m = Math.max(m, g(x, y)); return m; };
export const cut = (a, ...b) => { const u = union(...b); return (x, y) => Math.max(a(x, y), -u(x, y)); };
/** Smooth union: neighbouring masses flow into each other. */
export const blend = (k, ...f) => (x, y) => {
  let d = f[0](x, y);
  for (let i = 1; i < f.length; i++) {
    const b = f[i](x, y), h = Math.max(0, Math.min(1, 0.5 + (0.5 * (b - d)) / k));
    d = b + (d - b) * h - k * h * (1 - h);
  }
  return d;
};
export const polar = (cx, cy, r, n, start = -90) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((start + (i * 360) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
export const arc = (cx, cy, r, from, to, n = 32) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
