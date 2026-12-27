// Lifts the tower and its cables off the photograph, so that the title can stand between the sky and the bridge. Nothing in the picture is changed:
// the cutout is laid exactly over the same photograph. Run: node scripts/hero/tower.mjs original.jpg
import sharp from 'sharp';
const src = process.argv[2], { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true }), { width: W, height: H } = info, A = new Float32Array(W * H);
const step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
for (let y = 470; y < 860; y++) for (let x = 1000; x < 1700; x++) { const i = (y * W + x) * 3, r = data[i], m = Math.max(data[i + 1], data[i + 2]); A[y * W + x] = step(12, 50, r - m); }
// Keep what is joined to the tower: roofs and lights of the city are not.
const keep = new Uint8Array(W * H), todo = [560 * W + 1285]; while (todo.length) { const p = todo.pop(); if (keep[p] || A[p] < 0.12) continue; keep[p] = 1; for (const q of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) todo.push(p + q); }
const o = Buffer.alloc(W * H * 4); let n = 0; for (let p = 0; p < W * H; p++) if (keep[p]) { const y = Math.floor(p / W); n++; for (let c = 0; c < 3; c++) o[p * 4 + c] = data[p * 3 + c]; o[p * 4 + 3] = Math.round(255 * A[p] * (1 - step(730, 850, y))); }
await sharp(o, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 84, alphaQuality: 92 }).toFile('src/assets/hero/tower.webp');
await sharp(src).jpeg({ quality: 88, mozjpeg: true }).toFile('src/assets/hero/golden-gate.jpg'); console.log(W, H, n);
