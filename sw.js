// Keeps a copy of the app on the phone, so it still opens with no signal.
// With a signal it gets the newest files and saves them. Without one, or if the signal is slow, it uses the saved copy.
const SAVED = 'shop-toolbox';
const FILES = ['./', 'index.html', 'trig.js', 'drills.js', 'threads.js', 'forming.js', 'metric.js', 'outside.js', 'tapcharts.js', 'fixes.js', 'calc.js', 'inserts.js', 'holders.js', 'symbols.js', 'charts.js', 'sampling.js', 'feeds.js', 'macro.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-round.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(SAVED).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const box = await caches.open(SAVED), old = await box.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(box.put(e.request, r.clone())); return r; });
    if (!old) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    const slow = new Promise(go => setTimeout(() => go(old), 3000));
    return Promise.race([fresh.then(r => r.ok ? r : old, () => old), slow]);
  })());
});
