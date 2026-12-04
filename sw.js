// Salita offline cache. App files, pictures and the built-in Tagalog voice are stored so it works with no internet.
const V = 'salita-7d443ffaff';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const IMGS = ["e/a0.webp?v=1124d547", "e/a1.webp?v=1124d547", "e/a10.webp?v=1124d547", "e/a11.webp?v=1124d547", "e/a12.webp?v=1124d547", "e/a13.webp?v=1124d547", "e/a14.webp?v=1124d547", "e/a2.webp?v=1124d547", "e/a3.webp?v=1124d547", "e/a4.webp?v=1124d547", "e/a5.webp?v=1124d547", "e/a6.webp?v=1124d547", "e/a7.webp?v=1124d547", "e/a8.webp?v=1124d547", "e/a9.webp?v=1124d547", "a/alex.json", "a/dora.json", "a/joy.json", "a/voices.json", "a/joy0.mp3?v=4ec84adc", "a/joy1.mp3?v=4ec84adc", "a/joy2.mp3?v=4ec84adc", "a/joy3.mp3?v=4ec84adc", "a/joy4.mp3?v=4ec84adc", "a/joy5.mp3?v=4ec84adc", "a/joy6.mp3?v=4ec84adc", "a/joy7.mp3?v=4ec84adc", "a/joy8.mp3?v=4ec84adc", "a/joy9.mp3?v=4ec84adc", "a/joy10.mp3?v=4ec84adc", "a/dora0.mp3?v=527ccb78", "a/dora1.mp3?v=527ccb78", "a/dora2.mp3?v=527ccb78", "a/dora3.mp3?v=527ccb78", "a/dora4.mp3?v=527ccb78", "a/dora5.mp3?v=527ccb78", "a/dora6.mp3?v=527ccb78", "a/dora7.mp3?v=527ccb78", "a/dora8.mp3?v=527ccb78", "a/dora9.mp3?v=527ccb78", "a/dora10.mp3?v=527ccb78", "a/dora11.mp3?v=527ccb78"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
    const c = await caches.open(V);
    for (let i = 0; i < IMGS.length; i += 24) await Promise.all(IMGS.slice(i, i + 24).map(async u => { if (!(await c.match(u))) { try { await c.add(u); } catch (er) {} } }));
  })());
});
const put = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (r.mode === 'navigate') {
    e.respondWith(Promise.race([fetch(r).then(res => put('index.html', res)), new Promise((_, no) => setTimeout(no, 4000))]).catch(() => caches.match('index.html')));
    return;
  }
  if (url.origin === location.origin && url.pathname.endsWith('.json')) { // voice lists/indexes: fresh when online so new voices show up straight away
    e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => put(r, res)).catch(() => caches.match(r)));
    return;
  }
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => put(r, res)).catch(() => m)));
  }
});
