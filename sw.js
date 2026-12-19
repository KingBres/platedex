/* Platedex service worker: lets the app open with no signal (back roads!). */
const VERSION = 'platedex-v85'; // Bump this AND the ?v= numbers in index.html together.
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
  'crew.js',
  'trip.js',
  'fun.js',
  'badges.js',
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
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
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

  // Our own files: always try the network first (skipping the browser's 10-minute cache),
  // so new plates and new drawings arrive together. Fall back to the saved copy with no signal.
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(new Request(req, { cache: 'no-cache' }))
        .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
    );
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
