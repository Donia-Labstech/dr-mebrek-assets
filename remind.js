/* تذكير يوم الاقتراع ومواعيد الحملة: تقويم الهاتف، تقويم Google، دعوة واتساب */
(function () {
  var ns = document.createElement('script'); ns.src = '/notify.js'; document.body.appendChild(ns);
  var S = window.SITE || {};
  var phase = document.documentElement.dataset.phase;
  if (phase !== 'campaign') return;

  var SITE_URL = 'https://dr-hachemi-mebrek.vercel.app';
  var NAME = ((S.title || 'الدكتور') + ' ' + (S.name || 'الهاشمي مبرك')).trim();
  var LIST = S.listNumber || '04', CAND = S.candidateNumber || '05', PARTY = S.party || 'حركة البناء الوطني';
  var SILENCE = Date.parse(S.silenceStart || '2026-11-25T00:00:00+01:00');
  var MONTHS = ['جانفي','فيفري','مارس','أفريل','ماي','جوان','جويلية','أوت','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var DAYS = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  function $(id) { return document.getElementById(id); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function utc(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function gcal(o) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(o.title) +
      '&dates=' + o.dates + '&ctz=Africa/Algiers&details=' + encodeURIComponent(o.details) + '&location=' + encodeURIComponent(o.place);
  }
  function wa(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }

  /* تقويم الحملة المشترك فيه: Google في أندرويد والحاسوب، وwebcal في أجهزة آبل */
  var FEED = 'dr-hachemi-mebrek.vercel.app/api/ics?feed=1';
  var apple = /iphone|ipad|ipod|macintosh/i.test(navigator.userAgent || '');
  window.mebrekCal = {
    url: function () { return apple ? 'webcal://' + FEED : 'https://calendar.google.com/calendar/render?cid=' + encodeURIComponent('webcal://' + FEED); },
    mark: function () { try { localStorage.setItem('cal-sub', '1'); } catch (e) {} }
  };

  var VOTE = {
    kind: 'vote',
    head: 'موعدك مع الكفاءة',
    when: 'السبت 28 نوفمبر 2026',
    notif: '🗳️ يوم الاقتراع: اختر القائمة ' + LIST + ' – ' + NAME,
    notifSub: 'تنبيه مساء الجمعة 27 نوفمبر، وتنبيه صباح السبت',
    ics: '/api/ics?e=vote',
    google: gcal({
      title: '🗳️ يوم الاقتراع: اختر القائمة ' + LIST + ' – ' + NAME,
      dates: '20261128/20261129',
      details: 'السبت 28 نوفمبر 2026 يوم الاقتراع لانتخاب المجلس الشعبي الولائي لولاية المسيلة.\n\nصوتك أمانة الشهداء، فاختر الكفاءة: القائمة ' + LIST + ' (' + PARTY + ')، المترشح رقم ' + CAND + ' ' + NAME + '.\n\nلا تنسَ بطاقة التعريف الوطنية، واصطحب عائلتك.\n' + SITE_URL,
      place: 'مكتب التصويت الخاص بك – ولاية المسيلة'
    }),
    share: '🗳️ *تذكير مهم*\nالسبت 28 نوفمبر 2026 يوم الاقتراع لانتخاب المجلس الشعبي الولائي – المسيلة.\n\nصوتك أمانة الشهداء، فاختر الكفاءة:\n✅ *القائمة ' + LIST + '* (' + PARTY + ')\n✅ المترشح رقم ' + CAND + ': *' + NAME + '*\n\n🔔 ضع التذكير في هاتفك من هنا:\n' + SITE_URL + '/#remind'
  };

  /* ---------- النافذة السفلية لاختيار طريقة التذكير ---------- */
  var sheet = h('div', 'rm-sheet'); sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'إضافة تذكير');
  sheet.innerHTML =
    '<div class="rm-panel">' +
    '<button type="button" class="rm-x" aria-label="إغلاق">×</button>' +
    '<b class="rm-t"></b><span class="rm-w"></span>' +
    '<div class="rm-notif" aria-hidden="true"><i>📅</i><div><small>التقويم · تذكير</small><b></b><span></span></div></div>' +
    '<a class="rm-opt sub" data-k="sub" target="_blank" rel="noopener"><i>📆</i><span><b>اشترك في تقويم الحملة</b><small>ضغطة واحدة، وتصلك كل المواعيد ويوم الاقتراع تلقائياً</small></span></a>' +
    '<a class="rm-opt" data-k="ics"><i>📱</i><span><b>أضفه إلى تقويم هاتفي</b><small>آيفون وأغلب هواتف أندرويد</small></span></a>' +
    '<a class="rm-opt" data-k="google" target="_blank" rel="noopener"><i>🗓️</i><span><b>تقويم Google</b><small>لمن يستعمل حساب Gmail على هاتفه</small></span></a>' +
    '<a class="rm-opt wa" data-k="wa" target="_blank" rel="noopener"><i>💬</i><span><b>أرسل الدعوة لأحبابك عبر واتساب</b><small>رسالة جاهزة، اختر من ترسلها له</small></span></a>' +
    '</div>';
  document.body.appendChild(sheet);
  /* أندرويد: تطبيق تقويم Google لا يفتح ملفات .ics، فنجعل خيار Google أولاً ونشرح خطوة «حفظ» */
  var android = /android/i.test(navigator.userAgent || '');
  var optIcs = sheet.querySelector('[data-k="ics"]'), optG = sheet.querySelector('[data-k="google"]');
  if (android) {
    optIcs.parentNode.insertBefore(optG, optIcs);
    optG.querySelector('b').textContent = 'أضفه إلى تقويم Google في هاتفي';
    optG.querySelector('small').textContent = 'ستُفتح صفحة الموعد: اضغط «حفظ» ليثبت التذكير';
    optIcs.querySelector('b').textContent = 'ملف تقويم (لتطبيقات التقويم الأخرى)';
    optIcs.querySelector('small').textContent = 'يُحمَّل الملف ثم افتحه بتطبيق التقويم';
  } else {
    optG.querySelector('small').textContent = 'ستُفتح صفحة الموعد: اضغط «حفظ» ليثبت التذكير';
  }
  var optSub = sheet.querySelector('[data-k="sub"]');
  optSub.href = window.mebrekCal.url();
  optSub.addEventListener('click', function () { window.mebrekCal.mark(); });
  var last = null;
  function openSheet(o) {
    sheet.querySelector('.rm-t').textContent = o.head;
    sheet.querySelector('.rm-w').textContent = o.when;
    sheet.querySelector('.rm-notif b').textContent = o.notif;
    sheet.querySelector('.rm-notif span').textContent = o.notifSub;
    sheet.querySelector('[data-k="ics"]').href = o.ics;
    sheet.querySelector('[data-k="google"]').href = o.google;
    sheet.querySelector('[data-k="wa"]').href = wa(o.share);
    last = document.activeElement;
    sheet.hidden = false; document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { sheet.classList.add('on'); });
    sheet.querySelector('.rm-x').focus();
  }
  function closeSheet() {
    sheet.classList.remove('on'); document.body.style.overflow = '';
    setTimeout(function () { sheet.hidden = true; }, 220);
    if (last && last.focus) last.focus();
  }
  sheet.querySelector('.rm-x').onclick = closeSheet;
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  sheet.querySelectorAll('.rm-opt').forEach(function (a) { a.addEventListener('click', function () { setTimeout(closeSheet, 400); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });

  /* ---------- بطاقة تذكير يوم الاقتراع ---------- */
  var days = Math.ceil((Date.parse('2026-11-28T00:00:00+01:00') - Date.now()) / 864e5);
  var sec = h('section', 'remind'); sec.id = 'remind';
  sec.innerHTML =
    '<div class="wrap"><div class="rm-card rv">' +
    '<div class="rm-bell" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M32 6a4 4 0 0 1 4 4v2.3c8.6 1.8 15 9.4 15 18.5V42l5 6v2H8v-2l5-6V30.8c0-9.1 6.4-16.7 15-18.5V10a4 4 0 0 1 4-4z"/><path class="cl" d="M25 54a7 7 0 0 0 14 0z"/></svg><span class="rm-badge num"></span></div>' +
    '<div class="rm-copy">' +
    '<span class="eb">لا تنسَ موعدك</span>' +
    '<h2>السبت <b class="num">28</b> نوفمبر… <em>اختر الكفاءة</em></h2>' +
    '<p>ضع تذكيراً في هاتفك الآن، فيصلك تنبيه مساء الجمعة وصباح يوم الاقتراع: <strong>القائمة ' + LIST + '</strong>، المترشح رقم <strong>' + CAND + '</strong> ' + NAME + '.</p>' +
    '<div class="rm-btns"><button type="button" class="btn btn-gold rm-go">🔔 ذكّرني يوم الاقتراع</button><a class="btn btn-ghost rm-wa" target="_blank" rel="noopener">💬 ذكّر أحبابك</a></div>' +
    '</div></div></div>';
  var vote = $('vote');
  if (vote) vote.parentNode.insertBefore(sec, vote);
  sec.querySelector('.rm-badge').textContent = days <= 1 ? 'غداً' : days === 2 ? 'بعد يومين' : 'بعد ' + days + (days <= 10 ? ' أيام' : ' يوماً');
  sec.querySelector('.rm-go').addEventListener('click', function () { openSheet(VOTE); });
  sec.querySelector('.rm-wa').href = wa(VOTE.share);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.disconnect(); } }); }, { threshold: .1 });
    io.observe(sec.querySelector('.rv'));
  } else sec.querySelector('.rv').classList.add('in');

  /* زر في الواجهة وفي قائمة الهاتف */
  var cta = $('h-cta');
  if (cta) { var hb = h('button', 'btn btn-ghost rm-hero', '🔔 ذكّرني يوم 28'); hb.type = 'button'; hb.addEventListener('click', function () { openSheet(VOTE); }); cta.appendChild(hb); }
  var dv = document.querySelector('#drawer a[href="#vote"]');
  if (dv) { var dl = h('a'); dl.href = '#remind'; dl.setAttribute('data-close', ''); dl.innerHTML = '<span>🔔</span>ذكّرني يوم الاقتراع'; dv.parentNode.insertBefore(dl, dv); }

  /* ---------- تذكير لكل موعد قادم من مواعيد الحملة ---------- */
  var evs = (S.events || []).filter(function (e) { return e && e.title && e.date; })
    .sort(function (a, b) { return (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')); });
  var cards = document.querySelectorAll('#events .ev');
  evs.forEach(function (e, i) {
    var card = cards[i]; if (!card || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) return;
    var t = /^\d{2}:\d{2}$/.test(e.time || '') ? e.time : '12:00';
    var start = new Date(e.date + 'T' + t + ':00+01:00');
    if (isNaN(start) || start.getTime() < Date.now() || start.getTime() >= SILENCE) return;
    var end = new Date(start.getTime() + 2 * 36e5);
    var dayTxt = DAYS[new Date(e.date + 'T12:00:00+01:00').getUTCDay()] + ' ' + parseInt(e.date.slice(8, 10), 10) + ' ' + MONTHS[parseInt(e.date.slice(5, 7), 10) - 1];
    var o = {
      kind: 'event',
      head: e.title,
      when: dayTxt + (e.time ? ' · الساعة ' + e.time : '') + (e.place ? ' · ' + e.place : ''),
      notif: '📣 ' + e.title + ' – القائمة ' + LIST,
      notifSub: 'تنبيه قبل يوم، وتنبيه قبل ساعتين',
      ics: '/api/ics?k=' + encodeURIComponent(e.date + '_' + (e.time || '')),
      google: gcal({
        title: '📣 ' + e.title + ' – القائمة ' + LIST,
        dates: utc(start) + '/' + utc(end),
        details: e.title + (e.note ? '\n' + e.note : '') + '\nبحضور المترشح ' + NAME + '، رقم ' + CAND + ' في القائمة ' + LIST + ' (' + PARTY + ').\nننتظركم، وادعوا أهلكم وأصدقاءكم.\n' + SITE_URL,
        place: e.place || ('ولاية ' + (S.wilaya || 'المسيلة'))
      }),
      share: '📣 *دعوة: ' + e.title + '*\n📅 ' + dayTxt + (e.time ? ' – الساعة ' + e.time : '') + (e.place ? '\n📍 ' + e.place : '') +
        '\n\nبحضور المترشح *' + NAME + '*، رقم ' + CAND + ' في *القائمة ' + LIST + '* (' + PARTY + ').\nننتظركم، وادعوا أهلكم وأصدقاءكم 🤝' +
        (e.mapUrl ? '\n🗺️ ' + e.mapUrl : '') + '\n\n🔔 للتذكير: ' + SITE_URL + '/#campaign'
    };
    var b = h('button', 'btn btn-gold rm-ev', '🔔 ذكّرني'); b.type = 'button';
    b.setAttribute('aria-label', 'ذكّرني بموعد: ' + e.title);
    b.addEventListener('click', function () { openSheet(o); });
    card.appendChild(b); card.classList.add('has-rm');
  });

  var ws = document.createElement('script'); ws.src = '/welcome.js'; document.body.appendChild(ws);
})();
