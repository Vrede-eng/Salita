// Salita offline cache. App files, pictures and the built-in Tagalog voice are stored so it works with no internet.
const V = 'salita-913e308cf6';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const IMGS = ["e/a0.webp", "e/a1.webp", "e/a10.webp", "e/a11.webp", "e/a12.webp", "e/a2.webp", "e/a3.webp", "e/a4.webp", "e/a5.webp", "e/a6.webp", "e/a7.webp", "e/a8.webp", "e/a9.webp", "a/tl.json", "a/tl0.mp3", "a/tl1.mp3", "a/tl2.mp3", "a/tl3.mp3", "a/tl4.mp3", "a/tl5.mp3", "a/tl6.mp3", "a/tl7.mp3", "a/tl8.mp3", "a/tl9.mp3"];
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
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => put(r, res)).catch(() => m)));
  }
});
