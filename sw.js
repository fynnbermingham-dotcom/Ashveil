// Offline cache. Bump VERSION when files change so phones pick up the update.
const VERSION = 'ashveil-v20';
// Music files live in their own cache, kept across code updates, filled the first time a track plays.
const MUSIC = 'ashveil-music-v1';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest',
  'js/main.js', 'js/heroart.js', 'js/logic.js', 'js/data.js', 'js/render.js', 'js/art.js', 'js/ui.js', 'js/save.js', 'js/audio.js', 'js/format.js', 'js/icons.js', 'js/world.js', 'js/scenery.js', 'js/music.js', 'js/score.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== MUSIC).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Network first (so updates arrive), cache as fallback when offline.
// cache: 'no-cache' skips the browser's 10-minute HTTP cache so a new version shows up on the next open.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).pathname.includes('/music/')) { // cache first: big, rarely changes
    e.respondWith(caches.open(MUSIC).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
