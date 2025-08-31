const CACHE_NAME = 'truetag-cache-v1';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/scan.html',
  '/dashboard.html',
  '/js/api.js',
  '/js/auth.js',
  '/js/utils.js',
  '/js/scan.js',
  '/js/dashboard.js',
  '/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // network first for API calls, cache first for others
  if (request.url.includes('/dashboard') || request.url.includes('/tags/')) {
    event.respondWith(
      fetch(request).catch(() => caches.match(request))
    );
  } else {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request))
    );
  }
});
