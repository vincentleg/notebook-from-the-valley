// The contact form's server side, run by Vercel as a function. It relays one message by email and stores nothing.
// It is closed until RESEND_API_KEY and CONTACT_TO exist in the project's environment, and says so. See docs/CONTACT.md.
import { createHmac, createHash, timingSafeEqual } from 'node:crypto';

export const REASONS = ['Editorial collaboration', 'Interview request', 'Press and media inquiry', 'Conference invitation', 'Research and technology', 'Article suggestion', 'Correction request', 'General inquiry'];
const LIMITS = { name: 100, email: 200, organisation: 150, subject: 150, message: 5000 }, MAX_BYTES = 32_000, WINDOW = 10 * 60_000, PER_VISITOR = 3, PER_INSTANCE = 40;
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
const ready = () => Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO);
const sign = (t) => createHmac('sha256', process.env.RESEND_API_KEY).update(`contact:${t}`).digest('hex');
const line = (v) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim();

/** Best effort: each running instance counts on its own. The provider's own daily limit is the hard ceiling. */
const hits = new Map();
export const forget = () => hits.clear();
function tooMany(key, max, now) { const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW); if (hits.size > 5000) hits.clear(); if (recent.length >= max) return true; recent.push(now); hits.set(key, recent); return false; }

function fresh(token, now) {
  const [t, mac] = String(token ?? '').split('.'), age = now - Number(t);
  if (!/^\d+$/.test(t ?? '') || !/^[0-9a-f]{64}$/.test(mac ?? '')) return false;
  return timingSafeEqual(Buffer.from(mac, 'hex'), Buffer.from(sign(t), 'hex')) && age > 3000 && age < 6 * 3600_000;
}

export function check(b) {
  const v = { name: line(b.name), email: line(b.email), organisation: line(b.organisation), subject: line(b.subject), reason: line(b.reason), message: String(b.message ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim() }, errors = {};
  if (v.name.length < 2) errors.name = 'Please give your name.';
  if (!/^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:".]{2,}$/.test(v.email)) errors.email = 'Please give an address I can answer.';
  if (v.subject.length < 3) errors.subject = 'Please give a subject.';
  if (!REASONS.includes(v.reason)) errors.reason = 'Please choose a reason.';
  if (v.message.length < 20) errors.message = 'Please write at least a sentence or two.';
  else if ((v.message.match(/https?:\/\//gi) ?? []).length > 5) errors.message = 'Please keep to five links or fewer.';
  for (const [k, max] of Object.entries(LIMITS)) if (v[k].length > max) errors[k] = `Please keep this under ${max} characters.`;
  return { v, errors };
}

export function GET() { const t = String(Date.now()); return ready() ? reply(200, { open: true, token: `${t}.${sign(t)}` }) : reply(200, { open: false }); }

export async function POST(request) {
  if (!ready()) return reply(503, { error: 'closed' });
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host'), origin = request.headers.get('origin');
  let from = null; try { from = new URL(origin ?? '').host; } catch { /* no usable origin */ }
  if (!from || from !== host) return reply(403, { error: 'origin' });
  if (!/^application\/json\b/i.test(request.headers.get('content-type') ?? '')) return reply(415, { error: 'type' });
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) return reply(413, { error: 'size' });
  let b; try { const raw = await request.text(); if (raw.length > MAX_BYTES) return reply(413, { error: 'size' }); b = JSON.parse(raw); } catch { return reply(400, { error: 'body' }); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return reply(400, { error: 'body' });
  const now = Date.now();
  // A filled trap or a token that is missing, forged, too young or too old: refused, never "sent".
  if (line(b.website) || !fresh(b.token, now)) return reply(400, { error: 'refused' });
  const { v, errors } = check(b);
  if (Object.keys(errors).length) return reply(422, { error: 'fields', errors });
  const visitor = createHash('sha256').update((request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()).digest('hex');
  if (tooMany(visitor, PER_VISITOR, now) || tooMany('all', PER_INSTANCE, now)) return reply(429, { error: 'rate' });
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(8000), headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'Notebook from the Valley <onboarding@resend.dev>', to: [process.env.CONTACT_TO], reply_to: v.email, subject: `[${v.reason}] ${v.subject}`,
      text: `${v.message}\n\n--\nName: ${v.name}\nEmail: ${v.email}\nOrganisation: ${v.organisation || 'not given'}\nReason: ${v.reason}\nSent from the contact page of Notebook from the Valley`,
    }) });
    const sent = r.ok ? await r.json().catch(() => null) : null;
    if (!sent?.id) { console.error('contact: provider answered', r.status); return reply(502, { error: 'provider' }); }
    return reply(200, { sent: true });
  } catch (e) { console.error('contact: provider unreachable', e?.name); return reply(502, { error: 'provider' }); }
}
