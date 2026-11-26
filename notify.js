/* تفعيل تنبيهات الحملة على الهاتف (Web Push) — بموافقة الزائر فقط */
(function () {
  var phase = document.documentElement.dataset.phase;
  if (phase === 'silence') return;
  var ua = navigator.userAgent || '';
  var ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var KEY = null, subscribed = false, busy = false;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var LATER = 15 * 60 * 1000, laterTimer = null, toastMode = null;

  var css = document.createElement('style');
  css.textContent =
    '.nt-toast{position:fixed;z-index:190;left:50%;bottom:92px;transform:translate(-50%,24px);opacity:0;width:min(440px,calc(100% - 24px));' +
    'display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;padding:14px 16px;border-radius:20px;color:#fff;' +
    'background:linear-gradient(135deg,#063d22,#0a6a35);box-shadow:0 18px 44px rgba(0,0,0,.35),inset 0 0 0 1px rgba(246,210,122,.4);transition:transform .3s,opacity .3s}' +
    '.nt-toast.on{transform:translate(-50%,0);opacity:1}.nt-toast[hidden]{display:none}' +
    '.nt-toast .bi{font-size:28px;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:rgba(246,210,122,.18);animation:ntring 2.6s ease-in-out infinite}' +
    '.nt-toast b{display:block;font-size:1rem}.nt-toast p{margin:2px 0 0;font-size:.88rem;color:rgba(255,255,255,.86);line-height:1.5}' +
    '.nt-toast .row{grid-column:1/-1;display:flex;gap:8px}.nt-toast .row .btn{flex:1;padding:10px 12px;font-size:.95rem}' +
    '.nt-toast .x{position:absolute;top:6px;left:8px;background:none;border:0;color:#fff;opacity:.7;font-size:1.3rem;cursor:pointer}' +
    '.nt-ok{background:rgba(255,255,255,.14)!important;box-shadow:inset 0 0 0 2px rgba(246,210,122,.6)!important;color:#fff!important}' +
    '.rm-opt.nt{background:#fff8e6;border-color:#f3dc9c}.rm-opt.nt.done{background:#eef8f1;border-color:#bfe9cf}' +
    '@keyframes ntring{0%,70%,100%{transform:rotate(0)}75%{transform:rotate(14deg)}82%{transform:rotate(-10deg)}89%{transform:rotate(6deg)}}' +
    '@media (prefers-reduced-motion:reduce){.nt-toast .bi{animation:none}}';
  document.head.appendChild(css);

  function b64(s) {
    var p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(r.length);
    for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
    return o;
  }
  function reg() { return navigator.serviceWorker.getRegistration('/').then(function (r) { return r || navigator.serviceWorker.register('/sw.js'); }).then(function () { return navigator.serviceWorker.ready; }); }

  /* ---------- الإشعار المنبثق اللطيف ---------- */
  var toast = document.createElement('div'); toast.className = 'nt-toast'; toast.hidden = true; toast.setAttribute('role', 'dialog'); toast.setAttribute('aria-label', 'تنبيهات الحملة');
  toast.innerHTML = '<button class="x" type="button" aria-label="إغلاق">×</button><span class="bi" aria-hidden="true">🔔</span><div><b></b><p></p></div><div class="row"><button class="btn btn-gold go" type="button"></button><button class="btn btn-ghost later" type="button">لاحقاً</button></div>';
  document.body.appendChild(toast);
  function showToast(mode) {
    var t = toast.querySelector('b'), p = toast.querySelector('p'), go = toast.querySelector('.go');
    if (mode === 'ios') {
      t.textContent = 'تنبيهات الحملة على الآيفون';
      p.textContent = 'ثبّت الموقع على الشاشة الرئيسية أولاً، ثم افتحه من هناك وفعّل التنبيهات ليصلك تذكير يوم الاقتراع.';
      go.textContent = 'كيف أثبّته؟';
    } else {
      t.textContent = 'تابع الحملة لحظة بلحظة';
      p.textContent = 'فعّل التنبيهات ليصلك تذكير بمواعيد التجمعات ويوم الاقتراع، القائمة 04.';
      go.textContent = '🔔 فعّل التنبيهات';
    }
    toast.dataset.mode = mode;
    toast.hidden = false; requestAnimationFrame(function () { toast.classList.add('on'); });
  }
  function hideToast(snooze) {
    toast.classList.remove('on'); setTimeout(function () { toast.hidden = true; }, 300);
    if (snooze) {
      /* «لاحقاً»: يعود التذكير بعد 15 دقيقة، أو عند فتح الموقع مرة أخرى */
      ss('nt-later', String(Date.now()));
      clearTimeout(laterTimer);
      laterTimer = setTimeout(function () { if (!subscribed && toastMode) showToast(toastMode); }, LATER);
    }
  }
  toast.querySelector('.x').onclick = function () { hideToast(true); };
  toast.querySelector('.later').onclick = function () { hideToast(true); };
  toast.querySelector('.go').onclick = function () {
    if (toast.dataset.mode === 'ios') { hideToast(true); var tip = document.getElementById('ios-tip'); if (tip) tip.hidden = false; return; }
    hideToast(false); enable();
  };

  /* ---------- أزرار داخل بطاقة التذكير ونافذته ---------- */
  var cardBtn = null, sheetOpt = null;
  function paint() {
    var denied = supported && Notification.permission === 'denied';
    if (cardBtn) {
      cardBtn.disabled = subscribed || denied;
      cardBtn.classList.toggle('nt-ok', subscribed);
      cardBtn.textContent = subscribed ? '✅ التنبيهات مفعّلة' : denied ? 'التنبيهات محظورة في المتصفح' : busy ? '…جارٍ التفعيل' : '📲 فعّل تنبيهات الحملة';
    }
    if (sheetOpt) {
      sheetOpt.classList.toggle('done', subscribed);
      sheetOpt.querySelector('b').textContent = subscribed ? 'التنبيهات مفعّلة على هذا الجهاز ✅' : 'فعّل تنبيهات الحملة على هاتفي';
      sheetOpt.querySelector('small').textContent = denied ? 'سمح بالإشعارات من إعدادات المتصفح أولاً' : subscribed ? 'سيصلك كل جديد مباشرة' : 'يصلك كل جديد: التجمعات وتذكير يوم الاقتراع';
    }
  }
  function addUI() {
    var btns = document.querySelector('#remind .rm-btns');
    if (btns && (supported || ios)) {
      cardBtn = document.createElement('button'); cardBtn.type = 'button'; cardBtn.className = 'btn btn-ghost';
      cardBtn.addEventListener('click', function () { if (!supported && ios) showToast('ios'); else enable(); });
      btns.appendChild(cardBtn);
    }
    var panel = document.querySelector('.rm-sheet .rm-panel'), first = panel && panel.querySelector('.rm-opt');
    if (panel && first && (supported || ios)) {
      sheetOpt = document.createElement('a'); sheetOpt.className = 'rm-opt nt'; sheetOpt.href = '#';
      sheetOpt.innerHTML = '<i>📲</i><span><b></b><small></small></span>';
      sheetOpt.addEventListener('click', function (e) { e.preventDefault(); if (!supported && ios) showToast('ios'); else enable(); });
      panel.insertBefore(sheetOpt, first);
    }
    paint();
  }

  /* ---------- الاشتراك ---------- */
  function enable(cb) {
    if (busy || subscribed || !supported || !KEY) { if (cb) cb(); return; }
    busy = true; paint();
    var perm = Notification.permission === 'granted' ? Promise.resolve('granted') : Notification.requestPermission();
    Promise.resolve(perm).then(function (p) {
      if (p !== 'granted') throw new Error('denied');
      return reg();
    }).then(function (r) {
      return r.pushManager.getSubscription().then(function (s) { return s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) }); });
    }).then(function (s) {
      return fetch('/api/push?a=sub', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sub: s.toJSON(), welcome: true }) })
        .then(function (r) { if (!r.ok) throw new Error('server'); });
    }).then(function () {
      subscribed = true; ls('nt-on', '1');
    }).catch(function () {}).then(function () { busy = false; paint(); if (typeof cb === 'function') cb(); });
  }

  /* ---------- البداية ---------- */
  fetch('/api/push?a=config').then(function (r) { return r.json(); }).then(function (c) {
    if (!c || !c.enabled || !c.key) return;
    KEY = c.key;
    var check = supported ? reg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) { subscribed = !!s; }).catch(function () {}) : Promise.resolve();
    return check.then(function () {
      addUI();
      if (subscribed) return;
      var mode = supported ? (Notification.permission === 'default' ? 'push' : null) : (ios && !standalone ? 'ios' : null);
      if (!mode) return;
      toastMode = mode;
      /* ضغط «لاحقاً» في هذه الزيارة: ننتظر حتى تكتمل 15 دقيقة ثم نذكّر */
      var later = parseInt(ss('nt-later') || '0', 10), left = later + LATER - Date.now();
      if (left > 0) { laterTimer = setTimeout(function () { if (!subscribed) showToast(mode); }, left); return; }
      var shown = false;
      function go() {
        if (shown || subscribed) return;
        if (window.mebrekWelcomeOpen && window.mebrekWelcomeOpen()) { setTimeout(go, 15000); return; }
        shown = true; showToast(mode); removeEventListener('scroll', onScroll);
      }
      function onScroll() { if (scrollY > (document.documentElement.scrollHeight - innerHeight) * 0.35) go(); }
      setTimeout(go, 25000);
      addEventListener('scroll', onScroll, { passive: true });
    });
  }).catch(function () {});

  window.mebrekPush = { enable: enable, state: function () { return { ready: !!KEY, subscribed: subscribed, supported: supported, ios: ios, standalone: standalone }; } };
})();
