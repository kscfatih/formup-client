// Custom service worker code - next-pwa tarafından ana sw'ye enjekte edilir.
// PWA push bildirimleri: push event ve notificationclick.

self.addEventListener('push', (event) => {
  let data = { title: 'FormUp', body: '', url: '/' };
  try {
    if (event.data) {
      const parsed = JSON.parse(event.data.text());
      data = { ...data, ...parsed };
    }
  } catch (_) {}
  event.waitUntil(
    self.registration.showNotification(data.title || 'FormUp', {
      body: data.body || '',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      tag: data.url || 'formup',
      data: { url: data.url || '/' },
      requireInteraction: false,
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const path = event.notification.data?.url || '/';
  const fullUrl = new URL(path, self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          client.navigate(path);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(fullUrl);
      }
    })
  );
});
