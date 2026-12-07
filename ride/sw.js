// Service worker للمشاوير: تحديث آمن + شغل أوفلاين بسيط من غير ما يغطي على النسخة الجديدة
const VER = 'ride-sw-2026-12-07-3';
const META = 'ride-meta';
const SHELL = 'ride-shell';

self.addEventListener('install', e => { self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    let isUpdate = false;
    try {
      const m = await caches.open(META);
      const prev = await m.match('/__ver');
      const prevVer = prev ? await prev.text() : null;
      isUpdate = !!prevVer && prevVer !== VER;
      await m.put('/__ver', new Response(VER));
    } catch (x) {}
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k !== META && k !== SHELL).map(k => caches.delete(k)));
    } catch (x) {}
    try { await self.clients.claim(); } catch (x) {}
    if (isUpdate) {
      try {
        const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const c of cs) {
          try { if (/\/ride\/(index|driver)\.html/.test(c.url)) c.navigate(c.url); } catch (x) {}
        }
      } catch (x) {}
    }
  })());
});

// الشبكة الأول دايماً، والكاش بس لما النت يقطع
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (x) { return; }
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const r = req.mode === 'navigate' ? await fetch(req, {cache:'no-store'}) : await fetch(req);
      if (r && r.ok && req.mode === 'navigate') {
        try { const c = await caches.open(SHELL); c.put(req, r.clone()); } catch (x) {}
      }
      return r;
    } catch (x) {
      try {
        const c = await caches.open(SHELL);
        const hit = (await c.match(req)) || (await c.match('./index.html'));
        if (hit) return hit;
      } catch (y) {}
      throw x;
    }
  })());
});

// ---- إشعارات طلبات المشاوير للسواق ----
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json() } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || 'طلب مشوار جديد 🛺', {
    body: d.body || '', icon: 'icon.svg', badge: 'icon.svg',
    tag: 'ride-' + ((d.ride_id) || ''), renotify: true, requireInteraction: true,
    vibrate: [600,200,600,200,600,200,600], silent: false, dir: 'rtl', lang: 'ar',
    data: { url: d.url || 'driver.html' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const u = (e.notification.data && e.notification.data.url) || 'driver.html';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.indexOf('driver.html') > 0) { c.focus(); return } }
    return clients.openWindow(u);
  }));
});
