/* Platedex service worker: lets the app open with no signal (back roads!). */
const VERSION = 'platedex-v100.7'; // Bump this AND the ?v= numbers in index.html together.
const V = VERSION.replace('platedex-v', ''); // can be a point release like 99.1
// Files index.html loads with ?v=: save them under those exact names so the first open is instant too.
const VERSIONED = ['styles.css', 'config.js', 'motifs.js', 'avatar.js', 'race.js', 'case.js', 'crew.js', 'trip.js', 'fun.js', 'badges.js', 'newyear.js', 'season.js', 'passport.js', 'news.js', 'install.js', 'app.js'];
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'motifs.js',
  'config.js',
  'vendor/supabase-2.120.0.js',
  'vendor/qrcode-generator-1.4.4.js',
  'avatar.js',
  'race.js',
  'case.js',
  'crew.js',
  'trip.js',
  'fun.js',
  'badges.js',
  'newyear.js',
  'season.js',
  'passport.js',
  'news.js',
  'install.js',
  'states-geo.json',
  'app.js',
  'plates.json',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll([...SHELL, ...VERSIONED.map((f) => `${f}?v=${V}`)].map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Our own files: open straight from the saved copies, so Platedex starts instantly even with
  // one bar of signal. Every update gets a new VERSION, and installing it saves fresh copies of
  // every file at once (a matching set). The phone checks for a new version each time the app opens
  // and swaps it in by itself a few seconds later (see the update code at the end of app.js).
  if (url.origin === location.origin) {
    const fresh = () => fetch(new Request(req, { cache: 'no-cache' }))
      .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; });
    // Pages match without their ?add= / ?club= part. Files must match exactly (the ?v= number
    // must agree), so a page from a newer update never runs old code.
    const nav = req.mode === 'navigate';
    const saved = nav
      ? caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))
      : caches.match(req);
    e.respondWith(saved.then((r) => r || fresh().catch(() => caches.match(req, { ignoreSearch: true }))));
    return;
  }

  // Fonts: cached copy right away, refresh in the background.
  if (!(url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com'))) return;
  e.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req)
        .then((res) => {
          if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => cached);
      return cached || net;
    })
  );
});
