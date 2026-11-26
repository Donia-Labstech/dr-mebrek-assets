/* مساعد الحملة الذكي — واجهة المحادثة */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var box = $('ai'), log = $('ai-log'), form = $('ai-form'), inp = $('ai-in'), send = $('ai-send'), sugg = $('ai-sugg');
  var hist = [], busy = false, started = false;
  var KEY = 'mebrek-ai-v2';
  try { hist = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { hist = []; }
  var QS = ['لماذا صوتي أمانة؟', 'كيف أختار الأكفأ؟', 'من هو الدكتور الهاشمي مبرك؟', 'أنا شاب، لماذا أشارك؟', 'متى وأين أنتخب؟'];

  function add(role, text, cls) {
    var d = document.createElement('div'); d.className = 'm ' + (cls || (role === 'user' ? 'u' : 'b')); d.textContent = text;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-12))); } catch (e) {} }
  function showSugg(show) {
    sugg.innerHTML = '';
    if (!show) return;
    QS.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = function () { ask(q); }; sugg.appendChild(b); });
  }
  function start() {
    if (started) return; started = true;
    add('assistant', 'مرحباً بك 🇩🇿 أنا مساعد حملة الدكتور الهاشمي مبرك (القائمة 04). صوتك أمانة الشهداء، والكفاءات موجودة في المسيلة. أساعدك على معرفة المترشح ومساره، وعلى معايير اختيار الأكفأ لخدمة الولاية وشبابها. بم نبدأ؟');
    hist.forEach(function (m) { add(m.role, m.content); });
    showSugg(hist.length === 0);
  }
  function open(q) { box.hidden = false; $('ai-open').hidden = true; start(); if (typeof q === 'string' && q) ask(q); else setTimeout(function () { inp.focus(); }, 50); }
  function close() { box.hidden = true; $('ai-open').hidden = false; }
  window.openAI = open;
  $('ai-open').addEventListener('click', function () { open(); });
  $('ai-close').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-chat-open]'); if (b) { e.preventDefault(); open(b.getAttribute('data-q') || ''); } });

  function ask(q) {
    q = (q || '').trim(); if (!q || busy) return;
    showSugg(false); add('user', q); hist.push({ role: 'user', content: q }); save();
    busy = true; send.disabled = true; inp.value = '';
    var t = add('assistant', 'يكتب…', 't');
    fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist.slice(-8) }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        t.remove();
        var a = x.j && x.j.reply;
        if (!x.ok || !a) { add('assistant', (x.j && x.j.error) || 'تعذّر الرد الآن، حاول بعد قليل.'); hist.pop(); save(); return; }
        add('assistant', a); hist.push({ role: 'assistant', content: a }); save();
      })
      .catch(function () { t.remove(); hist.pop(); save(); add('assistant', 'تحقّق من اتصالك بالإنترنت ثم أعد المحاولة.'); })
      .finally(function () { busy = false; send.disabled = false; inp.focus(); });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(inp.value); });
})();

/* تأثيرات النور والتوهج */
(function () {
  try {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/fx.css'; document.head.appendChild(l);
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hv = document.querySelector('.h-visual');
    if (hv) {
      var rays = document.createElement('div'); rays.className = 'rays'; rays.setAttribute('aria-hidden', 'true');
      var glow = document.createElement('div'); glow.className = 'glow'; glow.setAttribute('aria-hidden', 'true');
      hv.insertBefore(glow, hv.firstChild); hv.insertBefore(rays, hv.firstChild);
      if (!reduce) {
        var sp = document.createElement('div'); sp.className = 'fx-sparks'; sp.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < 16; i++) { var d = document.createElement('i'); d.style.left = (8 + Math.random() * 84) + '%'; d.style.animationDelay = (Math.random() * 7).toFixed(2) + 's'; d.style.animationDuration = (5 + Math.random() * 4).toFixed(2) + 's'; var z = (3 + Math.random() * 5).toFixed(1) + 'px'; d.style.width = d.style.height = z; sp.appendChild(d); }
        hv.appendChild(sp);
      }
    }
    var am = document.querySelector('.amana');
    if (am && !reduce) {
      var st = document.createElement('div'); st.className = 'fx-stars'; st.setAttribute('aria-hidden', 'true');
      for (var j = 0; j < 40; j++) { var s = document.createElement('i'); s.style.left = (Math.random() * 100) + '%'; s.style.top = (Math.random() * 100) + '%'; s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's'; st.appendChild(s); }
      am.appendChild(st);
    }
  } catch (e) {}
})();
