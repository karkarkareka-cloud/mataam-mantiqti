// Service worker للمشاوير: فتح تاني فوري + تحديث آمن + أوفلاين
const VER = 'ride-sw-2026-12-07-19';
const META = 'ride-meta', SHELL = 'ride-shell', STATIC = 'ride-static';
const CORE = ['./','./index.html','./style.css?v=24','./ride.js?v=36','./mapgl.js?v=5','./ads.js?v=3','./install.js?v=5','./config.js','./manifest.json','./icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    try {
      const c = await caches.open(STATIC);
      for (const u of CORE) { try { await c.add(new Request(u, { cache: 'reload' })); } catch (x) {} }
    } catch (x) {}
    self.skipWaiting();
  })());
});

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
      await Promise.all(keys.filter(k => k !== META && k !== SHELL && k !== STATIC).map(k => caches.delete(k)));
    } catch (x) {}
    try { await self.clients.claim(); } catch (x) {}
    if (isUpdate) {
      try {
        const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const c of cs) { try { if (/\/ride\/(index|driver)\.html/.test(c.url)) c.navigate(c.url); } catch (x) {} }
      } catch (x) {}
    }
  })());
});

const isStatic = u => /\.(js|css|svg|json|png|jpg|woff2?)$/.test(u.pathname);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (x) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const net = fetch(req, { cache: 'no-store' }).then(r => {
        if (r && r.ok) { caches.open(SHELL).then(c => c.put(req, r.clone())).catch(() => {}); }
        return r;
      });
      try {
        return await Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 2500))]);
      } catch (x) {
        try {
          const c = await caches.open(SHELL);
          const hit = (await c.match(req)) || (await c.match('./index.html')) || (await caches.match('./index.html'));
          if (hit) return hit;
        } catch (y) {}
        return await net;
      }
    })());
    return;
  }

  if (isStatic(url)) {
    e.respondWith((async () => {
      const c = await caches.open(STATIC);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r && r.ok) { try { c.put(req, r.clone()); } catch (x) {} }
        return r;
      } catch (x) {
        const any = await c.match(req, { ignoreSearch: true });
        if (any) return any;
        throw x;
      }
    })());
  }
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
