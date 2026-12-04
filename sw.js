// Service worker: web push for the driver page. No caching on purpose.
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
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
