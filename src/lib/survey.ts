/** Contour lines as plain paths: used for section edges, the hover trace and dividers. Deterministic, computed at build. */
const wave = (x: number, s: number, k: number) => 0.5 + 0.27 * Math.sin(x * 2.1 + s) + 0.16 * Math.sin(x * 4.7 + s * 1.9 + k * 0.35) + 0.07 * Math.sin(x * 9.3 + s * 0.6 - k * 0.2);
/** A profile across a 1000-wide sheet of height h, k steps above the ground line. */
export function profile(seed: number, h: number, k = 0, gap = 9): string {
  const p: string[] = []; for (let i = 0; i <= 50; i++) p.push(`${i ? 'L' : 'M'}${i * 20} ${Math.round((h - 6 - wave(i / 12, seed, k) * (h - 6 - 5 * gap) * (1 - k * 0.07) - k * gap) * 10) / 10}`); return p.join('');
}
