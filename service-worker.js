const CACHE_NAME = 'controle-financeiro-v2-release-2-1-5-beta';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/pwa/icon.svg',

  './src/main.js',
  './src/app.js',

  './src/config/app.config.js',
  './src/config/db.config.js',
  './src/config/pwa.config.js',

  './src/core/constants.js',
  './src/core/errors.js',
  './src/core/events.js',
  './src/core/router.js',
  './src/core/state.js',

  './src/db/db.migrations.js',
  './src/db/db.schema.js',
  './src/db/db.seed.js',
  './src/db/indexed-db.adapter.js',

  './src/domain/account.js',
  './src/domain/category.js',
  './src/domain/finance.js',
  './src/domain/recurrence.js',
  './src/domain/transaction.js',

  './src/repositories/account.repository.js',
  './src/repositories/category.repository.js',
  './src/repositories/recurrence.repository.js',
  './src/repositories/settings.repository.js',
  './src/repositories/transaction.repository.js',

  './src/services/backup.service.js',
  './src/services/category.service.js',
  './src/services/dashboard.service.js',
  './src/services/import.service.js',
  './src/services/pwa.service.js',
  './src/services/recurrence.service.js',
  './src/services/statistics.service.js',
  './src/services/transaction.service.js',

  './src/ui/components.js',
  './src/ui/forms.js',
  './src/ui/views.js',

  './src/utils/currency.js',
  './src/utils/date.js',
  './src/utils/file.js',
  './src/utils/form.js',
  './src/utils/id.js',
  './src/utils/validation.js',

  './src/styles/tokens.css',
  './src/styles/base.css',
  './src/styles/components.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((cacheName) => cacheName.startsWith('controle-financeiro-v2-'))
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => caches.delete(cacheName)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(request)
        .then((networkResponse) => {
          const isLocalAsset =
            networkResponse &&
            networkResponse.status === 200 &&
            new URL(request.url).origin === self.location.origin;

          if (isLocalAsset) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }

          return networkResponse;
        })
        .catch(() => caches.match('./index.html'));
    }),
  );
});
