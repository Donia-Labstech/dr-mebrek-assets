// إشعارات الهاتف (Web Push) لزوار موقع الدكتور الهاشمي مبرك — بموافقة الزائر فقط
const crypto = require('crypto');
const webpush = require('web-push');
const { put, list, get, del } = require('@vercel/blob');

const SILENCE_START = Date.parse('2026-11-25T00:00:00+01:00');
const VOTE_END = Date.parse('2026-11-28T23:59:59+01:00');
const SITE_URL = 'https://dr-hachemi-mebrek.vercel.app';
const PUB = process.env.VAPID_PUBLIC_KEY || '';
const PRIV = process.env.VAPID_PRIVATE_KEY || '';
const ADMIN = process.env.PUSH_ADMIN_KEY || '';
const ready = () => !!(PUB && PRIV && process.env.BLOB_READ_WRITE_TOKEN);
if (PUB && PRIV) webpush.setVapidDetails(SITE_URL, PUB, PRIV);

const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/;
const hits = new Map();
function limited(key, max, ms) {
  const now = Date.now(), h = (hits.get(key) || []).filter(t => now - t < ms);
  h.push(now); hits.set(key, h);
  return h.length > max;
}
function ip(req) { return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x'; }
function isAdmin(k) {
  if (!ADMIN || typeof k !== 'string') return false;
  const a = Buffer.from(k), b = Buffer.from(ADMIN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function pathFor(endpoint) { return 'subs/' + crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 40) + '.json'; }
function validSub(s) {
  try {
    if (!s || typeof s.endpoint !== 'string' || s.endpoint.length > 1000) return false;
    const u = new URL(s.endpoint);
    if (u.protocol !== 'https:' || !PUSH_HOSTS.test(u.hostname)) return false;
    const k = s.keys || {};
    return typeof k.p256dh === 'string' && typeof k.auth === 'string' && k.p256dh.length < 200 && k.auth.length < 100;
  } catch (e) { return false; }
}
async function allSubs() {
  const out = []; let cursor;
  do {
    const r = await list({ prefix: 'subs/', cursor, limit: 1000 });
    out.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}
async function readSub(pathname) {
  const r = await get(pathname, { access: 'private', useCache: false });
  if (!r) return null;
  return JSON.parse(await new Response(r.stream).text());
}
function payload(o) {
  return JSON.stringify({
    title: String(o.title || 'الدكتور الهاشمي مبرك – القائمة 04').slice(0, 70),
    body: String(o.body || '').slice(0, 220),
    url: /^\/[^/]/.test(o.url || '') || o.url === '/' ? o.url : '/',
    tag: String(o.tag || 'mebrek').slice(0, 40)
  });
}
async function sendOne(sub, data) {
  try { await webpush.sendNotification(sub, data, { TTL: 43200, urgency: 'high' }); return 'ok'; }
  catch (e) { return (e.statusCode === 404 || e.statusCode === 410) ? 'gone' : 'fail'; }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const a = (req.query && req.query.a) || '';
  const body = (req.body && typeof req.body === 'object') ? req.body : {};

  if (a === 'config') return res.status(200).json({ enabled: ready(), key: PUB });
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST فقط' });
  if (!ready()) return res.status(503).json({ error: 'التنبيهات قيد التفعيل' });

  try {
    if (a === 'sub') {
      if (limited('sub:' + ip(req), 20, 36e5)) return res.status(429).json({ error: 'محاولات كثيرة' });
      const s = body.sub;
      if (!validSub(s)) return res.status(400).json({ error: 'اشتراك غير صالح' });
      const clean = { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } };
      await put(pathFor(s.endpoint), JSON.stringify(clean), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
      if (body.welcome) {
        await sendOne(clean, payload({ title: 'شكراً لك 🤍', body: 'تم تفعيل تنبيهات حملة الدكتور الهاشمي مبرك – القائمة 04. سيصلك تذكير بمواعيد الحملة ويوم الاقتراع.', url: '/', tag: 'welcome' }));
      }
      return res.status(200).json({ ok: true });
    }

    if (a === 'unsub') {
      if (typeof body.endpoint === 'string' && body.endpoint.length < 1000) await del(pathFor(body.endpoint)).catch(() => {});
      return res.status(200).json({ ok: true });
    }

    // ما يلي لصفحة الإدارة فقط
    if (limited('adm:' + ip(req), 30, 6e5)) return res.status(429).json({ error: 'محاولات كثيرة، انتظر قليلاً' });
    if (!isAdmin(body.key)) return res.status(401).json({ error: 'كلمة السر غير صحيحة' });

    if (a === 'count') {
      const subs = await allSubs();
      const now = Date.now();
      return res.status(200).json({ count: subs.length, silence: now >= SILENCE_START && now <= VOTE_END });
    }

    if (a === 'send') {
      const now = Date.now();
      if (now >= SILENCE_START && now <= VOTE_END) return res.status(403).json({ error: 'الإرسال متوقف خلال فترة الصمت الانتخابي ويوم الاقتراع' });
      if (!body.body || String(body.body).trim().length < 3) return res.status(400).json({ error: 'اكتب نص الرسالة' });
      const data = payload(body);

      if (body.test) {
        if (!validSub(body.test)) return res.status(400).json({ error: 'فعّل التنبيهات على هذا الجهاز أولاً' });
        const r = await sendOne(body.test, data);
        return res.status(200).json({ total: 1, sent: r === 'ok' ? 1 : 0, failed: r === 'ok' ? 0 : 1, removed: 0 });
      }

      const subs = await allSubs();
      let sent = 0, failed = 0, removed = 0, i = 0;
      async function worker() {
        while (i < subs.length) {
          const b = subs[i++];
          let s = null;
          try { s = await readSub(b.pathname); } catch (e) {}
          if (!s) { failed++; continue; }
          const r = await sendOne(s, data);
          if (r === 'ok') sent++;
          else if (r === 'gone') { removed++; await del(b.pathname).catch(() => {}); }
          else failed++;
        }
      }
      await Promise.all(Array.from({ length: 16 }, worker));
      return res.status(200).json({ total: subs.length, sent, failed, removed });
    }

    return res.status(400).json({ error: 'طلب غير معروف' });
  } catch (e) {
    return res.status(500).json({ error: 'خطأ في الخادم، حاول مجدداً' });
  }
};
