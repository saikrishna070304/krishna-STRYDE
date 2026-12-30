// Cache only the public shell and media. Never retain API responses or auth URLs.
const prefix = 'stryde-store-';
const version = prefix + 'v3';
const names = [
  'index.html',
  'styles.css',
  'account.css',
  'store.css',
  'stryde.css',
  'catalog.js',
  'extra.js',
  'components.js',
  'script.js',
  'account.js',
  'store.js',
  'main.js','drift.js',
  'discover.js',
  'guest.js',
  'studio.js',
  'model.js',
  'manifest.webmanifest',
];
const shell = [
  ...names,
  'assets/inter.ttf',
  'assets/anton.ttf',
  'assets/mark.svg',
  'assets/drift-ember.webp',
  'assets/run.webp',
  'assets/city.webp',
];
const scope = self.registration.scope;
self.addEventListener('install', (event) =>
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(shell))),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== version) await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  const file = url.pathname.slice(new URL(scope).pathname.length) || 'index.html';
  const media = file.startsWith('assets/');
  if (!media && !names.includes(file)) return;
  if (url.search && !/^\?v=\d+$/.test(url.search)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      const local = await cache.match(file);
      if (local && media) return local;
      try {
        const res = await fetch(request);
        if (res.ok && (media || !res.redirected)) await cache.put(file, res.clone());
        return res;
      } catch {
        return (
          local ||
          (request.destination === 'image' ? await cache.match('assets/mark.svg') : Response.error())
        );
      }
    })(),
  );
});
