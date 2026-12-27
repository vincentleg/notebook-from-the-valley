// One hand-composed subject per article. Each is an original drawing, stated as geometry.
// `topic` decides the ink; `ground: 'ink'` inverts the plate.
import { circle, ring, box, seg, line, poly, union, inter, cut, blend, polar, arc } from './sdf.mjs';

// Inks follow the colour code of US topographic sheets. `ramp`: ground to summit.
export const inks = {
  'silicon-valley': { ink: '#8A4B1C', ramp: ['#F1E8D3', '#EADBBB', '#E0C899', '#CFA76A', '#8A4B1C'], deep: '#4A2710' },
  'infrastructure-energy': { ink: '#B3261E', ramp: ['#F6E6DC', '#F0D3C4', '#E8B7A3', '#DB8A74', '#B3261E'], deep: '#5E130F' },
  'artificial-intelligence': { ink: '#6B3A82', ramp: ['#EEE8EF', '#E0D4E4', '#CDB9D5', '#A988B8', '#6B3A82'], deep: '#371C45' },
  'civilization-progress': { ink: '#1B6286', ramp: ['#E3EDEE', '#CFE0E4', '#B0CDD6', '#76A7BA', '#1B6286'], deep: '#0C3347' },
};

const star = (cx, cy, R, r, n = 5) => {
  const o = polar(cx, cy, R, n), i = polar(cx, cy, r, n, -90 + 180 / n);
  return poly(o.flatMap((p, k) => [p, i[k]]));
};
const cloud = (cx, cy, s) => blend(14 * s,
  circle(cx - 150 * s, cy + 30 * s, 80 * s), circle(cx - 40 * s, cy - 45 * s, 115 * s),
  circle(cx + 95 * s, cy - 10 * s, 95 * s), circle(cx + 185 * s, cy + 45 * s, 65 * s),
  box(cx + 15 * s, cy + 70 * s, 390 * s, 80 * s, 38 * s));
const pin = (x, y, s) => cut(blend(6 * s, circle(x, y - 62 * s, 44 * s), poly([[x - 38 * s, y - 42 * s], [x + 38 * s, y - 42 * s], [x, y + 26 * s]])), circle(x, y - 62 * s, 17 * s));
const pylon = (x, base, s) => {
  const P = (a, b) => [x + a * s, base - b * s];
  return union(
    line([P(-95, 0), P(-28, 300), P(-20, 560), P(0, 610), P(20, 560), P(28, 300), P(95, 0)], 13 * s),
    line([P(-150, 455), P(0, 500), P(150, 455), P(-150, 455)], 11 * s),
    line([P(-195, 340), P(0, 390), P(195, 340), P(-195, 340)], 11 * s),
    line([P(-79, 70), P(47, 215), P(-28, 300), P(24, 430)], 8 * s),
    line([P(79, 70), P(-47, 215), P(28, 300), P(-24, 430)], 8 * s));
};

const open = () => 1e6; // country with no subject: used until an article has its own plate
export const subjects = {
  'open-ground-silicon-valley': { topic: 'silicon-valley', alt: '', f: open },
  'open-ground-infrastructure-energy': { topic: 'infrastructure-energy', alt: '', f: open },
  'open-ground-artificial-intelligence': { topic: 'artificial-intelligence', alt: '', f: open },
  'open-ground-civilization-progress': { topic: 'civilization-progress', alt: '', f: open },
  // The mark at full scale: contours crossing a valley form a V, and an open notebook.
  'these-are-my-notes-from-the-valley': { topic: 'silicon-valley', alt: 'A deep V-shaped valley, drawn as a survey map; its two slopes also read as the pages of an open notebook.',
    f: union(poly([[190, 110], [330, 110], [600, 560], [600, 700]]), poly([[1010, 110], [870, 110], [600, 560], [600, 700]]), poly([[400, 110], [500, 110], [600, 290], [600, 440]]), poly([[800, 110], [700, 110], [600, 290], [600, 440]])) },
  // A round table and the people around it.
  'inside-garrys-list-discussing-californias-future-with-governor-newsom': { topic: 'silicon-valley', ground: 'ink', alt: 'A round table seen from above, ringed by eleven seats, one place left open.',
    f: union(circle(600, 400, 150), ...polar(600, 400, 268, 12).slice(1).map(([x, y]) => circle(x, y, 45))) },
  'nvidia-the-company-powering-the-ai-revolution': { topic: 'infrastructure-energy', ground: 'ink', alt: 'A processor seen from above: a square die divided into four blocks, with rows of contacts on each side.',
    f: union(cut(box(600, 400, 400, 400, 18), box(600, 400, 316, 316, 6)), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => box(600 + a * 72, 400 + b * 72, 118, 118, 6)),
      ...[-150, -90, -30, 30, 90, 150].flatMap((o) => [seg(600 + o, 130, 600 + o, 172, 26), seg(600 + o, 628, 600 + o, 670, 26), seg(330, 400 + o, 372, 400 + o, 26), seg(828, 400 + o, 870, 400 + o, 26)])) },
  'america-at-250-reflecting-on-independence-innovation-and-the-future': { topic: 'civilization-progress', ground: 'ink', alt: 'A five-pointed star rising from open country, with four smaller stars around it.',
    f: union(star(600, 420, 300, 122), star(240, 220, 70, 28), star(960, 220, 70, 28), star(170, 560, 48, 20), star(1030, 560, 48, 20)) },
  'andreessen-horowitz-the-name-you-hear-everywhere-in-silicon-valley': { topic: 'silicon-valley', alt: 'One large mass joined by thin ridges to a dozen smaller ones, like a hub and its network.',
    f: (() => { const n = [[230, 200, 46], [350, 590, 62], [170, 420, 34], [480, 150, 38], [760, 130, 54], [960, 260, 66], [1050, 450, 36], [900, 590, 50], [660, 690, 40], [450, 700, 26], [1090, 180, 26], [260, 720, 24]];
      return blend(20, circle(610, 400, 135), ...n.map(([x, y, r]) => circle(x, y, r)), ...n.map(([x, y]) => seg(610, 400, x, y, 11))); })() },
  'fei-fei-li-the-godmother-of-ai': { topic: 'artificial-intelligence', alt: 'An open eye drawn as terrain: the lids form a ridge around a circular iris and pupil.',
    f: (() => { const lens = (r) => inter(circle(600, 400 + r - 235, r), circle(600, 400 - r + 235, r)); const outer = lens(470), inner = lens(470);
      return union(cut(outer, (x, y) => inner(x, y) + 34), ring(600, 400, 142, 62), circle(600, 400, 54), ...arc(600, 640, 520, -128, -52, 8).map(([x, y], i) => { const a = ((-128 + i * 9.5) * Math.PI) / 180; return seg(x, y, x + 60 * Math.cos(a), y + 60 * Math.sin(a), 15); })); })() },
  'the-people-who-build-civilization-rarely-become-famous': { topic: 'civilization-progress', alt: 'A suspension bridge with two towers, its deck and cables traced in contour lines.',
    f: (() => { const cab = (x0, x1, y0, sag) => Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [x0 + (x1 - x0) * t, y0 + sag * 4 * t * (1 - t)]; });
      const h = []; for (let x = 400; x <= 800; x += 50) { const t = (x - 350) / 500; h.push(seg(x, 170 + 280 * 4 * t * (1 - t), x, 520, 7)); }
      return union(box(600, 530, 1300, 34), box(350, 420, 46, 520, 4), box(850, 420, 46, 520, 4), line(cab(350, 850, 170, 280), 15), line([[350, 170], [60, 520]], 15), line([[850, 170], [1140, 520]], 15), ...h, ...[[150, 412], [220, 327], [285, 249]].flatMap(([x, y]) => [seg(x, y, x, 520, 7), seg(1200 - x, y, 1200 - x, 520, 7)])); })() },
  'why-infrastructure-is-becoming-the-most-important-technology-sector-of-the-ai-era': { topic: 'infrastructure-energy', alt: 'Three transmission towers receding across a plain, joined by sagging power lines.',
    f: (() => { const w = (x0, y0, x1, y1, s) => line(Array.from({ length: 17 }, (_, i) => { const t = i / 16; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + s * 4 * t * (1 - t)]; }), 6);
      return union(pylon(360, 740, 1.05), pylon(780, 700, 0.72), pylon(1040, 670, 0.48), w(565, 383, 920, 455, 50), w(518, 262, 888, 372, 50), w(920, 455, 1134, 507, 24), w(888, 372, 1112, 452, 24), w(-40, 330, 155, 383, 40), w(-40, 220, 202, 262, 40)); })() },
  'we-are-living-through-the-second-age-of-engineering': { topic: 'civilization-progress', alt: 'Two interlocking gears, one large and one small.',
    f: (() => { const gear = (cx, cy, r, n, hole, off = 0) => cut(union(circle(cx, cy, r), ...polar(cx, cy, r + 14, n, off).map(([x, y], i) => box(x, y, 62, 50, 6, off + (i * 360) / n))), circle(cx, cy, hole));
      return union(gear(450, 420, 235, 14, 95), gear(868, 292, 124, 8, 48, 12)); })() },
  'visiting-apple-park-where-vision-becomes-reality': { topic: 'silicon-valley', alt: 'A vast circular building seen from above, a single unbroken ring in a planted landscape.',
    f: union(ring(600, 400, 262, 84), ring(600, 400, 262, 14), circle(560, 440, 26), circle(660, 350, 18), circle(620, 480, 14)) },
  'one-year-in-silicon-valley': { topic: 'silicon-valley', alt: 'Twelve hills arranged in a circle and growing in size, one for each month of a year.',
    f: union(...polar(600, 400, 258, 12).map(([x, y], i) => circle(x, y, 22 + i * 3.6)), circle(600, 400, 40)) },
  'sam-altman-the-face-of-the-ai-era': { topic: 'artificial-intelligence', ground: 'ink', alt: 'A half-risen sun over a long, banded horizon.',
    f: union(inter(circle(600, 480, 250), box(600, 230, 700, 500)), ...[[530, 1040, 30], [592, 860, 24], [646, 640, 18], [692, 400, 13]].map(([y, w, h]) => box(600, y, w, h, h / 2))) },
  'what-nvidia-gtc-ces-google-i-o-and-dell-technologies-world-reveal-about-the-next-decade-of-computing': { topic: 'artificial-intelligence', alt: 'Four separate peaks of different heights whose lower slopes merge into one massif.',
    f: blend(110, circle(330, 300, 120), circle(640, 250, 150), circle(500, 540, 105), circle(870, 480, 165)) },
  'the-invisible-university-of-silicon-valley': { topic: 'silicon-valley', alt: 'An arcade of five arches, like a university cloister, with the ground showing through.',
    f: cut(box(600, 420, 1060, 440, 4), ...[0, 1, 2, 3, 4].map((i) => union(circle(200 + i * 200, 420, 68), box(200 + i * 200, 540, 136, 240)))) },
  'y-combinator-silicon-valleys-ultimate-startup-stamp-of-approval': { topic: 'silicon-valley', alt: 'A scalloped seal, like a stamp of approval, enclosing an upward chevron.',
    f: union(cut(blend(6, circle(600, 400, 262), ...polar(600, 400, 262, 24).map(([x, y]) => circle(x, y, 30))), circle(600, 400, 214)), line([[490, 450], [600, 330], [710, 450]], 54), ring(600, 400, 188, 9)) },
  'luma-the-app-that-taught-me-how-silicon-valley-really-works': { topic: 'silicon-valley', ground: 'ink', alt: 'Location pins of many sizes scattered across a map, linked by a walking route.',
    f: union(...[[230, 330, 1.25], [430, 590, 1.6], [600, 300, 2.3], [820, 620, 1.35], [980, 360, 1.7], [140, 640, 0.8], [1090, 640, 0.8], [830, 220, 0.8], [390, 200, 0.7]].map((p) => pin(...p)), line([[230, 385], [430, 650], [600, 385], [820, 680], [980, 430]], 7)) },
  'what-silicon-valley-taught-me-about-ambition': { topic: 'silicon-valley', alt: 'A stair of seven steps climbing to the right, each higher than the last.',
    f: union(...[0, 1, 2, 3, 4, 5, 6].map((i) => box(210 + i * 130, 690 - (40 + i * 82) / 2, 104, 40 + i * 82, 3))) },
  'why-the-most-valuable-people-in-silicon-valley-are-not-specialists': { topic: 'silicon-valley', alt: 'Three overlapping circles with the shared center raised above the rest.',
    f: (() => { const [a, b, c] = polar(600, 425, 135, 3).map(([x, y]) => [x, y]); const R = 205;
      return union(ring(...a, R, 34), ring(...b, R, 34), ring(...c, R, 34), (x, y) => inter(circle(...a, R), circle(...b, R), circle(...c, R))(x, y) + 34); })() },
  'building-ai-infrastructure-between-europe-and-silicon-valley': { topic: 'infrastructure-energy', alt: 'Two coastlines facing each other across an ocean, joined by undersea cables.',
    f: union(blend(60, circle(60, 200, 190), circle(130, 430, 150), circle(20, 660, 210), circle(240, 330, 70)), blend(60, circle(1130, 180, 170), circle(1080, 420, 130), circle(1190, 640, 220), circle(960, 520, 60)),
      ...[[215, 190, 985, 200, -70], [300, 345, 965, 400, 40], [265, 470, 920, 530, 90], [205, 610, 990, 640, 60]].map(([x0, y0, x1, y1, s]) => line(Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + s * Math.sin(t * Math.PI * 2)]; }), 13))) },
  'longevity-and-the-rise-of-the-human-operating-system': { topic: 'civilization-progress', alt: 'A double helix lying across the sheet, its two strands joined by rungs.',
    f: (() => { const p = (o) => Array.from({ length: 73 }, (_, i) => { const x = 60 + i * 15; return [x, 400 + 165 * Math.sin((x / 1080) * Math.PI * 4 + o)]; }); const a = p(0), b = p(Math.PI);
      return union(line(a, 38), line(b, 38), ...a.map((q, i) => [q, b[i]]).filter((_, i) => i % 4 === 2).map(([q, r]) => seg(...q, ...r, 12))); })() },
  'the-rise-of-physical-ai': { topic: 'artificial-intelligence', alt: 'An articulated robotic arm on a pedestal, reaching out with an open gripper.',
    f: union(box(330, 700, 300, 60, 8), poly([[260, 672], [400, 672], [375, 560], [285, 560]]), cut(circle(330, 540, 74), circle(330, 540, 24)), seg(345, 490, 500, 235, 62), cut(circle(515, 215, 66), circle(515, 215, 21)), seg(570, 232, 800, 330, 48), cut(circle(830, 344, 50), circle(830, 344, 16)), seg(850, 385, 880, 450, 34), line([[800, 520], [835, 462], [930, 452], [975, 495]], 26), line([[800, 520], [822, 600]], 24), line([[975, 495], [965, 578]], 24)) },
  'cloud-edge-and-the-new-geography-of-intelligence': { topic: 'infrastructure-energy', ground: 'ink', alt: 'A cloud above, with lines descending to a row of small local nodes on the ground.',
    f: union(cloud(600, 270, 1.25), ...[[180, 640, 26], [330, 690, 34], [470, 620, 24], [610, 690, 40], [760, 625, 26], [890, 690, 34], [1030, 640, 26]].flatMap(([x, y, s]) => [box(x, y, s * 2, s * 2, 4), seg(x, y, 600 + (x - 600) * 0.45, 370, 6)])) },
  'in-silicon-valley-networking-is-the-new-nightlife': { topic: 'silicon-valley', ground: 'ink', alt: 'A crescent moon above a scatter of small lights gathered in groups.',
    f: union(cut(circle(570, 310, 215), circle(665, 255, 190)), ...[[180, 640, 24], [232, 668, 18], [196, 700, 16], [400, 660, 20], [446, 690, 26], [410, 720, 14], [640, 640, 18], [690, 668, 28], [738, 640, 16], [700, 722, 16], [900, 650, 26], [950, 690, 18], [1000, 655, 20], [1045, 700, 14], [230, 200, 10], [330, 120, 7], [900, 160, 10], [1010, 300, 7], [850, 400, 8], [170, 400, 8]].map((c) => circle(...c))) },
  'ai-energy-and-water-the-sustainability-challenge-nobody-talks-about': { topic: 'infrastructure-energy', alt: 'A drop of water with a bolt of electricity cut through its center.',
    f: cut(blend(30, circle(600, 480, 220), poly([[410, 385], [600, 60], [790, 385]])), poly([[640, 300], [500, 520], [590, 520], [555, 660], [705, 440], [612, 440]])) },
  'waymo-the-first-time-i-felt-like-i-was-living-in-the-future': { topic: 'artificial-intelligence', alt: 'A car in profile with a sensor dome on its roof and scanning rings around it.',
    f: union(cut(poly([[215, 560], [215, 455], [290, 420], [400, 400], [500, 285], [770, 285], [885, 400], [985, 425], [1000, 560]], 14), poly([[455, 400], [522, 320], [620, 320], [620, 400]]), poly([[655, 400], [655, 320], [752, 320], [828, 400]]), circle(370, 565, 88), circle(840, 565, 88)), ring(370, 565, 48, 42), ring(840, 565, 48, 42), box(632, 258, 70, 34, 6), circle(632, 232, 32),
      ...[120, 185, 255].map((r) => line(arc(632, 232, r, -158, -22, 24), 9))) },
  'the-future-will-not-run-entirely-in-the-cloud': { topic: 'infrastructure-energy', alt: 'A single large mass at left breaking up into ever smaller units as it spreads to the right.',
    f: (() => { const s = [blend(30, circle(150, 400, 235), circle(200, 230, 130), circle(230, 570, 120))]; let k = 0;
      for (let c = 0; c < 8; c++) for (let r = 0; r < 7; r++) { const q = ((++k * 7919) % 13) / 13; const sz = 74 - c * 7.5 - q * 10; s.push(box(455 + c * 96, 112 + r * 96, sz, sz, 3)); }
      return union(...s); })() },
};
