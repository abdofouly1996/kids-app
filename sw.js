const CACHE = 'yalla-v27';
const FILES = ['./', './index.html', './app.js', './app.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg','./paint/cat.png', './paint/elephant.png', './paint/fish.png', './paint/duck.png', './paint/house.png', './paint/car.png', './game2.js'];
// Story pages and their narration never change under one name: cache first, like the voice clips.
const MEDIA = (p) => p.indexOf('/voice/') !== -1 || p.indexOf('/stories/') !== -1 || p.indexOf('/animals/') !== -1 || p.indexOf('/paint/') !== -1 || p.endsWith('/music.mp3');
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Voice clips and the music track never change under the same name: serve them from the
// cache first, so a returning visit and offline play do not re-download them.
// Warm the coloring pages into the cache a few at a time. The page sends the full list on
// every visit; whatever is already cached is skipped, so an interrupted run just resumes.
// Time-boxed so the message event always finishes cleanly.
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type !== 'warm' || !Array.isArray(d.list)) return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const start = Date.now();
    for (const id of d.list) {
      if (Date.now() - start > 45000) break;
      const url = './paint/' + id + '.png';
      try {
        if (await c.match(url)) continue;
        const res = await fetch(url, { cache: 'reload' });
        if (res && res.ok) await c.put(url, res);
      } catch (_) {}
    }
  })());
});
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
