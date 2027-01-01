/* Secret Agent site Worker.
   - POST /api/contact: receives a message or request from the site's forms and emails it to the owner.
   - Everything else: serves the static site files.
   The owner's email address is NOT in this file or in the repository. It is stored as a secret named TO_EMAIL in the Cloudflare dashboard. */

const FROM = 'Secret Agent site <messages@secretagent.travel>';
const MAX_BODY = 30000;
const MAX_MAIL = 20000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

const json = (obj, status) => new Response(JSON.stringify(obj), {
  status: status || 200,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

const clean = (s, n) => String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, n || 200);
const isEmail = (s) => /^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$/.test(String(s || '').trim());

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) { hits.set(ip, list); return true; }
  list.push(now); hits.set(ip, list);
  if (hits.size > 2000) { for (const [k, v] of hits) { if (!v.some((t) => now - t < WINDOW_MS)) { hits.delete(k); } } }
  return false;
}

export function buildMessage(p) {
  const f = (p && p.fields) || (p && p.contact) || {};
  const ctx = (p && p.context) || {};
  const name = clean(f.name, 80) || 'Website visitor';
  const email = clean(f.email, 254);
  const kind = p && p.kind === 'booking-request' ? 'Booking request' : (ctx.kind === 'direct' ? 'Message' : 'Trip request');
  const about = clean(ctx.title || (p && p.deal && p.deal.title) || f.subject || '', 90);
  const subject = 'Secret Agent site: ' + kind + ' from ' + name + (about ? ' (' + about + ')' : '');
  let body = String((p && (p.dossier || p.text)) || '');
  if (!body) { try { body = JSON.stringify(p, null, 2); } catch (e) { body = ''; } }
  body = body.slice(0, MAX_MAIL);
  const head = 'From: ' + name + (email ? ' <' + email + '>' : '') + '\nPhone: ' + (clean(f.phone, 40) || 'not given') + '\n\n';
  return { subject: subject.slice(0, 200), text: head + body, replyTo: isEmail(email) ? email : '', name, email, body };
}

async function handle(request, env) {
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin) { let oh = ''; try { oh = new URL(origin).host; } catch (e) { oh = ''; } if (oh !== url.host) { return json({ ok: false }, 403); } }
  const len = Number(request.headers.get('content-length') || 0);
  if (len > MAX_BODY) { return json({ ok: false }, 413); }
  let raw = '';
  try { raw = await request.text(); } catch (e) { return json({ ok: false }, 400); }
  if (raw.length > MAX_BODY) { return json({ ok: false }, 413); }
  let p = null;
  try { p = JSON.parse(raw); } catch (e) { return json({ ok: false }, 400); }
  if (!p || typeof p !== 'object') { return json({ ok: false }, 400); }

  const f = p.fields || p.contact || {};
  if (clean(f.website, 50) || clean(f._hp, 50)) { return json({ ok: true }, 200); }
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  if (limited(ip)) { return json({ ok: false }, 429); }

  const m = buildMessage(p);
  if (!m.email && !clean(f.phone, 40)) { return json({ ok: false }, 400); }
  if (m.email && !isEmail(m.email)) { return json({ ok: false }, 400); }
  if ((m.body.match(/https?:\/\//gi) || []).length > 6 && !p.deal && !p.context) { return json({ ok: true }, 200); }

  if (!env.TO_EMAIL || !env.EMAIL) { return json({ ok: false }, 500); }
  try {
    const msg = { from: FROM, to: env.TO_EMAIL, subject: m.subject, text: m.text };
    if (m.replyTo) { msg.replyTo = m.replyTo; }
    await env.EMAIL.send(msg);
  } catch (e) {
    console.log('send failed', e && e.code ? e.code : 'unknown');
    return json({ ok: false }, 502);
  }
  return json({ ok: true }, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') { return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } }); }
      return handle(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
