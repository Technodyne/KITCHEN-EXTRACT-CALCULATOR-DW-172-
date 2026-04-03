const CACHE_NAME = 'dw172-calc-v2';

// We explicitly list EVERY file the app needs to survive completely offline
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'
];

// Install Event: Downloads all files to the phone's deep cache
self.addEventListener('install', event => {
  self.skipWaiting(); // Forces the new service worker to activate immediately
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      // Using Promise.all with catch ensures that if one icon is missing, 
      // it doesn't crash the entire offline caching process
      return Promise.all(
        ASSETS_TO_CACHE.map(url => {
          return cache.add(url).catch(err => console.log('Cache failed for:', url, err));
        })
      );
    })
  );
});

// Fetch Event: Intercepts network requests and serves from the cache if offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      // Return the cached file if we have it, otherwise try the network
      return cachedResponse || fetch(event.request);
    }).catch(() => {
      // Ultimate fallback: If offline and the user refreshes, force-load index.html
      if (event.request.mode === 'navigate') {
        return caches.match('/index.html');
      }
    })
  );
});

// Activate Event: Cleans up any old versions of the cache
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.filter(name => name !== CACHE_NAME).map(name => caches.delete(name))
      );
    })
  );
});
