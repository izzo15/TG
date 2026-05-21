const CACHE_NAME = 'taqueria-gdl-v3.0';
const ASSETS_URL = '/';

const urlsToCache = [
  ASSETS_URL,
  ASSETS_URL + 'index.html',
  ASSETS_URL + 'menu.html',
  ASSETS_URL + 'manifest.json',
  ASSETS_URL + 'assets/styles.css',
  ASSETS_URL + 'assets/script.js',
  ASSETS_URL + 'assets/bg.jpg',
  ASSETS_URL + 'assets/favicon.svg',
  ASSETS_URL + 'assets/images/og-image.jpg',
  ASSETS_URL + 'assets/images/menu-og-image.jpg',
  ASSETS_URL + 'assets/images/xiqlsuk15yx0btxbzpm3.webp',
  ASSETS_URL + 'assets/images/new.jpg',
  ASSETS_URL + 'assets/images/Taqueria-Guadalajara_fbeb6a65f3f763ab2ad7ef844410bf86.jpg',
  ASSETS_URL + 'assets/images/468409149_1002358478351782_62584771981108421_n.jpg',
  ASSETS_URL + 'assets/images/474137334_623721733497412_1937471710652188961_n.jpg',
  ASSETS_URL + 'assets/images/476245961_635801942289391_2212516152586892524_n.jpg',
  ASSETS_URL + 'assets/images/478253613_641721411697444_8741932374930340007_n.jpg',
  ASSETS_URL + 'assets/images/bsuld0eavveommtvipna.webp',
  ASSETS_URL + 'assets/images/unnamed.jpg',
  ASSETS_URL + 'js/google-reviews-widget.js',
  ASSETS_URL + 'js/facebook-feed-widget.js',
  'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=Source+Sans+Pro:ital,wght@0,300;0,400;0,600;0,700;1,400&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
];

// Install: Pre-cache all essential assets
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(urlsToCache).catch(function (error) {
          console.warn('[SW] Cache addAll failed (non-fatal):', error);
        });
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

// Activate: Clean up old caches
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (cacheNames) {
      return Promise.all(
        cacheNames.map(function (cacheName) {
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// Fetch: Network-first for HTML, cache-first for static assets
self.addEventListener('fetch', function (event) {
  const request = event.request;
  const requestUrl = new URL(request.url);

  // Only handle same-origin requests or cached external resources
  if (requestUrl.origin !== location.origin &&
      !urlsToCache.includes(requestUrl.href)) {
    return;
  }

  const isHTML = request.headers.get('accept') &&
                request.headers.get('accept').includes('text/html');

  // Network-first for HTML pages
  if (isHTML) {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          // Clone and cache the response
          if (response && response.status === 200) {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(request, responseToCache);
            });
          }
          return response;
        })
        .catch(function () {
          return caches.match(request).then(function (cachedResponse) {
            return cachedResponse || caches.match(ASSETS_URL + 'index.html');
          });
        })
    );
    return;
  }

  // Cache-first, then network for static assets
  event.respondWith(
    caches.match(request).then(function (cachedResponse) {
      if (cachedResponse) {
        // Revalidate in background
        const fetchRequest = request.clone();
        fetch(fetchRequest).then(function (networkResponse) {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(request, responseToCache);
            });
          }
        }).catch(function () { /* network unavailable — keep cache */ });
        return cachedResponse;
      }

      // Not in cache — fetch from network
      return fetch(request).then(function (networkResponse) {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(request, responseToCache);
        });
        return networkResponse;
      }).catch(function (error) {
        console.error('[SW] Fetch failed:', error);
        // Fallback for offline HTML requests
        if (isHTML) {
          return caches.match(ASSETS_URL + 'index.html');
        }
      });
    })
  );
});