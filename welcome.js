/* ترحيب ذكي: تحية حسب الوقت، زائر جديد أو عائد، كلمات مفتاحية تفاعلية، واشتراك بضغطة */
(function () {
  if (document.documentElement.dataset.phase !== 'campaign') return;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  if (ss('wl-seen')) return;

  var visits = parseInt(ls('wl-visits') || '0', 10) + 1; ls('wl-visits', String(visits));
  var today = new Date().toISOString().slice(0, 10), lastDay = ls('wl-day');
  var days = Math.ceil((Date.parse('2026-11-28T00:00:00+01:00') - Date.now()) / 864e5);
  var left = days <= 1 ? 'غداً موعدك مع الكفاءة' : 'بقي ' + days + (days <= 10 ? ' أيام' : ' يوماً') + ' على موعدك مع الكفاءة';
  var h = parseInt(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Africa/Algiers' }).format(new Date()), 10) % 24;
  var greet = h >= 5 && h < 12 ? ['صباح الخير', '☀️'] : h >= 12 && h < 17 ? ['طاب يومك', '🌤️'] : ['مساء الخير', '🌙'];
  var returning = visits > 1;

  var css = document.createElement('style');
  css.textContent =
    '.wl{position:fixed;inset:0;z-index:220;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,24,13,0);transition:background .35s}' +
    '.wl.on{background:rgba(2,24,13,.66);backdrop-filter:blur(4px)}.wl[hidden]{display:none}' +
    '.wl-card{position:relative;width:min(460px,100%);max-height:calc(100dvh - 32px);overflow:auto;border-radius:28px;padding:26px 22px 20px;color:#fff;text-align:center;' +
    'background:radial-gradient(400px 220px at 50% -10%,rgba(246,210,122,.30),transparent 70%),linear-gradient(160deg,#04301b,#063d22 55%,#0a5a30);' +
    'box-shadow:0 30px 80px rgba(0,0,0,.5);transform:translateY(30px) scale(.96);opacity:0;transition:transform .45s cubic-bezier(.2,.9,.2,1.1),opacity .35s}' +
    '.wl.on .wl-card{transform:none;opacity:1}' +
    '.wl-card::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:2px;pointer-events:none;' +
    'background:conic-gradient(from var(--wa,0deg),#f6d27a,#0d9447,#d21f3c,#f6d27a);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:wlspin 6s linear infinite}' +
    '@property --wa{syntax:"<angle>";inherits:false;initial-value:0deg}@keyframes wlspin{to{--wa:360deg}}' +
    '.wl-x{position:absolute;top:12px;left:12px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:1.3rem;cursor:pointer}' +
    '.wl-av{width:96px;height:96px;margin:0 auto 10px;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,#1a8f4c,#063d22);' +
    'box-shadow:0 0 0 3px rgba(246,210,122,.8),0 0 34px rgba(246,210,122,.55);animation:wlglow 3s ease-in-out infinite}' +
    '.wl-av img{width:100%;height:118%;object-fit:cover;object-position:50% 8%}' +
    '@keyframes wlglow{50%{box-shadow:0 0 0 3px rgba(246,210,122,1),0 0 52px rgba(246,210,122,.8)}}' +
    '.wl-hi{font-size:.95rem;color:var(--gold-2,#f6d27a);font-weight:700}' +
    '.wl h2{font-family:Cairo,sans-serif;font-size:1.45rem;margin:4px 0 6px;line-height:1.35;color:#fff}' +
    '.wl-type{font-family:Cairo,sans-serif;font-size:1.15rem;min-height:1.7em;margin:2px 0 12px}' +
    '.wl-type b{color:#f6d27a;text-shadow:0 0 18px rgba(246,210,122,.6)}.wl-type i{display:inline-block;width:2px;height:1.1em;background:#f6d27a;vertical-align:-3px;margin-inline-start:2px;animation:wlblink 1s steps(1) infinite}' +
    '@keyframes wlblink{50%{opacity:0}}' +
    '.wl-cd{display:inline-flex;gap:6px;align-items:center;background:rgba(210,31,60,.9);padding:5px 12px;border-radius:999px;font-weight:800;font-size:.85rem;box-shadow:0 6px 18px rgba(210,31,60,.4)}' +
    '.wl-k{margin:16px 0 4px;font-size:.82rem;color:rgba(255,255,255,.75);letter-spacing:.3px}' +
    '.wl-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:14px}' +
    '.wl-chips button{font:inherit;font-weight:700;font-size:.9rem;color:#fff;cursor:pointer;padding:8px 13px;border-radius:999px;' +
    'background:rgba(255,255,255,.09);border:1px solid rgba(246,210,122,.35);transition:transform .2s,background .2s,box-shadow .2s;animation:wlpop .45s both}' +
    '.wl-chips button:hover,.wl-chips button:focus-visible{transform:translateY(-2px);background:rgba(246,210,122,.2);box-shadow:0 0 18px rgba(246,210,122,.35)}' +
    '@keyframes wlpop{from{opacity:0;transform:translateY(8px) scale(.9)}}' +
    '.wl-sub{background:rgba(0,0,0,.18);border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:14px;display:grid;gap:8px;text-align:right}' +
    '.wl-sub>b{font-family:Cairo,sans-serif;text-align:center}' +
    '.wl-sub a,.wl-sub button{all:unset;cursor:pointer;display:flex;gap:10px;align-items:center;padding:11px 13px;border-radius:14px;background:#fff;color:#063d22;transition:transform .2s}' +
    '.wl-sub a:hover,.wl-sub button:hover{transform:translateY(-1px)}.wl-sub a i,.wl-sub button i{font-style:normal;font-size:1.35rem}' +
    '.wl-sub span b{display:block;font-weight:800}.wl-sub span small{display:block;color:#55675e;font-size:.78rem}' +
    '.wl-sub .done{background:#e9f9ef}.wl-sub .gold{background:linear-gradient(135deg,#e7b13a,#f6d27a);color:#3a2600}.wl-sub .gold small{color:#5a4100}' +
    '.wl-go{display:inline-block;margin-top:12px;color:#fff;opacity:.85;font-weight:700;background:none;border:0;font:inherit;cursor:pointer;text-decoration:underline;text-underline-offset:4px}' +
    '.wl-back{position:fixed;z-index:200;top:76px;left:50%;transform:translate(-50%,-20px);opacity:0;transition:.35s;padding:10px 18px;border-radius:999px;color:#fff;font-weight:700;' +
    'background:linear-gradient(135deg,#063d22,#0a7a3b);box-shadow:0 12px 30px rgba(0,0,0,.3),inset 0 0 0 1px rgba(246,210,122,.5);white-space:nowrap;max-width:calc(100% - 24px);overflow:hidden;text-overflow:ellipsis}' +
    '.wl-back.on{transform:translate(-50%,0);opacity:1}' +
    '@media (prefers-reduced-motion:reduce){.wl-card::before,.wl-av,.wl-chips button{animation:none}}';
  document.head.appendChild(css);

  /* عائد أنجز الاشتراكين، أو جاء من رابط مباشر: تحية صغيرة فقط */
  var calDone = !!ls('cal-sub'), pushDone = !!ls('nt-on');
  if (location.hash || (returning && calDone && pushDone) || (returning && lastDay === today)) {
    ss('wl-seen', '1');
    if (returning) {
      var t = document.createElement('div'); t.className = 'wl-back'; t.setAttribute('role', 'status');
      t.textContent = greet[1] + ' ' + greet[0] + '، مرحباً بعودتك 🤍 ' + left;
      document.body.appendChild(t);
      setTimeout(function () { t.classList.add('on'); }, 1200);
      setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 400); }, 6500);
    }
    return;
  }

  var KEYS = ['الكفاءة', 'الخبرة', 'النزاهة', 'شبابها', 'صوتك'];
  var CHIPS = [
    ['🎓', 'الكفاءة', function () { go('#about'); }],
    ['🩺', 'من الميدان', function () { go('#field'); }],
    ['🇩🇿', 'أمانة الشهداء', function () { go('#amana'); }],
    ['🌱', 'الشباب', function () { ai('أنا شاب، لماذا أشارك في الانتخابات؟'); }],
    ['🤖', 'اسأل المساعد', function () { ai(); }],
    ['🗳️', 'القائمة 04', function () { go('#vote'); }]
  ];

  var wl = document.createElement('div'); wl.className = 'wl'; wl.hidden = true;
  wl.setAttribute('role', 'dialog'); wl.setAttribute('aria-modal', 'true'); wl.setAttribute('aria-label', 'ترحيب');
  wl.innerHTML =
    '<div class="wl-card">' +
    '<button class="wl-x" type="button" aria-label="إغلاق">×</button>' +
    '<div class="wl-av"><img src="/img/cutout.webp" alt="الدكتور الهاشمي مبرك"></div>' +
    '<div class="wl-hi"></div><h2></h2>' +
    '<div class="wl-type" aria-live="polite">مسيلة أفضل تبدأ بـ<b></b><i></i></div>' +
    '<span class="wl-cd">⏳ <span></span></span>' +
    '<div class="wl-k">اكتشف بكلمة واحدة</div><div class="wl-chips"></div>' +
    '<div class="wl-sub"><b>كن في قلب الحملة</b></div>' +
    '<button class="wl-go" type="button">تصفّح الموقع ←</button>' +
    '</div>';
  document.body.appendChild(wl);
  wl.querySelector('.wl-hi').textContent = greet[1] + ' ' + greet[0] + (returning ? '، مرحباً بعودتك 🤍' : '، أهلاً وسهلاً 🤍');
  wl.querySelector('h2').textContent = returning ? 'يسعدنا أن نراك مجدداً في موقع الدكتور الهاشمي مبرك' : 'مرحباً بك في الموقع الرسمي للدكتور الهاشمي مبرك';
  wl.querySelector('.wl-cd span').textContent = left;

  var chips = wl.querySelector('.wl-chips');
  CHIPS.forEach(function (c, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c[0] + ' ' + c[1];
    b.style.animationDelay = (300 + i * 70) + 'ms'; b.onclick = c[2]; chips.appendChild(b);
  });

  /* الاشتراك: تقويم الحملة + تنبيهات الهاتف */
  var sub = wl.querySelector('.wl-sub');
  var cal = document.createElement('a'); cal.className = calDone ? 'done' : 'gold';
  cal.innerHTML = '<i>📆</i><span><b></b><small></small></span>';
  function paintCal() {
    cal.className = ls('cal-sub') ? 'done' : 'gold';
    cal.querySelector('b').textContent = ls('cal-sub') ? 'تقويم الحملة مضاف ✅' : 'اشترك في تقويم الحملة';
    cal.querySelector('small').textContent = ls('cal-sub') ? 'تأكّد أنك ضغطت «إضافة» في التقويم' : 'ضغطة واحدة، وتصلك كل المواعيد ويوم الاقتراع تلقائياً';
  }
  if (window.mebrekCal) {
    cal.href = window.mebrekCal.url(); cal.target = '_blank'; cal.rel = 'noopener';
    cal.addEventListener('click', function () { window.mebrekCal.mark(); setTimeout(paintCal, 300); });
    paintCal(); sub.appendChild(cal);
  }
  var nt = document.createElement('button'); nt.type = 'button'; nt.hidden = true;
  nt.innerHTML = '<i>🔔</i><span><b></b><small></small></span>';
  function paintNt() {
    var st = window.mebrekPush && window.mebrekPush.state ? window.mebrekPush.state() : null;
    if (!st || !st.ready || (!st.supported && !st.ios)) { nt.hidden = true; return; }
    nt.hidden = false;
    nt.className = st.subscribed ? 'done' : '';
    nt.querySelector('b').textContent = st.subscribed ? 'التنبيهات مفعّلة ✅' : !st.supported ? 'التنبيهات على الآيفون' : 'فعّل تنبيهات الهاتف';
    nt.querySelector('small').textContent = st.subscribed ? 'سيصلك كل جديد مباشرة' : !st.supported ? 'ثبّت الموقع على الشاشة الرئيسية أولاً' : 'تذكير فوري قبل كل تجمّع';
  }
  nt.onclick = function () {
    var st = window.mebrekPush.state();
    if (!st.supported) { close(); var tip = document.getElementById('ios-tip'); if (tip) tip.hidden = false; return; }
    window.mebrekPush.enable(function () { paintNt(); });
    setTimeout(paintNt, 400);
  };
  sub.appendChild(nt);
  var tries = 0, poll = setInterval(function () { paintNt(); if (++tries > 20 || !nt.hidden) clearInterval(poll); }, 500);

  /* كتابة متحركة للكلمات المفتاحية */
  var tb = wl.querySelector('.wl-type b'), ki = 0, ci = 0, del = false, timer = null;
  function type() {
    var w = KEYS[ki];
    if (!del) { ci++; tb.textContent = w.slice(0, ci); if (ci === w.length) { del = true; timer = setTimeout(type, 1500); return; } }
    else { ci--; tb.textContent = w.slice(0, ci); if (ci === 0) { del = false; ki = (ki + 1) % KEYS.length; } }
    timer = setTimeout(type, del ? 45 : 95);
  }

  var last = null;
  function open() {
    last = document.activeElement; wl.hidden = false; document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { wl.classList.add('on'); });
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) tb.textContent = KEYS[0]; else type();
    wl.querySelector('.wl-x').focus();
    ss('wl-seen', '1'); ls('wl-day', today);
  }
  function close() {
    clearTimeout(timer); clearInterval(poll);
    wl.classList.remove('on'); document.body.style.overflow = '';
    setTimeout(function () { wl.hidden = true; }, 350);
    if (last && last.focus) last.focus();
  }
  function go(hash) {
    close();
    setTimeout(function () { var el = document.querySelector(hash); if (el && !el.hidden) el.scrollIntoView({ behavior: 'smooth' }); else location.hash = hash; }, 360);
  }
  function ai(q) { close(); setTimeout(function () { if (window.openAI) window.openAI(q); }, 380); }
  wl.querySelector('.wl-x').onclick = close;
  wl.querySelector('.wl-go').onclick = close;
  wl.addEventListener('click', function (e) { if (e.target === wl) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !wl.hidden) close(); });
  window.mebrekWelcomeOpen = function () { return !wl.hidden; };

  setTimeout(open, returning ? 1500 : 2500);
})();
