// Keeps the booking app and the pages working with no signal. Pages, styles and scripts: fresh copy first, saved copy if offline. Photos and fonts: saved copy first.
const V = 'km-v1';
const CORE = ['book.html', 'index.html', 'site.css', 'site.js', 'manifest.webmanifest', 'fonts/CabinetGrotesk-Variable.woff2', 'fonts/Switzer-Variable.woff2',
  'assets/logo.webp', 'assets/icon-192.png', 'assets/hero3.jpg', 'assets/car.jpg', 'assets/truck.jpg', 'assets/rv.jpg', 'assets/loader.jpg', 'assets/trailer.jpg', 'assets/roof-half.jpg', 'assets/walk-line.jpg'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.mp4$/.test(u.pathname)) return;
  const save = res => { if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); } return res; };
  const fresh = r.mode === 'navigate' || /\.(html|css|js|webmanifest)$/.test(u.pathname);
  e.respondWith(fresh
    ? fetch(r).then(save).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('book.html')))
    : caches.match(r).then(m => m || fetch(r).then(save)));
});
