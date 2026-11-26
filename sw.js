/* Service worker: يعمل الموقع كتطبيق وحتى بدون إنترنت (آخر نسخة محفوظة) */
var V = 'mebrek-v2';
var CORE = ['/', '/content.js', '/app.js', '/manifest.webmanifest', '/img/cutout.webp', '/img/party-logo.webp', '/img/icon-192.webp', '/img/donia-labs-logo.webp'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== location.origin) { if (/fonts\.(googleapis|gstatic)\.com/.test(u.host)) e.respondWith(caches.open(V).then(function (c) { return c.match(r).then(function (h) { return h || fetch(r).then(function (res) { c.put(r, res.clone()); return res; }); }); })); return; }
  if (u.pathname.indexOf('/editor') === 0) return;
  /* الشبكة أولاً لضمان ظهور أحدث المحتوى، ثم النسخة المحفوظة عند انقطاع الإنترنت */
  e.respondWith(fetch(r).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); } return res; }).catch(function () { return caches.match(r).then(function (h) { return h || (r.mode === 'navigate' ? caches.match('/') : undefined); }); }));
});

/* إشعارات الحملة (بموافقة الزائر) */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'الدكتور الهاشمي مبرك – القائمة 04', {
    body: d.body || '', icon: '/img/icon-192.webp', dir: 'rtl', lang: 'ar',
    tag: d.tag || 'mebrek', renotify: true, data: { url: d.url || '/' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if (cs[i].url.indexOf(self.location.origin) === 0 && 'focus' in cs[i]) { cs[i].navigate(url); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
self.addEventListener('pushsubscriptionchange', function (e) {
  var opts = e.oldSubscription && e.oldSubscription.options;
  if (!opts) return;
  e.waitUntil(self.registration.pushManager.subscribe(opts).then(function (s) {
    return fetch('/api/push?a=sub', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sub: s.toJSON() }) });
  }));
});
