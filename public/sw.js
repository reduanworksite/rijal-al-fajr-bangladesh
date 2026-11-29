/**
 * Rijal Al Fajr BD — service worker.
 *
 * Caches ONLY public, non-sensitive assets:
 * - App shell (HTML/CSS/JS), logo/cover images, Google Fonts.
 * - Public prayer schedules from the Aladhan API (timingsByCity responses).
 *
 * It NEVER caches:
 * - Participant names, prayer records, points, guardian/admin data, or any
 *   localStorage content. Those stay in the browser only and are never
 *   written to the Cache API.
 *
 * Offline submissions are NOT claimed as saved: the demo dashboard stores
 * records only in localStorage and labels them as demo-only. A real offline
 * queue with backend confirmation belongs to the future backend phase.
 */
const CACHE_NAME = 'rafbd-public-v1';
const APP_SHELL = ['/rijal-al-fajr-bangladesh/', '/rijal-al-fajr-bangladesh/index.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const isAladhan = url.hostname === 'api.aladhan.com';
  const isSameOrigin = url.origin === self.location.origin;
  if (event.request.method !== 'GET') return;
  if (!isAladhan && !isSameOrigin) return; // never cache third-party data
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      fetch(event.request)
        .then((response) => {
          if (response.ok) cache.put(event.request, response.clone()).catch(() => undefined);
          return response;
        })
        .catch(() => cache.match(event.request)),
    ),
  );
});
