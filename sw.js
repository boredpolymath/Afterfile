'use strict';

const CACHE_PREFIX = 'afterfile:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + 'v29';
const shell = [
  './', './index.html', './analytics.js', './analytics.css', './styles.css', './app.js', './backup-crypto.js', './catalog.js',
  './manifest.webmanifest', './PRIVACY.md', './INSTALL.md', './afterfile.svg', './favicon.png', './apple-touch-icon.png', './icon-192.png', './icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(shell.map(file => new Request(file, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      !url.href.startsWith(self.registration.scope) || url.pathname.endsWith('/policies.json')) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(new URL('index.html', self.registration.scope).href)) || Response.error();
    }));
    return;
  }
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(request)) || fetch(request)));
});
