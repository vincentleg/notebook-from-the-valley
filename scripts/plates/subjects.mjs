// One hand-composed subject per article. Each is an original drawing, stated as geometry.
// `topic` decides the ink; `ground: 'ink'` inverts the plate.
import { circle, ring, box, seg, line, poly, union, inter, cut, blend, polar, arc } from './sdf.mjs';
import { accelerator, floors } from './drawings.mjs';

// Inks follow the colour code of US topographic sheets. `ramp`: ground to summit.
export const inks = {
  'entrepreneurship': { ink: '#8A4B1C', ramp: ['#F1E8D3', '#EADBBB', '#E0C899', '#CFA76A', '#8A4B1C'], deep: '#4A2710' },
  'infrastructure-energy': { ink: '#B3261E', ramp: ['#F6E6DC', '#F0D3C4', '#E8B7A3', '#DB8A74', '#B3261E'], deep: '#5E130F' },
  'artificial-intelligence': { ink: '#6B3A82', ramp: ['#EEE8EF', '#E0D4E4', '#CDB9D5', '#A988B8', '#6B3A82'], deep: '#371C45' },
  'space-exploration': { ink: '#3B4A94', ramp: ['#ECEEF6', '#D8DCEE', '#BCC3E0', '#8894C8', '#3B4A94'], deep: '#1A2350' },
  'emerging-technology': { ink: '#0F6B62', ramp: ['#E4EFEC', '#CDE3DE', '#A9CFC7', '#69A89E', '#0F6B62'], deep: '#083A36' },
  'mobility-engineering': { ink: '#A03E0A', ramp: ['#F8EADB', '#F3DAC2', '#E9BE98', '#D6915B', '#A03E0A'], deep: '#521F05' },
  'national-security': { ink: '#4A5A2C', ramp: ['#ECEFDF', '#DDE2C8', '#C2CBA0', '#93A166', '#4A5A2C'], deep: '#27310F' },
  'american-culture': { ink: '#A02A52', ramp: ['#F7E6EA', '#F1D3DB', '#E4B1BF', '#CC7C95', '#A02A52'], deep: '#561128' },
  'personal-field-notes': { ink: '#6F5410', ramp: ['#F5EFD9', '#EDE2BE', '#DFCD93', '#BFA452', '#6F5410'], deep: '#3C2D06' },
  'science-research': { ink: '#3F4F5E', ramp: ['#EDF0F2', '#D9E0E5', '#BCC7CF', '#8496A4', '#3F4F5E'], deep: '#1C262F' },
  'california': { ink: '#A65F00', ramp: ['#FBF0D6', '#F8DFA8', '#EFC673', '#D99A35', '#A65F00'], deep: '#4F2C00' },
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

const open = () => 1e6; // country with no subject: used until an article has its own plate
export const subjects = {
  'open-ground-entrepreneurship': { topic: 'entrepreneurship', alt: '', f: open },
  'open-ground-infrastructure-energy': { topic: 'infrastructure-energy', alt: '', f: open },
  'open-ground-artificial-intelligence': { topic: 'artificial-intelligence', alt: '', f: open },
  'open-ground-civilization-progress': { topic: 'civilization-progress', alt: '', f: open },
  'open-ground-space-exploration': { topic: 'space-exploration', alt: '', f: open },
  'open-ground-emerging-technology': { topic: 'emerging-technology', alt: '', f: open },
  'open-ground-mobility-engineering': { topic: 'mobility-engineering', alt: '', f: open },
  'open-ground-national-security': { topic: 'national-security', alt: '', f: open },
  'open-ground-american-culture': { topic: 'american-culture', alt: '', f: open },
  'open-ground-science-research': { topic: 'science-research', alt: '', f: open },
  'open-ground-california': { topic: 'california', alt: '', f: open },
  'open-ground-personal-field-notes': { topic: 'personal-field-notes', alt: '', f: open },
  // The mark at full scale: contours crossing a valley form a V, and an open notebook.
  'these-are-my-notes-from-the-valley': { topic: 'personal-field-notes', alt: 'A deep V-shaped valley, drawn as a survey map; its two slopes also read as the pages of an open notebook.',
    f: union(poly([[190, 110], [330, 110], [600, 560], [600, 700]]), poly([[1010, 110], [870, 110], [600, 560], [600, 700]]), poly([[400, 110], [500, 110], [600, 290], [600, 440]]), poly([[800, 110], [700, 110], [600, 290], [600, 440]])) },
  // A round table and the people around it.
  'inside-garrys-list-discussing-californias-future-with-governor-newsom': { topic: 'american-culture', ground: 'ink', alt: 'A round table seen from above, ringed by eleven seats, one place left open.',
    f: union(circle(600, 400, 150), ...polar(600, 400, 268, 12).slice(1).map(([x, y]) => circle(x, y, 45))) },
  'nvidia-the-company-powering-the-ai-revolution': { topic: 'infrastructure-energy', ground: 'ink', kind: 'drawing', alt: 'Schematic of an AI accelerator seen from above: two processor dies, eight memory stacks and hundreds of traces fanning out.', svg: accelerator },
  'america-at-250-reflecting-on-independence-innovation-and-the-future': { topic: 'civilization-progress', ground: 'ink', alt: 'A five-pointed star rising from open country, with four smaller stars around it.',
    f: union(star(600, 420, 300, 122), star(240, 220, 70, 28), star(960, 220, 70, 28), star(170, 560, 48, 20), star(1030, 560, 48, 20)) },
  'andreessen-horowitz-the-name-you-hear-everywhere-in-silicon-valley': { topic: 'entrepreneurship', alt: 'One large mass joined by thin ridges to a dozen smaller ones, like a hub and its network.',
    f: (() => { const n = [[230, 200, 46], [350, 590, 62], [170, 420, 34], [480, 150, 38], [760, 130, 54], [960, 260, 66], [1050, 450, 36], [900, 590, 50], [660, 690, 40], [450, 700, 26], [1090, 180, 26], [260, 720, 24]];
      return blend(20, circle(610, 400, 135), ...n.map(([x, y, r]) => circle(x, y, r)), ...n.map(([x, y]) => seg(610, 400, x, y, 11))); })() },
  'fei-fei-li-the-godmother-of-ai': { topic: 'artificial-intelligence', alt: 'An open eye drawn as terrain: the lids form a ridge around a circular iris and pupil.',
    f: (() => { const lens = (r) => inter(circle(600, 400 + r - 235, r), circle(600, 400 - r + 235, r)); const outer = lens(470), inner = lens(470);
      return union(cut(outer, (x, y) => inner(x, y) + 34), ring(600, 400, 142, 62), circle(600, 400, 54), ...arc(600, 640, 520, -128, -52, 8).map(([x, y], i) => { const a = ((-128 + i * 9.5) * Math.PI) / 180; return seg(x, y, x + 60 * Math.cos(a), y + 60 * Math.sin(a), 15); })); })() },
  'the-people-who-build-civilization-rarely-become-famous': { topic: 'civilization-progress', alt: 'A suspension bridge with two towers, its deck and cables traced in contour lines.',
    f: (() => { const cab = (x0, x1, y0, sag) => Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [x0 + (x1 - x0) * t, y0 + sag * 4 * t * (1 - t)]; });
      const h = []; for (let x = 400; x <= 800; x += 50) { const t = (x - 350) / 500; h.push(seg(x, 170 + 280 * 4 * t * (1 - t), x, 520, 7)); }
      return union(box(600, 530, 1300, 34), box(350, 420, 46, 520, 4), box(850, 420, 46, 520, 4), line(cab(350, 850, 170, 280), 15), line([[350, 170], [60, 520]], 15), line([[850, 170], [1140, 520]], 15), ...h, ...[[150, 412], [220, 327], [285, 249]].flatMap(([x, y]) => [seg(x, y, x, 520, 7), seg(1200 - x, y, 1200 - x, 520, 7)])); })() },
  'we-are-living-through-the-second-age-of-engineering': { topic: 'civilization-progress', alt: 'Two interlocking gears, one large and one small.',
    f: (() => { const gear = (cx, cy, r, n, hole, off = 0) => cut(union(circle(cx, cy, r), ...polar(cx, cy, r + 14, n, off).map(([x, y], i) => box(x, y, 62, 50, 6, off + (i * 360) / n))), circle(cx, cy, hole));
      return union(gear(450, 420, 235, 14, 95), gear(868, 292, 124, 8, 48, 12)); })() },
  'visiting-apple-park-where-vision-becomes-reality': { topic: 'american-culture', alt: 'A vast circular building seen from above, a single unbroken ring in a planted landscape.',
    f: union(ring(600, 400, 262, 84), ring(600, 400, 262, 14), circle(560, 440, 26), circle(660, 350, 18), circle(620, 480, 14)) },
  'one-year-in-silicon-valley': { topic: 'personal-field-notes', alt: 'Twelve hills arranged in a circle and growing in size, one for each month of a year.',
    f: union(...polar(600, 400, 258, 12).map(([x, y], i) => circle(x, y, 22 + i * 3.6)), circle(600, 400, 40)) },
  'sam-altman-the-face-of-the-ai-era': { topic: 'artificial-intelligence', ground: 'ink', alt: 'A half-risen sun over a long, banded horizon.',
    f: union(inter(circle(600, 480, 250), box(600, 230, 700, 500)), ...[[530, 1040, 30], [592, 860, 24], [646, 640, 18], [692, 400, 13]].map(([y, w, h]) => box(600, y, w, h, h / 2))) },
  'what-nvidia-gtc-ces-google-i-o-and-dell-technologies-world-reveal-about-the-next-decade-of-computing': { topic: 'emerging-technology', alt: 'Four separate peaks of different heights whose lower slopes merge into one massif.',
    f: blend(110, circle(330, 300, 120), circle(640, 250, 150), circle(500, 540, 105), circle(870, 480, 165)) },
  'the-invisible-university-of-silicon-valley': { topic: 'entrepreneurship', alt: 'An arcade of five arches, like a university cloister, with the ground showing through.',
    f: cut(box(600, 420, 1060, 440, 4), ...[0, 1, 2, 3, 4].map((i) => union(circle(200 + i * 200, 420, 68), box(200 + i * 200, 540, 136, 240)))) },
  'y-combinator-silicon-valleys-ultimate-startup-stamp-of-approval': { topic: 'entrepreneurship', alt: 'A scalloped seal, like a stamp of approval, enclosing an upward chevron.',
    f: union(cut(blend(6, circle(600, 400, 262), ...polar(600, 400, 262, 24).map(([x, y]) => circle(x, y, 30))), circle(600, 400, 214)), line([[490, 450], [600, 330], [710, 450]], 54), ring(600, 400, 188, 9)) },
  'luma-the-app-that-taught-me-how-silicon-valley-really-works': { topic: 'entrepreneurship', ground: 'ink', alt: 'Location pins of many sizes scattered across a map, linked by a walking route.',
    f: union(...[[230, 330, 1.25], [430, 590, 1.6], [600, 300, 2.3], [820, 620, 1.35], [980, 360, 1.7], [140, 640, 0.8], [1090, 640, 0.8], [830, 220, 0.8], [390, 200, 0.7]].map((p) => pin(...p)), line([[230, 385], [430, 650], [600, 385], [820, 680], [980, 430]], 7)) },
  'what-silicon-valley-taught-me-about-ambition': { topic: 'entrepreneurship', alt: 'A stair of seven steps climbing to the right, each higher than the last.',
    f: union(...[0, 1, 2, 3, 4, 5, 6].map((i) => box(210 + i * 130, 690 - (40 + i * 82) / 2, 104, 40 + i * 82, 3))) },
  'why-the-most-valuable-people-in-silicon-valley-are-not-specialists': { topic: 'entrepreneurship', alt: 'Three overlapping circles with the shared center raised above the rest.',
    f: (() => { const [a, b, c] = polar(600, 425, 135, 3).map(([x, y]) => [x, y]); const R = 205;
      return union(ring(...a, R, 34), ring(...b, R, 34), ring(...c, R, 34), (x, y) => inter(circle(...a, R), circle(...b, R), circle(...c, R))(x, y) + 34); })() },
  'building-ai-infrastructure-between-europe-and-silicon-valley': { topic: 'infrastructure-energy', alt: 'Two coastlines facing each other across an ocean, joined by undersea cables.',
    f: union(blend(60, circle(60, 200, 190), circle(130, 430, 150), circle(20, 660, 210), circle(240, 330, 70)), blend(60, circle(1130, 180, 170), circle(1080, 420, 130), circle(1190, 640, 220), circle(960, 520, 60)),
      ...[[215, 190, 985, 200, -70], [300, 345, 965, 400, 40], [265, 470, 920, 530, 90], [205, 610, 990, 640, 60]].map(([x0, y0, x1, y1, s]) => line(Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + s * Math.sin(t * Math.PI * 2)]; }), 13))) },
  'longevity-and-the-rise-of-the-human-operating-system': { topic: 'civilization-progress', alt: 'A double helix lying across the sheet, its two strands joined by rungs.',
    f: (() => { const p = (o) => Array.from({ length: 73 }, (_, i) => { const x = 60 + i * 15; return [x, 400 + 165 * Math.sin((x / 1080) * Math.PI * 4 + o)]; }); const a = p(0), b = p(Math.PI);
      return union(line(a, 38), line(b, 38), ...a.map((q, i) => [q, b[i]]).filter((_, i) => i % 4 === 2).map(([q, r]) => seg(...q, ...r, 12))); })() },
  'the-rise-of-physical-ai': { topic: 'emerging-technology', alt: 'An articulated robotic arm on a pedestal, reaching out with an open gripper.',
    f: union(box(330, 700, 300, 60, 8), poly([[260, 672], [400, 672], [375, 560], [285, 560]]), cut(circle(330, 540, 74), circle(330, 540, 24)), seg(345, 490, 500, 235, 62), cut(circle(515, 215, 66), circle(515, 215, 21)), seg(570, 232, 800, 330, 48), cut(circle(830, 344, 50), circle(830, 344, 16)), seg(850, 385, 880, 450, 34), line([[800, 520], [835, 462], [930, 452], [975, 495]], 26), line([[800, 520], [822, 600]], 24), line([[975, 495], [965, 578]], 24)) },
  'cloud-edge-and-the-new-geography-of-intelligence': { topic: 'infrastructure-energy', ground: 'ink', kind: 'drawing', alt: 'Four stacked floors joined by vertical lines: small devices at the bottom, one very large building at the top.', svg: floors },
  'in-silicon-valley-networking-is-the-new-nightlife': { topic: 'personal-field-notes', ground: 'ink', alt: 'A crescent moon above a scatter of small lights gathered in groups.',
    f: union(cut(circle(570, 310, 215), circle(665, 255, 190)), ...[[180, 640, 24], [232, 668, 18], [196, 700, 16], [400, 660, 20], [446, 690, 26], [410, 720, 14], [640, 640, 18], [690, 668, 28], [738, 640, 16], [700, 722, 16], [900, 650, 26], [950, 690, 18], [1000, 655, 20], [1045, 700, 14], [230, 200, 10], [330, 120, 7], [900, 160, 10], [1010, 300, 7], [850, 400, 8], [170, 400, 8]].map((c) => circle(...c))) },
  'ai-energy-and-water-the-sustainability-challenge-nobody-talks-about': { topic: 'infrastructure-energy', alt: 'A drop of water with a bolt of electricity cut through its center.',
    f: cut(blend(30, circle(600, 480, 220), poly([[410, 385], [600, 60], [790, 385]])), poly([[640, 300], [500, 520], [590, 520], [555, 660], [705, 440], [612, 440]])) },
  'waymo-the-first-time-i-felt-like-i-was-living-in-the-future': { topic: 'mobility-engineering', alt: 'A car in profile with a sensor dome on its roof and scanning rings around it.',
    f: union(cut(poly([[215, 560], [215, 455], [290, 420], [400, 400], [500, 285], [770, 285], [885, 400], [985, 425], [1000, 560]], 14), poly([[455, 400], [522, 320], [620, 320], [620, 400]]), poly([[655, 400], [655, 320], [752, 320], [828, 400]]), circle(370, 565, 88), circle(840, 565, 88)), ring(370, 565, 48, 42), ring(840, 565, 48, 42), box(632, 258, 70, 34, 6), circle(632, 232, 32),
      ...[120, 185, 255].map((r) => line(arc(632, 232, r, -158, -22, 24), 9))) },
  'the-future-will-not-run-entirely-in-the-cloud': { topic: 'infrastructure-energy', alt: 'A single large mass at left breaking up into ever smaller units as it spreads to the right.',
    f: (() => { const s = [blend(30, circle(150, 400, 235), circle(200, 230, 130), circle(230, 570, 120))]; let k = 0;
      for (let c = 0; c < 8; c++) for (let r = 0; r < 7; r++) { const q = ((++k * 7919) % 13) / 13; const sz = 74 - c * 7.5 - q * 10; s.push(box(455 + c * 96, 112 + r * 96, sz, sz, 3)); }
      return union(...s); })() },
  // Winter 2026.
  'an-evening-with-openai-in-san-francisco': { topic: 'artificial-intelligence', ground: 'ink', alt: 'A small tent pitched on open ground under a sky of scattered stars.',
    f: union(cut(poly([[330, 610], [600, 250], [870, 610]], 6), poly([[540, 612], [600, 400], [660, 612]])), seg(600, 262, 572, 222, 12), seg(600, 262, 628, 222, 12), seg(320, 606, 250, 650, 9), seg(880, 606, 950, 650, 9), ...[[180, 170, 13], [300, 300, 7], [390, 130, 9], [520, 90, 7], [700, 140, 14], [820, 240, 8], [930, 110, 9], [1040, 270, 13], [1090, 440, 7], [120, 410, 9], [990, 390, 6]].map((c) => circle(...c))) },
  'from-gpt-6-astra-to-gpt-6-3-the-changing-economics-of-ai-work': { topic: 'artificial-intelligence', alt: 'Three stacks of coins, each lower than the one before, with a single check mark standing above the last.',
    f: union(...[[270, 7], [520, 4], [770, 2]].flatMap(([x, n]) => Array.from({ length: n }, (_, i) => box(x, 640 - i * 62, 190, 46, 20))), line([[700, 380], [762, 448], [900, 268]], 46)) },
  'judging-innovation-beyond-the-pitch': { topic: 'emerging-technology', alt: 'A balance with two pans: a large, hollow ring on the raised side and a small solid block on the lowered one.',
    f: union(seg(600, 200, 600, 650, 26), box(600, 662, 250, 34, 10), seg(310, 232, 890, 330, 22), circle(600, 281, 34), seg(310, 232, 235, 440, 7), seg(310, 232, 385, 440, 7), seg(890, 330, 815, 540, 7), seg(890, 330, 965, 540, 7), box(310, 452, 210, 24, 12), box(890, 552, 210, 24, 12), ring(310, 350, 62, 20), box(890, 496, 84, 84, 5)) },
  'the-french-ecosystem-inside-silicon-valley': { topic: 'entrepreneurship', alt: 'A suspension bridge between a hexagon, the usual shorthand for France, and a V-shaped valley.',
    f: union(poly(polar(215, 400, 165, 6, -90)), poly([[845, 270], [905, 270], [985, 470], [1065, 270], [1125, 270], [1010, 555], [960, 555]]), seg(350, 500, 920, 500, 16), seg(480, 250, 480, 580, 22), seg(770, 250, 770, 580, 22), line(Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [480 + 290 * t, 255 + 215 * (1 - (2 * t - 1) ** 2)]; }), 9), line([[350, 470], [480, 255]], 9), line([[770, 255], [905, 470]], 9), ...[530, 578, 625, 672, 720].map((x) => { const t = (x - 480) / 290; return seg(x, 255 + 215 * (1 - (2 * t - 1) ** 2), x, 500, 5); })) },
  'back-in-france-with-unfinished-business-in-america': { topic: 'personal-field-notes', ground: 'ink', alt: 'A folded paper airplane, with a dotted line behind it that bends back the way it came.',
    f: union(poly([[250, 330], [700, 210], [430, 440]]), poly([[455, 455], [720, 225], [560, 560]]), ...Array.from({ length: 15 }, (_, i) => { const a = ((-35 + i * 14.5) * Math.PI) / 180; return circle(740 + 215 * Math.cos(a), 420 + 210 * Math.sin(a), 9); })) },
  'the-o-1-visa-earning-the-right-to-return': { topic: 'personal-field-notes', alt: 'A door standing slightly open in a frame, with eight steps leading up to it.',
    f: union(cut(box(790, 300, 260, 400, 6), box(790, 312, 196, 380, 3)), poly([[700, 130], [812, 168], [812, 512], [700, 494]]), ...Array.from({ length: 8 }, (_, i) => box(192 + i * 72, 700 - i * 25, 64, 26, 3))) },
  'prometheus-in-the-shadow-of-starship': { topic: 'civilization-progress', ground: 'ink', alt: 'A torch held upright, its flame drawn like the exhaust of a rocket.',
    f: union(poly([[540, 720], [660, 720], [640, 520], [560, 520]], 8), blend(16, box(600, 480, 130, 92, 24), circle(545, 452, 24)), poly([[566, 430], [634, 430], [668, 318], [532, 318]], 6), box(600, 304, 190, 26, 8), cut(blend(26, circle(600, 218, 76), poly([[548, 190], [612, 30], [660, 200]])), blend(10, circle(604, 238, 30), poly([[582, 230], [606, 158], [626, 230]])))) },
  // A table long enough for two countries, seen from above.
  'between-two-countries-the-french-community-in-california': { topic: 'personal-field-notes', alt: 'A long table seen from above, laid with ten plates and shared dishes, with a chair drawn up at each place.',
    f: union(cut(box(600, 400, 900, 330, 26), box(600, 400, 852, 282, 14)), ...[0, 1, 2, 3, 4].flatMap((i) => [[250 + i * 175, 312], [250 + i * 175, 488]]).flatMap(([x, y]) => [ring(x, y, 42, 12), circle(x, y, 16)]), ...[0, 1, 2, 3, 4].flatMap((i) => [box(250 + i * 175, 172, 92, 50, 20), box(250 + i * 175, 628, 92, 50, 20)]), blend(16, circle(585, 400, 30), circle(620, 398, 26)), box(385, 400, 130, 22, 11), circle(790, 400, 26)) },
  'speaking-about-edge-ai-in-america': { topic: 'personal-field-notes', alt: 'A microphone on a stand, facing four rows of round heads.',
    f: union(box(330, 210, 120, 190, 60), cut(ring(330, 250, 118, 20), box(330, 150, 300, 150)), seg(330, 372, 330, 640, 13), box(330, 660, 200, 30, 12), ...[0, 1, 2, 3].flatMap((r) => Array.from({ length: 4 + (r % 2) }, (_, i) => circle(640 + i * 118 - (r % 2) * 59, 210 + r * 128, 38)))) },
  'training-for-a-spartan-race-in-california': { topic: 'american-culture', ground: 'ink', alt: 'A tall wooden frame shaped like the letter A, with rungs, standing on a hill: an obstacle to climb.',
    f: union(seg(600, 110, 330, 590, 16), seg(600, 110, 870, 590, 16), ...[0, 1, 2, 3, 4].flatMap((i) => { const t = 0.2 + i * 0.17, y = 110 + 480 * t, w = 270 * t; return [seg(600 - w, y, 600 + w, y, 9)]; }), blend(30, poly([[60, 760], [330, 610], [870, 610], [1140, 760]]), circle(600, 640, 60))) },
  'how-do-you-actually-build-an-ai-factory': { topic: 'infrastructure-energy', ground: 'ink', alt: 'A factory with a sawtooth roof and rows of cabinets inside, a power line arriving on the left.',
    f: union(cut(poly([[340, 640], [340, 330], [500, 220], [500, 330], [660, 220], [660, 330], [820, 220], [820, 330], [980, 220], [980, 640]]), box(660, 490, 580, 220, 6)), ...Array.from({ length: 8 }, (_, i) => box(418 + i * 69, 500, 44, 170, 4)), seg(150, 180, 100, 640, 9), seg(150, 180, 200, 640, 9), seg(70, 270, 230, 270, 9), seg(85, 360, 215, 360, 9), line([[230, 270], [290, 320], [345, 345]], 6)) },
};
