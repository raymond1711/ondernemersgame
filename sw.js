const scope = self.registration.scope;
const prefix = 'stationsplein:' + scope + ':';
const cacheName = prefix + 'shelf-businesses-8-v1';
const files = ['./shelf-variants.js', './shelf-cubbies.webp', './shelf-products-kiosk.webp', './shelf-products-bakery.webp', './shelf-products-clothing.webp', './shelf-products-toys.webp', './shelf-products-hardware.webp', './shelf-products-electronics.webp', './avatar-man.webp', './avatar-vrouw.webp', './cafe-seated.webp', './cafe-six-tables.webp', './cafe-smiling.webp', './campaign.js', './carry-empty.webp', './city-map.js', './clean-table.webp', './cohesive-counter.webp', './cohesive-drive.webp', './cohesive-grocery.webp', './cohesive-rack.webp', './cohesive-service.webp', './counter-man.webp', './district-block.webp', './extra-games.css', './extra-games.js', './facade-0.webp', './facade-1.webp', './facade-2.webp', './facade-3.webp', './facade-kiosk.webp', './final-workdays.js', './icon-180.png', './icon-192.png', './icon-512.png', './index.html', './delivery-routes.js', './delivery-neighborhood-1.webp', './delivery-neighborhood-2.webp', './delivery-neighborhood-3.webp', './delivery-neighborhood-4.webp', './delivery-neighborhood-5.webp', './wardrobe-guests.webp', './manifest.webmanifest', './maze-wijk-1.webp', './maze-wijk-2.webp', './maze-wijk-3.webp', './maze-wijk-mirror.webp', './maze-wijk.webp', './menu-buying.webp', './menu-closing.webp', './menu-gym.webp', './menu-keys.webp', './menu-reservations.webp', './menu-returns.webp', './menu-roster.webp', './menu-salon.webp', './modern-key-blade.webp', './modern-key-head.webp', './mop-man.webp', './mop-vrouw.webp', './pizza-slices.webp', './planning-display.webp', './planning-games.js', './planning-opening-empty-bread.webp', './planning-opening-open.webp', './planning-opening.webp', './opening-grocery.webp', './opening-coffee.webp', './opening-flowers.webp', './opening-pizza.webp', './opening-gifts.webp', './opening-grocery-v2.webp', './opening-coffee-v2.webp', './opening-flowers-v2.webp', './opening-pizza-v2.webp', './opening-gifts-v2.webp', './opening-toys-v3.webp', './opening-kiosk-v3.webp', './opening-flowerstall-v3.webp', './opening-cafe-v3.webp', './opening-bike-v3.webp', './opening-clothing-v3.webp', './opening-restaurant-v3.webp', './opening-salon-v3.webp', './opening-gym-v3.webp', './opening-hardware-v3.webp', './opening-press-v3.webp', './opening-fastfood-v3.webp', './opening-supermarket-v3.webp', './opening-delivery-v3.webp', './opening-electronics-v3.webp', './planning-stock.webp', './push-poses.webp', './ride-bike.webp', './ride-car.webp', './ride-van.webp', './road-calm.webp', './route-district-10.webp', './route-district-2.webp', './route-district-3.webp', './route-district-4.webp', './route-district-5.webp', './route-district-6.webp', './route-district-7.webp', './route-district-8.webp', './route-district-9.webp', './scene-cafe.webp', './scene-counter.webp', './scene-floor.webp', './scene-shop.webp', './sprite-coat.png', './sprite-crate-straight.png', './sprite-crate.png', './sprite-dress.png', './sprite-glasses.png', './sprite-hawaii.png', './sprite-heels.png', './sprite-house-v2.png', './sprite-house.png', './sprite-jacket.png', './sprite-knit.png', './sprite-mop.png', './sprite-poncho.png', './sprite-rack.png', './sprite-shirt.png', './sprite-sport.png', './sprite-staff.png', './sprite-van-rear.webp', './sprite-van.png', './sprite-vest.png', './stations-district.webp', './stock-carton.webp', './tile-bricks.webp', './tile-clean.webp', './tile-concrete.webp', './tile-crate.webp', './tile-green.webp', './tile-rack.webp', './tile-wood.webp', './trial-details.webp', './trial-props.webp', './walkers-vrouw.webp', './walkers.webp', './wardrobe-0-0.webp', './wardrobe-0-1.webp', './wardrobe-0-2.webp', './wardrobe-0-3.webp', './wardrobe-0-4.webp', './wardrobe-1-0.webp', './wardrobe-1-1.webp', './wardrobe-1-2.webp', './wardrobe-1-3.webp', './wardrobe-1-4.webp', './wardrobe-2-0.webp', './wardrobe-2-1.webp', './wardrobe-2-2.webp', './wardrobe-2-3.webp', './wardrobe-2-4.webp', './wardrobe-3-0.webp', './wardrobe-3-1.webp', './wardrobe-3-2.webp', './wardrobe-3-3.webp', './wardrobe-3-4.webp', './wardrobe-4-0.webp', './wardrobe-4-1.webp', './wardrobe-4-2.webp', './wardrobe-4-3.webp', './wardrobe-4-4.webp', './wardrobe-5-0.webp', './wardrobe-5-1.webp', './wardrobe-5-2.webp', './wardrobe-5-3.webp', './wardrobe-5-4.webp', './wardrobe-6-0.webp', './wardrobe-6-1.webp', './wardrobe-6-2.webp', './wardrobe-6-3.webp', './wardrobe-6-4.webp', './wardrobe-7-0.webp', './wardrobe-7-1.webp', './wardrobe-7-2.webp', './wardrobe-7-3.webp', './wardrobe-7-4.webp', './wardrobe-8-0.webp', './wardrobe-8-1.webp', './wardrobe-8-2.webp', './wardrobe-8-3.webp', './wardrobe-8-4.webp', './wardrobe-9-0.webp', './wardrobe-9-1.webp', './wardrobe-9-2.webp', './wardrobe-9-3.webp', './wardrobe-9-4.webp', './work-bike.webp', './work-bread.webp', './work-cash-man.webp', './work-cash.webp', './work-coffee.webp', './work-flowers-man.webp', './work-flowers.webp', './work-gifts-vrouw.webp', './work-gifts.webp', './work-pizza-man.webp', './work-pizza.webp', './work-pizza-empty.webp', './work-pizza-empty-man.webp', './return-products.webp', './return-products-damaged.webp', './work-press.webp', './work-terrace-floor.webp', './work-terrace.webp', './world-bike.webp', './world-clean.webp', './world-diners.webp', './world-extra-garments.webp', './world-fourth-garments.webp', './world-garments.webp', './world-hatch.webp', './world-kiosk.webp', './world-level-shelves.webp', './world-mini-van.webp', './world-neighborhood.webp', './world-stock.webp', './world-street.webp', './world-warehouse-worker.webp', './world-warehouse.webp', './wrapped-bouquets.webp'];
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
