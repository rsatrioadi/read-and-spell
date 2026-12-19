// Offline cache. Bump VERSION when any file changes; the app then updates the
// next time it is opened with internet.
const VERSION = 'readspell-1.3.1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'js/app.js', 'js/engine.js', 'js/content.js', 'js/speech.js',
  'fonts/andika-400.woff2', 'fonts/andika-700.woff2', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'apple-touch-icon.png', 'icons/apple-touch-icon-167.png', 'icons/apple-touch-icon-152.png', 'icons/favicon-32.png', 'icons/maskable-192.png', 'icons/maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Cache first (fully offline), falling back to network for anything new.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => caches.match('index.html')))
  );
});
