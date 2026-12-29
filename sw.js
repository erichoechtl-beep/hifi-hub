/* Haelt die App-Huelle offline bereit. Netz zuerst, damit Updates sofort ankommen.
   Spotify-Anfragen (andere Domain) werden nicht angefasst. */
const CACHE = 'hifi-hub-v1';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        // Adressen mit Parametern (z. B. Login-Code) nie speichern
        if (res.ok && !url.search) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
