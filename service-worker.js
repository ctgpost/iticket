const CACHE_NAME = 'airtravel-v1.0.0';
const urlsToCache = [
  './',
  './index.html',
  './app.js',
  './manifest.json',
  './components/Sidebar.js',
  './components/Header.js',
  './components/Dashboard.js',
  './components/Alert.js',
  './components/Modal.js',
  './components/MobileBottomNav.js',
  './components/PWAInstallPrompt.js',
  './modules/CountriesModule.js',
  './modules/PurchaseModule.js',
  './modules/BookingModule.js',
  './modules/UmrahModule.js',
  './modules/ReportsModule.js',
  './modules/UsersModule.js',
  './modules/SettingsModule.js',
  './modules/UmrahGroupTicketModule.js',
  './utils/auth.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request).then(response => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });
          return response;
        });
      })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});