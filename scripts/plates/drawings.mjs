// Technical drawings: two covers whose subject is a machine and its layout. Stated as geometry, like the plates, and committed as SVG.
const W = 1200, H = 800, n = (v) => Math.round(v * 10) / 10;
const rect = (x, y, w, h, a = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${a}/>`;
const MOTION = '<style>@media (prefers-reduced-motion:no-preference){.l{animation:l 1.8s cubic-bezier(.3,0,.2,1) .1s backwards}.c{animation:c .5s .9s backwards}.f{animation:f .7s cubic-bezier(.2,.7,.1,1) backwards}@keyframes l{from{stroke-dasharray:900;stroke-dashoffset:900}to{stroke-dasharray:900;stroke-dashoffset:0}}@keyframes c{from{opacity:0}}@keyframes f{from{opacity:0;transform:translateY(-60px)}}}</style>';
const open = (bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${MOTION}<path fill="${bg}" d="M0 0h${W}v${H}H0z"/>`;

/** An accelerator package: two compute dies, eight memory stacks, and the traces that fan out of them. A schematic, not a product. */
export function accelerator() {
  const bg = '#2B0B08', l1 = '#E8B7A3', l2 = '#DB8A74', hot = '#F6E6DC'; let s = open(bg), t = '', t2 = '';
  for (let i = 0; i < 46; i++) { const u = i - 22.5, x = 600 + u * 15, d = Math.abs(u) * 5.2; // vertical fan, turning at 45 degrees like board routing
    for (const g of [1, -1]) { const y0 = 400 + g * 205, y1 = 400 + g * (232 + d * 0.55), k = Math.sign(u) * (30 + Math.abs(u) * 9), y2 = y1 + g * Math.abs(k); t += `M${n(x)} ${n(y0)}V${n(y1)}l${n(k)} ${n(g * Math.abs(k))}V${g > 0 ? H + 5 : -5}`; void y2; } }
  for (let i = 0; i < 24; i++) { const u = i - 11.5, y = 400 + u * 15, d = Math.abs(u) * 6; for (const g of [1, -1]) { const x0 = 600 + g * 372, x1 = x0 + g * (24 + d * 0.5), k = 14 + Math.abs(u) * 6; t2 += `M${n(x0)} ${n(y)}H${n(x1)}l${n(g * k)} ${n(Math.sign(u) * k)}H${g > 0 ? W + 5 : -5}`; } }
  s += `<g fill="none" stroke="${l2}" stroke-opacity=".55" stroke-width="1.6" class="l"><path d="${t}"/><path d="${t2}"/></g>`;
  s += rect(222, 190, 756, 420, `rx="10" fill="#3D110C" stroke="${l1}" stroke-width="2"`);
  for (const g of [0, 1]) { const X = 392 + g * 212; s += rect(X, 214, 204, 372, `fill="#5E130F" stroke="${hot}" stroke-width="2"`);
    let cells = '', lit = ''; for (let a = 0; a < 2; a++) for (let b = 0; b < 4; b++) { const x = X + 10 + a * 94, y = 224 + b * 90; s += rect(x, y, 90, 82, `fill="#8F2F28"`);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) { const cx = x + 4 + i * 9.3, cy = y + 4 + j * 9.5, r = Math.sin(i * 12.9 + j * 78.2 + a * 37 + b * 11 + g * 5) * 43758.5; const v = r - Math.floor(r); (v > 0.8 ? (lit += `M${n(cx)} ${n(cy)}h7v7h-7z`) : (cells += `M${n(cx)} ${n(cy)}h7v7h-7z`)); } }
    s += `<path fill="#B9493C" d="${cells}"/><path class="c" fill="${hot}" d="${lit}"/>`; }
  s += rect(596, 214, 8, 372, `fill="${l1}"`);
  for (const g of [0, 1]) for (let i = 0; i < 4; i++) { const x = 244 + g * 580, y = 214 + i * 94.5; let lines = ''; for (let k = 1; k < 9; k++) lines += `M${x} ${n(y + k * 9.6)}h132`; s += rect(x, y, 132, 88, `fill="${bg}" stroke="${l1}" stroke-width="2"`) + `<path stroke="${l2}" stroke-width="1.4" d="${lines}"/>`; for (let k = 0; k < 5; k++) s += rect(g ? x - 14 : x + 134, y + 12 + k * 15, 12, 4, `fill="${l1}"`); }
  return s + '</svg>\n';
}

/** Four floors of the same building: device, site, region, cloud, joined by vertical lines. */
export function floors() {
  const iso = (x, y, z) => [600 + (x - y) * 1.12, 762 - z + (x + y) * 0.42 - 170], P = (p) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('');
  let s = open('#2B0B08'); const R = 200, lv = [0, 132, 264, 396], tone = ['#77201A', '#8F2F28', '#A5433A', '#B9574A'];
  const block = (x, y, z, w, d, h, f) => { const a = iso(x, y, z + h), b = iso(x + w, y, z + h), c = iso(x + w, y + d, z + h), e = iso(x, y + d, z + h), c0 = iso(x + w, y + d, z), b0 = iso(x + w, y, z), e0 = iso(x, y + d, z); return `<path fill="${f}" d="${P([a, b, c, e])}z"/><path fill="#3D110C" d="${P([e, c, c0, e0])}z"/><path fill="#5E130F" d="${P([c, b, b0, c0])}z"/>`; };
  const pts = [[-150, -120], [20, -150], [140, -40], [-60, 20], [90, 110], [-140, 130]];
  lv.forEach((z, k) => {
    s += `<g class="f" style="animation-delay:${k * 0.14}s">`;
    s += `<path fill="${tone[k]}" fill-opacity=".93" stroke="#F0D3C4" stroke-width="2" d="${P([iso(-R, -R, z), iso(R, -R, z), iso(R, R, z), iso(-R, R, z)])}z"/>`;
    let c = ''; for (let q = -5; q <= 5; q++) { const p = []; for (let t = -R + 6; t <= R - 6; t += 12) { const v = q * 40 + 16 * Math.sin(t / 58 + k * 1.3 + q * 0.3) + 9 * Math.sin(t / 27 + k); if (Math.abs(v) < R - 6) p.push(iso(t, v, z)); } if (p.length > 3) c += P(p); }
    s += `<path fill="none" stroke="#F0D3C4" stroke-opacity=".38" stroke-width="1.3" d="${c}"/>`;
    const top = lv[k + 1]; const conn = (list) => list.map(([x, y]) => P([iso(x, y, z), iso(x, y, top)])).join('');
    if (k === 0) s += pts.map(([x, y]) => block(x - 13, y - 13, z, 26, 26, 22, '#F6E6DC')).join('');
    if (k === 1) s += [[-120, -90], [70, -60], [-40, 90]].map(([x, y]) => block(x - 32, y - 24, z, 64, 48, 40, '#F0D3C4')).join('');
    if (k === 2) s += [[-70, -20], [70, 20]].map(([x, y]) => block(x - 52, y - 42, z, 104, 84, 50, '#E8B7A3')).join('');
    if (k === 3) s += block(-140, -110, z, 280, 220, 62, '#F6E6DC') + block(-100, -80, z + 62, 200, 60, 20, '#E8B7A3') + block(-100, 10, z + 62, 200, 60, 20, '#E8B7A3');
    if (top) s += `<path fill="none" stroke="#F6E6DC" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" d="${conn(k === 0 ? pts : k === 1 ? [[-120, -90], [70, -60], [-40, 90]] : [[-70, -20], [70, 20]])}"/>`;
    s += '</g>';
  });
  return s + '</svg>\n';
}
