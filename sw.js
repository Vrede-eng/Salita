// Salita offline cache. App files, pictures and the built-in Tagalog voice are stored so it works with no internet.
const V = 'salita-5d868cc5a4';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const IMGS = ["e/a0.webp?v=b109cc55", "e/a1.webp?v=b109cc55", "e/a10.webp?v=b109cc55", "e/a11.webp?v=b109cc55", "e/a12.webp?v=b109cc55", "e/a13.webp?v=b109cc55", "e/a14.webp?v=b109cc55", "e/a15.webp?v=b109cc55", "e/a16.webp?v=b109cc55", "e/a17.webp?v=b109cc55", "e/a18.webp?v=b109cc55", "e/a19.webp?v=b109cc55", "e/a2.webp?v=b109cc55", "e/a20.webp?v=b109cc55", "e/a21.webp?v=b109cc55", "e/a22.webp?v=b109cc55", "e/a23.webp?v=b109cc55", "e/a24.webp?v=b109cc55", "e/a25.webp?v=b109cc55", "e/a26.webp?v=b109cc55", "e/a27.webp?v=b109cc55", "e/a28.webp?v=b109cc55", "e/a29.webp?v=b109cc55", "e/a3.webp?v=b109cc55", "e/a30.webp?v=b109cc55", "e/a31.webp?v=b109cc55", "e/a32.webp?v=b109cc55", "e/a33.webp?v=b109cc55", "e/a34.webp?v=b109cc55", "e/a35.webp?v=b109cc55", "e/a36.webp?v=b109cc55", "e/a37.webp?v=b109cc55", "e/a38.webp?v=b109cc55", "e/a39.webp?v=b109cc55", "e/a4.webp?v=b109cc55", "e/a40.webp?v=b109cc55", "e/a41.webp?v=b109cc55", "e/a42.webp?v=b109cc55", "e/a43.webp?v=b109cc55", "e/a44.webp?v=b109cc55", "e/a45.webp?v=b109cc55", "e/a46.webp?v=b109cc55", "e/a47.webp?v=b109cc55", "e/a48.webp?v=b109cc55", "e/a49.webp?v=b109cc55", "e/a5.webp?v=b109cc55", "e/a50.webp?v=b109cc55", "e/a51.webp?v=b109cc55", "e/a52.webp?v=b109cc55", "e/a53.webp?v=b109cc55", "e/a54.webp?v=b109cc55", "e/a55.webp?v=b109cc55", "e/a56.webp?v=b109cc55", "e/a6.webp?v=b109cc55", "e/a7.webp?v=b109cc55", "e/a8.webp?v=b109cc55", "e/a9.webp?v=b109cc55", "a/alex.json", "a/dora.json", "a/joy.json", "a/voices.json", "a/joy0.mp3?v=4ec84adc", "a/joy1.mp3?v=4ec84adc", "a/joy2.mp3?v=4ec84adc", "a/joy3.mp3?v=4ec84adc", "a/joy4.mp3?v=4ec84adc", "a/joy5.mp3?v=4ec84adc", "a/joy6.mp3?v=4ec84adc", "a/joy7.mp3?v=4ec84adc", "a/joy8.mp3?v=4ec84adc", "a/joy9.mp3?v=4ec84adc", "a/joy10.mp3?v=4ec84adc", "a/dora0.mp3?v=527ccb78", "a/dora1.mp3?v=527ccb78", "a/dora2.mp3?v=527ccb78", "a/dora3.mp3?v=527ccb78", "a/dora4.mp3?v=527ccb78", "a/dora5.mp3?v=527ccb78", "a/dora6.mp3?v=527ccb78", "a/dora7.mp3?v=527ccb78", "a/dora8.mp3?v=527ccb78", "a/dora9.mp3?v=527ccb78", "a/dora10.mp3?v=527ccb78", "a/dora11.mp3?v=527ccb78"];
const A = 'salita-assets'; // versioned audio & pictures: kept across app updates, only missing files are downloaded
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V && k !== A) await caches.delete(k);
    await self.clients.claim();
  })());
  // fill the offline cache in the background — never inside waitUntil, so the app's own requests are never held up
  setTimeout(fill, 6000);
});
async function fill(){
  const c = await caches.open(A), want = new Set(IMGS.map(u => new URL(u, self.registration.scope).href));
  for (const req of await c.keys()) if (!want.has(req.url)) await c.delete(req);
  for (let i = 0; i < IMGS.length; i += 4) await Promise.all(IMGS.slice(i, i + 4).map(async u => { if (!(await c.match(u))) { try { await c.add(u); } catch (er) {} } }));
}
const put = (req, res, store) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(store || V).then(c => c.put(req, cp)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (r.mode === 'navigate') { // open instantly from the cache; a new version arrives with the next service worker
    e.respondWith(caches.match('index.html').then(m => m || fetch(r).then(res => put('index.html', res))).catch(() => fetch(r)));
    return;
  }
  if (url.origin === location.origin && url.pathname.endsWith('.json')) { // voice lists/indexes: fresh when online so new voices show up straight away
    e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => put(r, res)).catch(() => caches.match(r)));
    return;
  }
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    const asset = /\/(a|e)\//.test(url.pathname);
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => put(r, res, asset ? A : V)).catch(() => m)));
  }
});
