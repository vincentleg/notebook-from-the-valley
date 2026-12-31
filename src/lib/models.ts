/** The arithmetic behind the small models of the essays. Pure functions, used at build, in the browser and in the tests. */

/** Heat carried away by a moving fluid: volume per second for P kilowatts and a rise of dT degrees. rho in kg/m³, cp in kJ/(kg·K). */
export const FLUIDS = { air: { rho: 1.2, cp: 1.005 }, water: { rho: 997, cp: 4.18 } };
export const flow = (kW: number, dT: number, f: keyof typeof FLUIDS) => kW / (FLUIDS[f].rho * FLUIDS[f].cp * dT);

/** The chance that every one of n independent parties says yes. */
export const allYes = (p: number, n: number) => p ** n;

/** Net energy of a computed saving, per year: what is really saved, less what the computing uses. Same unit throughout. */
export const net = (base: number, saved: number, rebound: number, compute: number) => base * saved * (1 - rebound) - compute;
/** The smallest saving, as a share of the base, that repays the computing. */
export const threshold = (base: number, rebound: number, compute: number) => (rebound >= 1 ? Infinity : compute / (base * (1 - rebound)));

/** A machine that works a share `busy` of the time at full power and draws a share `rest` of it otherwise. All results are relative to the same machine working without a pause: mean power, energy and machines per unit of work, and the share of the energy spent waiting. */
export const occupied = (busy: number, rest: number) => { const power = busy + rest * (1 - busy); return { power, energy: power / busy, machines: 1 / busy, waiting: (rest * (1 - busy)) / power }; };

/** Tries a person can afford, and the chance that at least one works. */
export const tries = (months: number, each: number) => Math.floor(months / each + 1e-9);
export const atLeastOne = (p: number, n: number) => 1 - (1 - p) ** n;

/** Chance that a service with n copies is down: all copies fail on their own, or a cause they share takes them together. beta is the share of failures that are shared. */
export const down = (q: number, n: number, beta: number) => { const own = q * (1 - beta), shared = n > 1 ? q * beta : 0; return n > 1 ? 1 - (1 - own ** n) * (1 - shared) : q; };

/** A small repeatable random generator, so that the same seed gives the same figures to everyone. */
export const random = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const normal = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
/** Nine people estimate one number. Each has a private clue, which is right on average and wrong by about `noise`. Four ways of reaching one answer; the result is the typical error over many groups.
 *  alone: one member decides. aloud: they speak in turn and lean on what they have heard. written: everyone writes first, then the answers are averaged. shared: written first, but a part of every clue comes from the same source. */
export function groups(way: 'alone' | 'aloud' | 'written' | 'shared', { n = 9, noise = 20, lean = 0.6, common = 0.5, runs = 4000, seed = 7 } = {}) {
  const r = random(seed); let sum = 0;
  for (let k = 0; k < runs; k++) {
    const same = normal(r) * noise, clue = Array.from({ length: n }, () => normal(r) * noise); let answer: number;
    if (way === 'alone') answer = clue[0];
    else if (way === 'written') answer = clue.reduce((a, b) => a + b, 0) / n;
    else if (way === 'shared') answer = clue.map((c) => Math.sqrt(1 - common) * c + Math.sqrt(common) * same).reduce((a, b) => a + b, 0) / n;
    else { const said: number[] = []; for (const c of clue) said.push(said.length ? lean * (said.reduce((a, b) => a + b, 0) / said.length) + (1 - lean) * c : c); answer = said.reduce((a, b) => a + b, 0) / n; }
    sum += answer * answer;
  }
  return Math.sqrt(sum / runs);
}
