/* Keeps the app's own files on the device so it opens fast and works offline. Photos are never stored. */
const CACHE = 'clearpass-__VERSION__';
const SHELL = __SHELL__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('clearpass-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const store = (res) => {
    if (res.ok) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
    }
    return res;
  };
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(store).catch(async () => (await saved()) ?? Response.error()));
  } else if (/\/(assets|models|wasm|icons)\//.test(url.pathname)) {
    e.respondWith(saved().then((hit) => hit ?? fetch(e.request).then(store)));
  } else {
    e.respondWith(fetch(e.request).then(store).catch(async () => (await saved()) ?? Response.error()));
  }
});
