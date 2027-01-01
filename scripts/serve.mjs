// Serves dist/ the way Vercel will: same redirects, rewrites, headers and trailing slashes, read from vercel.json.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../', import.meta.url)), DIST = path.resolve(ROOT, process.env.DIST_DIR ?? 'dist'), port = +(process.env.PORT ?? 4321);
const cfg = JSON.parse(await fs.readFile(path.join(ROOT, 'vercel.json'), 'utf8'));
const rx = (s) => new RegExp(`^${s.replace(/\./g, '\\.').replace(/\(\\\.\*\)/g, '(.*)').replace(/:\w+/g, '[^/]+')}$`);
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', ico: 'image/x-icon', woff2: 'font/woff2', xml: 'application/xml; charset=utf-8', txt: 'text/plain; charset=utf-8', wasm: 'application/wasm' };
const cache = new Map();
/** Runs api/contact.mjs as Vercel does: a web Request in, a web Response out. Without RESEND_API_KEY it answers that sending is closed. */
async function contact(req, res, head) {
  const fn = await import('../api/contact.mjs'), chunks = []; let size = 0; for await (const c of req) { if ((size += c.length) > 200_000) { res.writeHead(413, head); return res.end(); } chunks.push(c); }
  const run = fn[req.method]; if (!run) { res.writeHead(405, head); return res.end(); }
  const r = await run(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: { ...req.headers, 'x-real-ip': req.socket.remoteAddress ?? '' }, body: chunks.length ? Buffer.concat(chunks) : undefined }));
  res.writeHead(r.status, { ...head, ...Object.fromEntries(r.headers) }); res.end(await r.text());
}
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
  const head = {}; for (const h of cfg.headers) if (rx(h.source).test(p) && (!h.has || h.has.every((c) => new RegExp(`^${c.value}$`).test(req.headers.host ?? '')))) for (const { key, value } of h.headers) head[key.toLowerCase()] = value;
  if (p === '/api/contact/' || p === '/api/contact') return contact(req, res, head);
  const go = (to) => { res.writeHead(308, { ...head, location: to + u.search }); res.end(); };
  const slash = p.endsWith('/') || path.extname(p) ? p : `${p}/`;
  const r = cfg.redirects.find((x) => (!x.has || x.has.every((c) => c.type === 'query' && u.searchParams.get(c.key) === c.value)) && rx(x.source).test(slash)); if (r) return go(r.destination);
  if (slash !== p) return go(slash);
  p = cfg.rewrites.find((x) => rx(x.source).test(p))?.destination ?? p;
  const file = path.join(DIST, p.endsWith('/') ? `${p}index.html` : p); let status = 200, body = file.startsWith(DIST) && (await fs.readFile(file).catch(() => null)), name = file;
  if (!body) { status = 404; name = path.join(DIST, '404.html'); body = await fs.readFile(name); }
  const type = head['content-type'] ?? TYPES[path.extname(name).slice(1)] ?? 'application/octet-stream', out = { ...head, 'content-type': type };
  if (/text|json|xml|svg|javascript/.test(type) && /\bbr\b/.test(req.headers['accept-encoding'] ?? '')) { const key = `${name}:${(await fs.stat(name)).mtimeMs}`; if (!cache.has(key)) cache.set(key, zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 } })); body = cache.get(key); out['content-encoding'] = 'br'; }
  res.writeHead(status, out); res.end(req.method === 'HEAD' ? undefined : body);
}).listen(port, () => console.log(`http://localhost:${port}`));
