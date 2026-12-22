// Two caches on purpose:
//  - SHELL is versioned: a new build replaces it, so no stale code is ever served.
//  - PAINT holds the coloring pages. Those never change under the same name, so they
//    survive version bumps: an update does not throw away a phone's downloaded pages.
const SHELL = 'yalla-v28';
const PAINT = 'yalla-paint-1';
const FILES = ['./', './index.html', './app.js', './app.css', './game2.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg'];
const isPaint = (p) => p.indexOf('/paint/') !== -1;
// Story pages and their narration never change under one name: cache first, like the voice clips.
const MEDIA = (p) => p.indexOf('/voice/') !== -1 || p.indexOf('/stories/') !== -1 || p.indexOf('/animals/') !== -1 || isPaint(p) || p.endsWith('/music.mp3');
const put = (name, req, res) => { if (res && res.ok) { const copy = res.clone(); caches.open(name).then((c) => c.put(req, copy)); } return res; };
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => Promise.all(FILES.map((f) => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
// Carry already-downloaded coloring pages from the previous build's cache into PAINT before
// dropping that cache, so an update does not make a phone re-download them.
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const p = await caches.open(PAINT);
    const ks = await caches.keys();
    const old = ks.filter((k) => k !== SHELL && k !== PAINT);
    for (const k of old) {
      const c = await caches.open(k);
      for (const req of await c.keys()) {
        if (!isPaint(new URL(req.url).pathname)) continue;
        if (await p.match(req, { ignoreSearch: true })) continue;
        const res = await c.match(req);
        if (res) await p.put(req, res);
      }
    }
    await Promise.all(old.map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
// Warm the coloring pages into the cache a few at a time. The page sends the full list on
// every visit; whatever is already cached is skipped, so an interrupted run just resumes.
// Time-boxed so the message event always finishes cleanly.
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type !== 'warm' || !Array.isArray(d.list)) return;
  e.waitUntil((async () => {
    const c = await caches.open(PAINT);
    const start = Date.now();
    const queue = d.list.slice();
    const worker = async () => {
      while (queue.length) {
        if (Date.now() - start > 50000) return;
        const id = queue.shift();
        const url = './paint/' + id + '.png';
        try {
          if (await c.match(url)) continue;
          const res = await fetch(url, { cache: 'reload' });
          if (res && res.ok) await c.put(url, res);
        } catch (_) {}
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  })());
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (MEDIA(url.pathname)) {
    const name = isPaint(url.pathname) ? PAINT : SHELL;
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => put(name, e.request, res)))
    );
    return;
  }
  e.respondWith(
    fetch(e.request).then((res) => put(SHELL, e.request, res)).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
