
'use strict';

const scope = new URL(self.registration.scope);
const prefix = 'meridian-offline:' + scope.pathname + ':';
const cacheName = prefix + '8e95fe1df3b074dc';
const files = ['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];

self.addEventListener('install',event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});

self.addEventListener('activate',event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch',event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(async () => (
      await (await caches.open(cacheName)).match('./index.html') || Response.error()
    )));
  } else if (files.some(path => new URL(path,scope).pathname === url.pathname)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(event.request)).then(saved => saved || fetch(event.request)));
  }
});
