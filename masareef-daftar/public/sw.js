/* دفتر مصاريفي — تشغيل بدون نت. مع كل تعديل على الملفات زيد رقم CACHE. */
const CACHE = 'daftar-v8';
const ASSETS = ['/', '/c', '/core.js', '/app.js', '/c.js', '/style.css', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/vendor/qrcode.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache:'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
/* كل ملفات النسخة من نفس الكاش، حتى ما تختلط نسخة قديمة مع جديدة. التحديث بيوصل مع رقم CACHE جديد. */
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if(e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.endsWith('.apk')) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(u.pathname);
    if(hit) return hit;
    const r = await fetch(e.request);
    if(r.ok && u.pathname.startsWith('/vendor/')) c.put(u.pathname, r.clone());
    return r;
  }));
});
