/* من الميدان: صور أعمال الدكتور الهاشمي مبرك + إخفاء الأقسام الفارغة */
(function () {
  /* تحميل ميزة التذكير */
  var rl = document.createElement('link'); rl.rel = 'stylesheet'; rl.href = '/remind.css'; document.head.appendChild(rl);
  var rs = document.createElement('script'); rs.src = '/remind.js'; document.body.appendChild(rs);

  var BASES = [
    'https://raw.githubusercontent.com/Donia-Labstech/dr-mebrek-assets/main/photos/',
    'https://cdn.jsdelivr.net/gh/Donia-Labstech/dr-mebrek-assets@main/photos/'
  ];
  var CATS = {
    school: 'الصحة المدرسية',
    vacc: 'التلقيح والوقاية',
    hajj: 'في خدمة ضيوف الرحمن',
    people: 'قريب من الناس'
  };
  var PHOTOS = [
    { f: 'school-2', c: 'school', t: 'درس توعية صحية داخل القسم' },
    { f: 'vacc-1', c: 'vacc', t: 'حملة تلقيح لحماية أطفالنا' },
    { f: 'hajj-1', c: 'hajj', t: 'على صعيد عرفات الطاهر' },
    { f: 'school-3', c: 'school', t: 'مع التلاميذ في الوسط المدرسي' },
    { f: 'vacc-2', c: 'vacc', t: 'التلقيح الفموي للأطفال' },
    { f: 'madina', c: 'hajj', t: 'في رحاب المسجد النبوي الشريف' },
    { f: 'school-1', c: 'school', t: 'زيارة ميدانية للأقسام رفقة الأسرة التربوية' },
    { f: 'mosque', c: 'people', t: 'بين أهله وإخوانه في بيت من بيوت الله' },
    { f: 'hajj-2', c: 'hajj', t: 'يوم عرفة… مسؤولية وأمانة' },
    { f: 'school-4', c: 'school', t: 'صحة أبنائنا أولوية' },
    { f: 'hajj-3', c: 'hajj', t: 'مع ضيوف الرحمن' }
  ];
  var WHY = ['vacc-1', 'school-2', 'hajj-1'];

  function $(id) { return document.getElementById(id); }
  function img(name, alt, onok) {
    var i = new Image(), k = 0;
    i.alt = alt; i.decoding = 'async'; i.setAttribute('fetchpriority', 'low');
    i.onerror = function () { k++; if (k < BASES.length) i.src = BASES[k] + name + '.jpg'; else { i.onerror = null; i.dataset.bad = 1; if (i._fail) i._fail(); } };
    i.onload = function () { if (onok) onok(i); };
    i.src = BASES[0] + name + '.jpg';
    return i;
  }

  /* ---------- إخفاء أقسام البرنامج والحملة ما دامت فارغة ---------- */
  var S = window.SITE || {};
  function has(list, key) { return (list || []).some(function (x) { return x && x[key]; }); }
  function hideSec(id) {
    var s = $(id); if (!s) return;
    s.hidden = true;
    document.querySelectorAll('nav a[href="#' + id + '"], .drawer a[href="#' + id + '"], #drawer a[href="#' + id + '"]').forEach(function (a) { a.hidden = true; a.style.display = 'none'; });
    return true;
  }
  var noProgram = !has(S.program, 'title') && hideSec('program');
  var noEvents = !has(S.events, 'title') && hideSec('campaign');

  /* ---------- القسم ---------- */
  var sec = $('field');
  if (!sec) return;
  var shown = false;
  function reveal() {
    if (shown) return; shown = true;
    sec.hidden = false;
    document.querySelectorAll('[data-field-link]').forEach(function (a) { a.hidden = false; a.style.display = ''; });
    if (noProgram) {
      document.querySelectorAll('a[href="#program"]').forEach(function (a) {
        if (a.closest('nav') || a.closest('#drawer')) return;
        a.setAttribute('href', '#field'); a.textContent = 'شاهد عمله في الميدان';
      });
    }
  }

  var list = [];
  var grid = $('fgrid'), track = $('ftrack'), tabs = $('ftabs');

  PHOTOS.forEach(function (p, idx) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'fcard'; b.hidden = true; b.dataset.c = p.c;
    b.style.animationDelay = (idx % 6) * 60 + 'ms';
    b.setAttribute('aria-label', p.t);
    var fig = document.createElement('figure'); fig.style.margin = 0; fig.style.height = '100%';
    var i = img(p.f, p.t, function () { b.hidden = false; b.dataset.ok = 1; reveal(); counts(); filter(cur); addRibbon(p, i.src); });
    var cap = document.createElement('figcaption');
    cap.innerHTML = '<small></small>'; cap.firstChild.textContent = CATS[p.c]; cap.appendChild(document.createTextNode(p.t));
    fig.appendChild(i); fig.appendChild(cap); b.appendChild(fig);
    b.addEventListener('click', function () { openLB(p.f); });
    grid.appendChild(b);
    list.push({ p: p, b: b, i: i });
  });

  /* شريط متحرك (نسختان للتمرير اللانهائي) */
  var rib = [];
  function addRibbon(p, src) {
    rib.push({ p: p, src: src });
    track.innerHTML = '';
    var order = PHOTOS.filter(function (q) { return rib.some(function (r) { return r.p === q; }); });
    [0, 1].forEach(function (copy) {
      order.forEach(function (q) {
        var r = rib.filter(function (x) { return x.p === q; })[0];
        var bt = document.createElement('button'); bt.type = 'button';
        if (copy) { bt.tabIndex = -1; bt.setAttribute('aria-hidden', 'true'); } else bt.setAttribute('aria-label', q.t);
        var im = new Image(); im.src = r.src; im.alt = '';
        bt.appendChild(im); bt.addEventListener('click', function () { openLB(q.f); });
        track.appendChild(bt);
      });
    });
    track.style.animationDuration = Math.max(30, order.length * 6) + 's';
  }

  /* تبويبات */
  var cur = 'all';
  function counts() {
    tabs.querySelectorAll('button').forEach(function (t) {
      var c = t.dataset.c, n = list.filter(function (x) { return x.b.dataset.ok && (c === 'all' || x.p.c === c); }).length;
      t.querySelector('b').textContent = n; t.hidden = !n;
    });
  }
  function filter(c) {
    cur = c;
    tabs.querySelectorAll('button').forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.c === c ? 'true' : 'false'); });
    list.forEach(function (x) { x.b.hidden = !x.b.dataset.ok || !(c === 'all' || x.p.c === c); });
  }
  [['all', 'الكل']].concat(Object.keys(CATS).map(function (k) { return [k, CATS[k]]; })).forEach(function (a) {
    var t = document.createElement('button'); t.type = 'button'; t.dataset.c = a[0]; t.hidden = true;
    t.textContent = a[1]; t.appendChild(document.createElement('b'));
    t.addEventListener('click', function () { filter(a[0]); });
    tabs.appendChild(t);
  });
  filter('all');

  /* صور بطاقات «لماذا هو؟» */
  document.querySelectorAll('#why article.w').forEach(function (art, n) {
    var name = WHY[n]; if (!name) return;
    var p = PHOTOS.filter(function (q) { return q.f === name; })[0];
    var i = img(name, p.t, function () { art.classList.add('has-ph'); art.insertBefore(i, art.firstChild); });
    i.className = 'w-ph';
    i.addEventListener('click', function () { openLB(name); });
  });

  /* نافذة التكبير */
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<img alt=""><div class="cap"><small></small><span></span></div>' +
    '<button class="x" aria-label="إغلاق">×</button><button class="pv" aria-label="السابقة">›</button><button class="nx" aria-label="التالية">‹</button>';
  document.body.appendChild(lb);
  var lbImg = lb.querySelector('img'), at = 0, last = null;
  function vis() { return list.filter(function (x) { return x.b.dataset.ok; }); }
  function show(k) {
    var v = vis(); if (!v.length) return;
    at = (k + v.length) % v.length;
    var x = v[at];
    lbImg.src = x.i.src; lbImg.alt = x.p.t;
    lb.querySelector('.cap small').textContent = CATS[x.p.c];
    lb.querySelector('.cap span').textContent = x.p.t;
  }
  function openLB(name) {
    var v = vis(), k = 0;
    v.forEach(function (x, j) { if (x.p.f === name) k = j; });
    last = document.activeElement;
    show(k); lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('.x').focus();
  }
  function closeLB() { lb.hidden = true; document.body.style.overflow = ''; if (last && last.focus) last.focus(); }
  lb.querySelector('.x').onclick = closeLB;
  lb.querySelector('.nx').onclick = function () { show(at + 1); };
  lb.querySelector('.pv').onclick = function () { show(at - 1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLB(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLB();
    else if (e.key === 'ArrowLeft') show(at + 1);
    else if (e.key === 'ArrowRight') show(at - 1);
  });
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(at + (dx > 0 ? 1 : -1));
  });
})();
