const CACHE_PREFIX = 'atlas-biblico';
const CACHE_VERSION = '2027-01-02-39';
const CACHE_NAME = `${CACHE_PREFIX}-${CACHE_VERSION}`;
const FONTS_CACHE = 'atlas-biblico-fonts-v1';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './og-cover.png',
  './data/book-guides.js',
  './data/characters.js',
  './data/feasts.js',
  './data/geography.js',
  './data/illustrations.js',
  './data/territories.js',
  './data/world-map.js',
  './js/app.js',
  './js/atlas-audit.js',
  './js/atlas-state.js',
  './js/atlas-selectors.js',
  './js/bible-links.js',
  './js/compare.js',
  './js/compare-ui.js',
  './js/content-quality.js',
  './js/daily-quiz.js',
  './js/diagnostics.js',
  './js/distance-compare.js',
  './js/icons.js',
  './js/map.js',
  './js/onboarding.js',
  './js/print-ebd.js',
  './js/progress.js',
  './js/pwa.js',
  './js/qr-svg.js',
  './js/quiz-ui.js',
  './js/scene-url.js',
  './js/share-card.js',
  './js/timeline.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name.startsWith(`${CACHE_PREFIX}-`) && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);

  // Cache dedicado stale-while-revalidate para tipografia Google Fonts (offline editorial)
  if (requestUrl.origin === 'https://fonts.googleapis.com' || requestUrl.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONTS_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        const networkPromise = fetch(event.request).then((response) => {
          if (response.ok || response.type === 'opaque') {
            cache.put(event.request, response.clone());
          }
          return response;
        }).catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  if (requestUrl.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
