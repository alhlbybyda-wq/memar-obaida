const CACHE = 'memar-1.5.7-receive-fix-v1';
const SHARED_CACHE = 'memar-shared-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key !== SHARED_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});


async function handleShareTarget(request) {
  const scope = self.registration.scope;
  try {
    const form = await request.formData();
    const sharedFiles = form.getAll('files').filter(
      (f) => f && typeof f === 'object' && 'arrayBuffer' in f
    );
    const cache = await caches.open(SHARED_CACHE);
    const oldKeys = await cache.keys();
    await Promise.all(oldKeys.map((key) => cache.delete(key)));
    const items = [];
    for (let i = 0; i < sharedFiles.length; i++) {
      const file = sharedFiles[i];
      const key = new URL('shared-file-' + i, scope).href;
      await cache.put(key, new Response(file, {
        headers: { 'Content-Type': file.type || 'application/octet-stream' }
      }));
      items.push({
        key: key,
        name: file.name || ('shared-file-' + (i + 1)),
        type: file.type || '',
        size: file.size,
        lastModified: file.lastModified || Date.now()
      });
    }
    const meta = {
      files: items,
      title: String(form.get('title') || ''),
      text: String(form.get('text') || '')
    };
    await cache.put(
      new URL('shared-manifest.json', scope).href,
      new Response(JSON.stringify(meta), { headers: { 'Content-Type': 'application/json' } })
    );
  } catch (e) {
    // Still redirect; the app shows a clear message if nothing arrived.
  }
  return Response.redirect(new URL('./index.html?shared=1', scope).href, 303);
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.method === 'POST' && url.pathname.endsWith('/share-target')) {
    event.respondWith(handleShareTarget(request));
    return;
  }
  if (request.method !== 'GET') return;
  if (request.headers.has('range')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
