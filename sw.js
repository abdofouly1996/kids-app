const CACHE = 'yalla-v25';
const FILES = ['./', './index.html', './app.js', './app.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg','./paint/cat.png', './paint/elephant.png', './paint/fish.png', './paint/duck.png', './paint/house.png', './paint/car.png', './game2.js'];
// Story pages and their narration never change under one name: cache first, like the voice clips.
const MEDIA = (p) => p.indexOf('/voice/') !== -1 || p.indexOf('/stories/') !== -1 || p.indexOf('/animals/') !== -1 || p.indexOf('/paint/') !== -1 || p.endsWith('/music.mp3');
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Voice clips and the music track never change under the same name: serve them from the
// cache first, so a returning visit and offline play do not re-download them.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (MEDIA(url.pathname)) {
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      }))
    );
    return;
  }
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
