(function () {
  var S = window.SITE || {};
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var ICONS = {
    stethoscope: '<path d="M6 3v6a4 4 0 008 0V3"/><path d="M10 13v3a5 5 0 0010 0v-2"/><circle cx="20" cy="12" r="2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    school: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>',
    kaaba: '<path d="M4 8l8-4 8 4v10l-8 3-8-3z"/><path d="M4 11l8 3 8-3"/>',
    council: '<circle cx="12" cy="7" r="3"/><path d="M5 21v-2a7 7 0 0114 0v2"/><path d="M2 12h3M19 12h3"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[k] || ICONS.star) + '</svg>'; };
  var SOC = {
    facebook: ['فيسبوك', '<svg viewBox="0 0 24 24"><path fill="#1877f2" d="M24 12a12 12 0 10-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0024 12z"/></svg>'],
    instagram: ['إنستغرام', '<svg viewBox="0 0 24 24" fill="none" stroke="#c13584" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#c13584"/></svg>'],
    tiktok: ['تيك توك', '<svg viewBox="0 0 24 24"><path fill="#111" d="M16.5 3c.4 2.2 1.8 3.7 4 4v3.2a8 8 0 01-4-1.2v6.6A6.4 6.4 0 1110 9.2v3.3a3.1 3.1 0 102.3 3V3z"/></svg>'],
    youtube: ['يوتيوب', '<svg viewBox="0 0 24 24"><path fill="#f00" d="M23 7.2a3 3 0 00-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 001 7.2 31 31 0 00.5 12 31 31 0 001 16.8a3 3 0 002.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 002.1-2.1 31 31 0 00.5-4.8 31 31 0 00-.5-4.8z"/><path fill="#fff" d="M9.8 15.1V8.9l5.4 3.1z"/></svg>'],
    telegram: ['تيلغرام', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#229ed9"/><path fill="#fff" d="M5.4 11.8l11.6-4.5c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1.1.5l-3-2.2-1.5 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.2-.2 0-.3-.4-.1l-6.9 4.4-3-.9c-.6-.2-.7-.6.3-.9z"/></svg>']
  };
  var WA_SVG = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.6 14.1c-.2.7-1.4 1.3-2 1.3-.5.1-1.2.1-1.9-.1-2.9-1-4.8-3.8-5-4-.1-.2-1.2-1.6-1.2-3s.7-2.2 1-2.5c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.5.7c-.2.2-.3.4-.1.7.2.4.9 1.4 1.9 2.2 1.3 1.1 2.3 1.4 2.7 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.6.4.1.1.1.7-.1 1.3z"/></svg>';

  var now = Date.now();
  var voteStart = new Date(S.electionDay + 'T08:00:00+01:00').getTime();
  var voteEnd = new Date(S.electionDay + 'T23:59:59+01:00').getTime();
  var silence = new Date(S.silenceStart || (S.electionDay + 'T00:00:00+01:00')).getTime();
  var phase = S.phase && S.phase !== 'auto' ? S.phase : (now < silence ? 'campaign' : now <= voteEnd ? 'silence' : (S.result === 'elected' ? 'elected' : 'thanks'));
  if (phase === 'thanks' && S.result === 'elected') phase = 'elected';
  document.documentElement.dataset.phase = phase;

  var wa = (S.whatsapp || '').replace(/\D/g, '');
  var fullName = (S.title ? S.title + ' ' : '') + S.name;

  $('t-brand').textContent = fullName;
  $('t-sub').textContent = S.assembly + ' — ' + S.wilaya;
  $('t-list').innerHTML = 'القائمة <b class="num">' + S.listNumber + '</b>';
  $('h-title').textContent = S.title || '';
  $('h-name').textContent = S.name;
  $('h-party').textContent = S.party;
  $('h-party2').textContent = S.party;
  $('q-slogan').textContent = S.slogan;
  $('q-tagline').textContent = S.tagline;
  $('h-list').textContent = S.listNumber;
  $('h-cand').textContent = 'المترشح رقم ' + S.candidateNumber;
  var hl = S.headline || '';
  var m = hl.match(/^(\S+\s\S+)(.*)$/);
  if (m) { $('h-headline').append(el('em', '', m[1]), document.createTextNode(m[2])); } else $('h-headline').textContent = hl;
  $('h-slogan').textContent = S.slogan;
  $('h-tagline').textContent = S.tagline;
  $('ft-name').textContent = fullName + ' — القائمة ' + S.listNumber;
  $('ft-sub').textContent = S.party + ' · ' + S.assembly + ' · ولاية ' + S.wilaya;

  var kicker = $('h-kicker'), cta = $('h-cta'), notice = $('notice');
  if (phase === 'elected') {
    kicker.textContent = 'عضو ' + S.assembly + ' — ' + S.wilaya;
    notice.className = 'notice elected'; notice.textContent = S.electedMessage; notice.hidden = false;
  } else if (phase === 'thanks') {
    kicker.textContent = 'شكراً لثقتكم — ' + S.wilaya;
    notice.className = 'notice thanks'; notice.textContent = S.thanksMessage; notice.hidden = false;
  } else {
    kicker.innerHTML = 'الانتخابات المحلية — المجلس الولائي · <span class="num">28</span> نوفمبر 2026';
    if (phase === 'silence') {
      notice.className = 'notice silence';
      notice.textContent = now >= voteStart && now <= voteEnd ? 'اليوم يوم الاقتراع — صوتك أمانة.' : 'انتهت الحملة الانتخابية — فترة الصمت الانتخابي سارية.';
      notice.hidden = false;
    }
  }
  function addBtn(href, cls, html, ext) { var a = el('a', 'btn ' + cls); a.href = href; a.innerHTML = html; if (ext) { a.target = '_blank'; a.rel = 'noopener'; } cta.appendChild(a); }
  addBtn('#program', 'btn-green', phase === 'elected' ? 'متابعة الالتزامات' : 'اكتشف البرنامج');
  if (phase !== 'silence') addBtn('#contact', 'btn-ghost', phase === 'elected' ? 'أرسل انشغالك' : 'شاركنا رأيك');
  if (S.socials && S.socials.facebook) addBtn(S.socials.facebook, 'btn-ghost', SOC.facebook[1] + 'صفحته على فيسبوك', true);

  if (phase === 'campaign' || (phase === 'silence' && now < voteStart)) {
    $('countdown').hidden = false;
    var tick = function () {
      var l = Math.max(0, voteStart - Date.now());
      $('cd-d').textContent = Math.floor(l / 864e5);
      $('cd-h').textContent = Math.floor(l / 36e5) % 24;
      $('cd-m').textContent = Math.floor(l / 6e4) % 60;
    };
    tick(); setInterval(tick, 30000);
  }

  (S.career || []).forEach(function (c) {
    var d = el('div', 'cv'); var i = el('div', 'ic'); i.innerHTML = svg(c.icon); d.append(i, el('p', '', c.text)); $('career').appendChild(d);
  });
  if (S.about) { $('about-text').textContent = S.about; $('about-text').hidden = false; }

  var axes = (S.program || []).filter(function (a) { return a && a.title; });
  var STL = { planned: 'مُبرمج', progress: 'قيد الإنجاز', done: 'تم الإنجاز' };
  if (phase === 'elected') {
    $('p-eb').textContent = 'متابعة الالتزامات';
    $('p-title').textContent = 'ما وعدنا به… وما أنجزناه';
    $('p-sub').textContent = 'كل محور من البرنامج بحالته، يُحدَّث طوال العهدة.';
    if (axes.length) {
      var done = axes.filter(function (a) { return a.status === 'done'; }).length;
      var prog = axes.filter(function (a) { return a.status === 'progress'; }).length;
      var pct = Math.round(((done + prog * 0.5) / axes.length) * 100);
      $('p-pct').textContent = 'نسبة التقدم ' + pct + '%';
      $('p-bar').style.width = pct + '%';
      $('p-count').textContent = done + ' منجز · ' + prog + ' قيد الإنجاز · ' + (axes.length - done - prog) + ' مُبرمج';
      $('p-progress').hidden = false;
    }
  }
  if (!axes.length) {
    var s = el('div', 'soon'); s.append(el('b', '', 'البرنامج الكامل يُنشر قريباً'), el('span', '', 'تابعوا الصفحة الرسمية لمعرفة محاور البرنامج فور نشرها.'));
    $('axes').appendChild(s); $('axes').style.display = 'block';
  }
  axes.forEach(function (a) {
    var c = el('article', 'axis'); var r = el('div', 'row');
    r.appendChild(el('span', 'em', a.icon || '📌'));
    if (phase === 'elected') r.appendChild(el('span', 'st st-' + (a.status || 'planned'), STL[a.status] || STL.planned));
    c.append(r, el('h3', '', a.title));
    if (a.summary) c.appendChild(el('p', '', a.summary));
    if (a.points && a.points.length) { var ul = el('ul'); a.points.forEach(function (p) { if (p) ul.appendChild(el('li', '', p)); }); c.appendChild(ul); }
    $('axes').appendChild(c);
  });

  var evs = (S.events || []).filter(function (e) { return e && e.title && e.date; }).sort(function (a, b) { return (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')); });
  if (phase !== 'campaign') {
    $('c-eb').textContent = phase === 'elected' ? 'النشاطات' : 'أرشيف الحملة';
    $('c-title').textContent = phase === 'elected' ? 'لقاءات ونشاطات المنتخب' : 'محطات الحملة الانتخابية';
    $('c-sub').textContent = phase === 'elected' ? 'زيارات ميدانية ولقاءات مع المواطنين خلال العهدة.' : 'شكراً لكل من حضر واستمع وشارك.';
    $('nav-campaign').textContent = phase === 'elected' ? 'النشاطات' : 'الحملة';
  }
  var MONTHS = ['جانفي','فيفري','مارس','أفريل','ماي','جوان','جويلية','أوت','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  if (!evs.length) {
    var s2 = el('div', 'soon'); s2.append(el('b', '', phase === 'campaign' ? 'مواعيد التجمعات تُعلن قريباً' : 'لا توجد نشاطات منشورة بعد'), el('span', '', 'ستظهر هنا المواعيد والأماكن مع رابط الخريطة.'));
    $('events').appendChild(s2);
  }
  evs.forEach(function (e) {
    var t = new Date(e.date + 'T' + (e.time || '12:00') + ':00+01:00');
    var past = t.getTime() + 3 * 36e5 < now;
    var r = el('div', 'ev' + (past ? ' past' : ''));
    var d = el('div', 'd'); d.innerHTML = '<b class="num">' + parseInt(e.date.slice(8, 10), 10) + '</b>' + MONTHS[parseInt(e.date.slice(5, 7), 10) - 1];
    var x = el('div'); x.append(el('h3', '', e.title)); x.appendChild(el('div', 'm', [e.time ? 'الساعة ' + e.time : '', e.place].filter(Boolean).join(' · ')));
    if (e.note) x.appendChild(el('div', 'm', e.note));
    r.append(d, x);
    var q = e.mapUrl || (e.place ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.place + ' ' + S.wilaya) : '');
    if (q) { var a = el('a', 'btn btn-line', 'الخريطة'); a.href = q; a.target = '_blank'; a.rel = 'noopener'; r.appendChild(a); }
    $('events').appendChild(r);
  });

  (S.videos || []).forEach(function (u) {
    var id = (String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1]; if (!id) return;
    var w = el('div', 'video'); w.innerHTML = '<iframe loading="lazy" allowfullscreen title="فيديو" src="https://www.youtube-nocookie.com/embed/' + id + '"></iframe>'; $('videos').appendChild(w);
  });
  (S.gallery || []).forEach(function (u) { var i = el('img'); i.src = u; i.alt = 'من نشاطات الحملة'; i.loading = 'lazy'; $('gallery').appendChild(i); });
  if (!(S.gallery || []).length && !(S.videos || []).length) $('media').hidden = true;

  if (phase === 'elected') { $('k-eb').textContent = 'انشغالات المواطنين'; $('k-title').textContent = 'بابنا مفتوح طوال العهدة'; $('f-title').textContent = 'أرسل انشغالك'; }
  if (phase === 'thanks') { $('k-title').textContent = 'نواصل التواصل معكم'; }
  if (phase === 'silence') { $('msg-form').hidden = true; }
  var any = false;
  Object.keys(SOC).forEach(function (k) {
    var u = S.socials && S.socials[k]; if (!u) return; any = true;
    var a = el('a', 'soc'); a.href = u; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = SOC[k][1]; var sp = el('span', '', SOC[k][0]); sp.appendChild(el('small', '', k === 'telegram' ? 'راسلنا مباشرة لانشغالاتكم' : 'الصفحة الرسمية')); a.appendChild(sp);
    $('socials').appendChild(a);
  });
  if (wa) {
    any = true;
    var a = el('a', 'soc'); a.href = 'https://wa.me/' + wa; a.target = '_blank'; a.rel = 'noopener'; a.style.color = '#128c4b';
    a.innerHTML = WA_SVG; var sp = el('span', '', 'واتساب: انشغالاتكم ورسائلكم'); sp.appendChild(el('small', '', 'اضغط هنا لمراسلتنا مباشرة')); a.appendChild(sp);
    $('socials').appendChild(a);
    if (phase !== 'silence') { var f = $('fab'); f.href = 'https://wa.me/' + wa; f.innerHTML = WA_SVG + 'واتساب'; f.hidden = false; }
  }
  if (S.phone) { any = true; var p = el('div', 'soc'); var ps = el('span', '', '📞 الهاتف'); ps.appendChild(el('small', 'num', S.phone.replace(/[^\d +]/g, ''))); p.appendChild(ps); $('socials').appendChild(p); }
  $('soc-hint').hidden = any;
  if (any && $('socials').previousElementSibling) $('socials').previousElementSibling.textContent = 'قنوات التواصل المباشر';

  $('f-hint').textContent = wa ? 'ستُفتح رسالتك جاهزة في واتساب، اضغط «إرسال» هناك.' : 'التواصل عبر واتساب يُفعَّل قريباً، يمكنك المراسلة عبر الصفحة الرسمية.';
  if (!wa) $('f-send').disabled = true;
  $('msg-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!wa) return;
    var txt = 'السلام عليكم ' + fullName + '\n' +
      'الموضوع: ' + $('f-topic').value + '\n' +
      ($('f-name').value ? 'الاسم: ' + $('f-name').value + '\n' : '') +
      ($('f-place').value ? 'البلدية/الحي: ' + $('f-place').value + '\n' : '') + '\n' + $('f-msg').value;
    window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  });
  var URL0 = 'https://dr-hachemi-mebrek.vercel.app/';
  var shTxt = fullName + ' — القائمة ' + S.listNumber + ' (' + S.party + ')\n' + S.slogan + ' · ' + S.tagline + '\n' + URL0;
  $('sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent(shTxt);
  $('sh-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(URL0);
  function toast(t) { var d = el('div', 'toast', t); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200); }
  $('sh-copy').addEventListener('click', function () {
    if (navigator.share) { navigator.share({ title: fullName, text: shTxt, url: URL0 }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(URL0) : Promise.reject()).then(function () { toast('تم نسخ الرابط'); }, function () { toast(URL0); });
  });

  /* تثبيت كتطبيق */
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  var deferred = null, inst = $('install');
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (!standalone) inst.hidden = false; });
  if (isIOS && !standalone) inst.hidden = false;
  inst.addEventListener('click', function () {
    if (deferred) { deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; inst.hidden = true; }); return; }
    $('ios-tip').hidden = false;
  });
  $('ios-close').addEventListener('click', function () { $('ios-tip').hidden = true; });
  window.addEventListener('appinstalled', function () { inst.hidden = true; toast('تم تثبيت التطبيق'); });
})();
