// Service worker: web push for the driver page + safe version updates.
// No fetch caching on purpose: the network always wins, so a new deploy is never shadowed by a stale copy.
const VER = 'mataam-sw-2026-12-07-5';
const META = 'mataam-meta';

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
      await Promise.all(keys.filter(k => k !== META).map(k => caches.delete(k)));
    } catch (x) {}
    try { await self.clients.claim(); } catch (x) {}
    if (isUpdate) {
      try {
        const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const c of cs) {
          try {
            if (/mataam-mantiqti/.test(c.url) && /\/(index|restaurant|driver|admin)\.html/.test(c.url)) c.navigate(c.url);
          } catch (x) {}
        }
      } catch (x) {}
    }
  })());
});

self.addEventListener('fetch', () => {});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { try { d = { body: e.data && e.data.text() }; } catch (y) { d = {}; } }
  const title = d.title || '🛵 أوردر جديد';
  const url = d.url || './driver.html';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: 'icon.svg',
    badge: 'icon.svg',
    tag: d.tag || 'order',
    renotify: true,
    requireInteraction: true,
    vibrate: [700, 250, 700, 250, 700, 250, 700],
    silent: false,
    data: { url }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './driver.html';
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      try {
        if (c.url.indexOf('driver.html') > -1) {
          await c.focus();
          c.postMessage({ type: 'push-open', url });
          return;
        }
      } catch (x) {}
    }
    await self.clients.openWindow(url);
  })());
});
