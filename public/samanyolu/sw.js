const key = 'samanyolu-standalone-v1';
const files = ['index.html', 'styles.css', 'content.js', 'app.js', 'samanyolu.webp'];
const paths = new Set(files.map((file) => new URL(file, self.registration.scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(key).then((cache) => cache.addAll([...paths])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys
    .filter((name) => name.startsWith('samanyolu-standalone-') && name !== key)
    .map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !paths.has(request.url)) return;

  // Keep the last usable copy of each local resource for offline reopening.
  event.respondWith(caches.open(key).then(async (cache) => {
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch {
      return (await cache.match(request)) ?? Response.error();
    }
  }));
});
