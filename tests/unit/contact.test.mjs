import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GET, POST, REASONS, check, forget } from '../../api/contact.mjs';

const good = { name: 'Ada Example', email: 'ada@example.org', organisation: 'Example Lab', subject: 'A visit', reason: REASONS[0], message: 'I would like to show you a machine that works.' };
const real = globalThis.fetch, log = console.error; let calls = [], answer = () => Response.json({ id: 'abc' });
const open = () => { process.env.RESEND_API_KEY = 'test-key-not-real'; process.env.CONTACT_TO = 'inbox@example.org'; };
const post = (body, headers = {}) => POST(new Request('https://site.example/api/contact/', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://site.example', host: 'site.example', 'x-real-ip': '203.0.113.7', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
const token = async (age = 5000) => { const now = Date.now; Date.now = () => now() - age; try { return (await GET().json()).token; } finally { Date.now = now; } };
test.beforeEach(() => { open(); forget(); calls = []; answer = () => Response.json({ id: 'abc' }); console.error = () => {}; globalThis.fetch = async (u, o) => { calls.push({ u, o }); return answer(); }; });
test.after(() => { globalThis.fetch = real; console.error = log; delete process.env.RESEND_API_KEY; delete process.env.CONTACT_TO; });

test('without a configured channel the form is closed and never pretends', async () => { delete process.env.CONTACT_TO; assert.deepEqual(await GET().json(), { open: false }); const r = await post(good); assert.equal(r.status, 503); assert.equal((await r.json()).sent, undefined); assert.equal(calls.length, 0); });
test('a valid message is relayed once, with the visitor in reply-to', async () => { const r = await post({ ...good, token: await token() }); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { sent: true }); assert.equal(calls.length, 1); const m = JSON.parse(calls[0].o.body); assert.equal(m.reply_to, good.email); assert.deepEqual(m.to, ['inbox@example.org']); assert.equal(m.html, undefined); });
test('nothing is confirmed unless the provider accepted the message', async () => { for (const a of [() => new Response('no', { status: 403 }), () => Response.json({}), () => new Response('ok'), () => { throw new Error('down'); }]) { forget(); answer = a; const r = await post({ ...good, token: await token() }); assert.equal(r.status, 502); assert.equal((await r.json()).sent, undefined); } });
test('the answers never contain the inbox or the key', async () => { answer = () => new Response('inbox@example.org test-key-not-real', { status: 500 }); for (const r of [GET(), await post({ ...good, token: await token() }), await post('{')]) assert.doesNotMatch(await r.text(), /inbox@|test-key/); });
test('robots are refused: trap, missing, forged, instant and stale tokens, foreign origin', async () => {
  const t = await token(); assert.equal((await post({ ...good, token: t, website: 'x' })).status, 400); assert.equal((await post(good)).status, 400); assert.equal((await post({ ...good, token: t.replace(/.$/, (c) => (c === '0' ? '1' : '0')) })).status, 400);
  assert.equal((await post({ ...good, token: await token(500) })).status, 400); assert.equal((await post({ ...good, token: await token(7 * 3600_000) })).status, 400);
  assert.equal((await post({ ...good, token: t }, { origin: 'https://elsewhere.example' })).status, 403); assert.equal((await post({ ...good, token: t }, { origin: 'null' })).status, 403); assert.equal(calls.length, 0);
});
test('fields are validated on the server, and headers cannot be injected', async () => {
  const r = await post({ name: '', email: 'no', subject: '', reason: 'x', message: 'short', token: await token() }); assert.equal(r.status, 422); assert.deepEqual(Object.keys((await r.json()).errors).sort(), ['email', 'message', 'name', 'reason', 'subject']);
  assert.ok(check({ ...good, message: 'https://a.b '.repeat(6) }).errors.message); assert.ok(check({ ...good, message: 'a'.repeat(5001) }).errors.message); assert.ok(check({ ...good, email: 'a@b.co, c@d.co' }).errors.email); assert.doesNotMatch(check({ ...good, subject: 'Hi\r\nBcc: x@y.z' }).v.subject, /[\r\n]/);
  assert.equal((await post('[]')).status, 400); assert.equal((await post('{')).status, 400); assert.equal((await post('x'.repeat(40_000))).status, 413); assert.equal((await post(good, { 'content-type': 'text/plain' })).status, 415);
});
test('a visitor cannot send more than three messages in ten minutes', async () => { const s = []; for (let i = 0; i < 4; i++) s.push((await post({ ...good, token: await token() })).status); assert.deepEqual(s, [200, 200, 200, 429]); assert.equal((await post({ ...good, token: await token() }, { 'x-real-ip': '203.0.113.8' })).status, 200); });
test('the page offers the eight reasons that the server accepts', () => { const p = fs.readFileSync('src/pages/contact.astro', 'utf8'); for (const r of REASONS) assert.ok(p.includes(`['${r}',`), r); assert.equal(REASONS.length, 8); assert.doesNotMatch(p, /mailto:|@gmail/); });
