// Finanças EMOHOUSE (nome histórico: Soberania Financeira) — service worker v1.4
// Cacheia só o app e CDNs públicos. Nunca cacheia dados do usuário (localStorage não passa por aqui).
const VERSION = 'v1.4';
const STATIC_CACHE = 'soberania-static-' + VERSION;
const RUNTIME_CACHE = 'soberania-runtime-' + VERSION;
const PRECACHE = ['./', './index.html', './manifest.webmanifest', './icon-192.svg', './icon-512.svg', 'https://cdn.tailwindcss.com'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(STATIC_CACHE).then(cache => Promise.allSettled(PRECACHE.map(url => cache.add(url)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('soberania-') && k !== STATIC_CACHE && k !== RUNTIME_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('.supabase.co')) return; // sincronização nunca vai para cache
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(STATIC_CACHE).then(cache => cache.put('./index.html', copy));
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  if (url.origin !== self.location.origin) {
    event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(RUNTIME_CACHE).then(cache => cache.put(req, copy));
      return res;
    })));
    return;
  }
  event.respondWith(caches.match(req).then(cached => {
    const network = fetch(req).then(res => {
      const copy = res.clone();
      caches.open(STATIC_CACHE).then(cache => cache.put(req, copy));
      return res;
    }).catch(() => cached);
    return cached || network;
  }));
});
