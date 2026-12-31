// Keeps a copy of the app on the device so it opens with no signal.
// The page itself comes from the network when there is one, so new versions show up on the next open.
const CACHE = 'wobble-cf94978656';
const FILES = ["./", "manifest.json", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-ext-400-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/barlow-latin-ext-600-normal.woff2", "fonts/barlow-condensed-latin-700-normal.woff2", "fonts/barlow-condensed-latin-ext-700-normal.woff2"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('wobble-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') e.respondWith(page());
  else e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
async function page() {
  const c = await caches.open(CACHE), saved = await c.match('./');
  const net = fetch('./', { cache: 'no-cache' }).then(async r => { if (!r.ok) throw 0; await c.put('./', r.clone()); return r; });
  if (!saved) return net;
  // weak gym signal: after 3 seconds, open the saved copy
  return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(ok, 3000, saved))]);
}
