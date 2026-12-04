self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){}
 e.waitUntil(self.registration.showNotification(d.title||'طلب مشوار جديد 🛺',{body:d.body||'',icon:'icon.svg',badge:'icon.svg',tag:'ride-'+((d.ride_id)||''),renotify:true,requireInteraction:true,vibrate:[600,200,600,200,600,200,600],silent:false,dir:'rtl',lang:'ar',data:{url:d.url||'driver.html'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'driver.html';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.indexOf('driver.html')>0){c.focus();return}}return clients.openWindow(u)}))});
