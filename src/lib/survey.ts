/** Contour lines as plain paths: used for section edges, the hover trace and dividers. Deterministic, computed at build. */
const wave = (x: number, s: number, k: number) => 0.5 + 0.27 * Math.sin(x * 2.1 + s) + 0.16 * Math.sin(x * 4.7 + s * 1.9 + k * 0.35) + 0.07 * Math.sin(x * 9.3 + s * 0.6 - k * 0.2);
/** A profile across a 1000-wide sheet of height h, k steps above the ground line. */
export function profile(seed: number, h: number, k = 0, gap = 9): string {
  const p: string[] = []; for (let i = 0; i <= 50; i++) p.push(`${i ? 'L' : 'M'}${i * 20} ${Math.round((h - 6 - wave(i / 12, seed, k) * (h - 6 - 5 * gap) * (1 - k * 0.07) - k * gap) * 10) / 10}`); return p.join('');
}

/** The same drawing in fewer characters: whole units (maps are drawn on a 1000-unit sheet, so half a pixel at most), relative steps, no points on top of each other and no specks. */
export function compact(d: string): string {
  let out = ''; const R = Math.round;
  for (const sub of d.match(/M[^M]*/g) ?? []) {
    const seg = [...sub.matchAll(/([MLQZ])([^MLQZ]*)/g)].map(([, c, a]) => [c, (a.match(/-?\d*\.?\d+/g) ?? []).map((n) => R(+n))] as const);
    if (seg.some(([c, a]) => (c === 'Z' ? a.length > 0 : a.length % (c === 'Q' ? 4 : 2) || !a.length))) throw new Error('compact: a path command it does not know');
    let x = 0, y = 0, s = '', last = '', xs: number[] = [], ys: number[] = [];
    const put = (c: string, v: number[]) => { s += (c === last ? (v[0] < 0 ? '' : ' ') : c) + v.map((n, i) => (i && n >= 0 ? ' ' : '') + n).join(''); last = c; };
    for (const [c, a] of seg) {
      if (c === 'Z') { s += 'z'; last = ''; continue; }
      const step = c === 'Q' ? 4 : 2; for (let i = 0; i < a.length; i += step) {
        const p = a.slice(i, i + step), nx = p[step - 2], ny = p[step - 1];
        if (c === 'M' && !i) put('M', p); else if (c === 'Q') { if (nx !== x || ny !== y) put('q', [p[0] - x, p[1] - y, nx - x, ny - y]); } else if (nx !== x || ny !== y) put('l', [nx - x, ny - y]);
        x = nx; y = ny; xs.push(x); ys.push(y);
      }
    }
    const span = (v: number[]) => Math.max(...v) - Math.min(...v); if (span(xs) + span(ys) > 2) out += s;
  }
  return out;
}
