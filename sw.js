const scope = self.registration.scope;
const prefix = 'stationsplein:' + scope + ':';
const cacheName = prefix + '2514f930675a08de';
const files = ['fitting-m-base-neutral.webp', 'fitting-m-coat-angry.webp', 'fitting-m-hawaii-angry.webp', 'fitting-m-jacket-happy.webp', 'fitting-m-shirt-angry.webp', 'fitting-m-shirt-happy.webp', 'fitting-m-sport-angry.webp', 'fitting-m-sport-happy.webp', 'fitting-v-base-neutral.webp', 'fitting-v-coat-happy.webp', 'fitting-v-dress-angry.webp', 'fitting-v-glasses-angry.webp', 'fitting-v-heels-angry.webp', 'fitting-v-knit-angry.webp', 'fitting-v-poncho-angry.webp', 'fitting-v-shirt-angry.webp', 'fitting-v-vest-happy.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'index.html', 'manifest.webmanifest', 'scene-cafe.webp', 'scene-counter.webp', 'scene-floor.webp', 'scene-shop.webp', 'sprite-coat.png', 'sprite-crate.png', 'sprite-dress.png', 'sprite-glasses.png', 'sprite-hawaii.png', 'sprite-heels.png', 'sprite-house.png', 'sprite-jacket.png', 'sprite-knit.png', 'sprite-mop.png', 'sprite-poncho.png', 'sprite-rack.png', 'sprite-shirt.png', 'sprite-sport.png', 'sprite-staff.png', 'sprite-van.png', 'sprite-vest.png'];
const urls = new Set(files.map(file => new URL(file, scope).href));
const index = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...urls].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const isHome = request.mode === 'navigate' && (url.origin + url.pathname === scope || url.origin + url.pathname === index);
  if (!isHome && !urls.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(isHome ? index : url.href) || fetch(request);
  })());
});
