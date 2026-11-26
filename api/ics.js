// تذكير في تقويم الهاتف: يوم الاقتراع أو موعد من مواعيد الحملة (من content.js فقط)
const vm = require('vm');

const SITE_URL = 'https://dr-hachemi-mebrek.vercel.app';
const SILENCE_START = Date.parse('2026-11-25T00:00:00+01:00');

function esc(s) {
  return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
// طيّ الأسطر الطويلة حسب RFC 5545 (75 بايت) دون كسر الحروف العربية
function fold(line) {
  const out = []; let cur = '', bytes = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > 73) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; } else { cur += ch; bytes += b; }
  }
  out.push(cur);
  return out.join('\r\n');
}
function stamp(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }

async function loadSite(host) {
  try {
    const r = await fetch(`https://${host}/content.js`, { headers: { 'cache-control': 'no-cache' } });
    const code = await r.text();
    const ctx = { window: {} };
    vm.runInNewContext(code, ctx, { timeout: 200 });
    return ctx.window.SITE || {};
  } catch (e) { return {}; }
}

module.exports = async (req, res) => {
  const q = req.query || {};
  const host = (req.headers['x-forwarded-host'] || req.headers.host || 'dr-hachemi-mebrek.vercel.app').split(',')[0].trim();
  const S = await loadSite(host);
  const name = ((S.title || 'الدكتور') + ' ' + (S.name || 'الهاشمي مبرك')).trim();
  const list = S.listNumber || '04';
  const cand = S.candidateNumber || '05';
  const party = S.party || 'حركة البناء الوطني';
  const now = new Date();
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DONIA LABS TECH//Dr Mebrek//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  let file = 'tadhkir';

  function voteEvent() {
    const desc = [
      'السبت 28 نوفمبر 2026 يوم الاقتراع لانتخاب المجلس الشعبي الولائي لولاية المسيلة.',
      '',
      `صوتك أمانة الشهداء، فاختر الكفاءة: القائمة ${list} (${party})، المترشح رقم ${cand} ${name}.`,
      '',
      'لا تنسَ بطاقة التعريف الوطنية، واصطحب عائلتك.',
      SITE_URL
    ].join('\n');
    lines.push('BEGIN:VEVENT',
      'UID:vote-2026-11-28@dr-hachemi-mebrek',
      'DTSTAMP:' + stamp(now),
      'DTSTART;VALUE=DATE:20261128',
      'DTEND;VALUE=DATE:20261129',
      fold('SUMMARY:' + esc(`🗳️ يوم الاقتراع: اختر القائمة ${list} – ${name}`)),
      fold('DESCRIPTION:' + esc(desc)),
      fold('LOCATION:' + esc('مكتب التصويت الخاص بك – ولاية المسيلة')),
      'URL:' + SITE_URL,
      'TRANSP:TRANSPARENT',
      // مساء الجمعة 27 نوفمبر الساعة 20:00، ثم صباح السبت الساعة 08:00
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT4H', fold('DESCRIPTION:' + esc(`غداً يوم الاقتراع: القائمة ${list}`)), 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT8H', fold('DESCRIPTION:' + esc(`اليوم يوم الاقتراع: صوتك أمانة، القائمة ${list}`)), 'END:VALARM',
      'END:VEVENT');
  }
  function campaignEvent(ev) {
    const t = /^\d{2}:\d{2}$/.test(ev.time || '') ? ev.time : '12:00';
    const start = new Date(`${ev.date}T${t}:00+01:00`);
    if (isNaN(start) || start.getTime() >= SILENCE_START) return false;
    const end = new Date(start.getTime() + 2 * 36e5);
    const desc = [
      `${ev.title}`,
      ev.note || '',
      `بحضور المترشح ${name}، رقم ${cand} في القائمة ${list} (${party}).`,
      'ننتظركم، وادعوا أهلكم وأصدقاءكم.',
      ev.mapUrl || '',
      SITE_URL
    ].filter(Boolean).join('\n');
    lines.push('BEGIN:VEVENT',
      'UID:ev-' + ev.date + '-' + t.replace(':', '') + '@dr-hachemi-mebrek',
      'DTSTAMP:' + stamp(now),
      'DTSTART:' + stamp(start),
      'DTEND:' + stamp(end),
      fold('SUMMARY:' + esc(`📣 ${ev.title} – القائمة ${list}`)),
      fold('DESCRIPTION:' + esc(desc)),
      fold('LOCATION:' + esc(ev.place || 'ولاية المسيلة')),
      'URL:' + SITE_URL + '/#campaign',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-P1D', fold('DESCRIPTION:' + esc('غداً: ' + ev.title)), 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT2H', fold('DESCRIPTION:' + esc('بعد ساعتين: ' + ev.title)), 'END:VALARM',
      'END:VEVENT');
    return true;
  }
  const evs = (S.events || []).filter(e => e && e.title && e.date && /^\d{4}-\d{2}-\d{2}$/.test(e.date));

  if (q.feed) {
    // تقويم الحملة المشترك فيه: يتحدّث تلقائياً عند كل موعد جديد
    file = 'taqwim-al-hamla';
    lines.push(
      fold('X-WR-CALNAME:' + esc(`حملة ${name} – القائمة ${list}`)),
      fold('X-WR-CALDESC:' + esc(`مواعيد حملة ${name}، المترشح رقم ${cand} في القائمة ${list} (${party})، ويوم الاقتراع 28 نوفمبر 2026.`)),
      'X-WR-TIMEZONE:Africa/Algiers',
      'X-APPLE-CALENDAR-COLOR:#0A7A3B',
      'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
      'X-PUBLISHED-TTL:PT1H');
    voteEvent();
    evs.forEach(campaignEvent);
  } else if (q.e === 'vote') {
    file = 'yawm-al-iqtira';
    voteEvent();
  } else {
    const ev = evs.find(e => (e.date + '_' + (e.time || '')) === String(q.k || ''));
    if (!ev) { res.status(404).send('الموعد غير موجود'); return; }
    if (!campaignEvent(ev)) { res.status(404).send('الموعد غير متاح'); return; }
    file = 'maw3id-' + ev.date;
  }
  lines.push('END:VCALENDAR');
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `inline; filename="${file}.ics"`);
  res.setHeader('Cache-Control', q.feed ? 'public, max-age=900' : 'public, max-age=300');
  res.status(200).send(lines.join('\r\n') + '\r\n');
};
