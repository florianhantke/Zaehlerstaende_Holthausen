// Zählerstände Holthausen – Hintergrunddatei (Service Worker)
// Lädt die App immer frisch aus dem Netz (Updates kommen sofort an).
// Nur wenn kein Netz da ist, wird die zuletzt geladene Fassung gezeigt.
// Daten aus Supabase werden nie zwischengespeichert.
const CACHE = 'zaehler-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // Supabase & CDN: nicht anfassen
  e.respondWith(
    fetch(req, { cache: 'no-cache' })   // immer beim Server nachfragen, nie alte Fassung aus dem Browser-Speicher
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});
