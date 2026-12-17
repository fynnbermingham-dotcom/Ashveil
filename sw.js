// Offline cache. Bump VERSION when files change so phones pick up the update.
const VERSION = 'ashveil-v3';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest',
  'js/main.js', 'js/logic.js', 'js/data.js', 'js/render.js', 'js/art.js', 'js/ui.js', 'js/save.js', 'js/audio.js', 'js/format.js', 'js/icons.js', 'js/world.js', 'js/scenery.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Network first (so updates arrive), cache as fallback when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
