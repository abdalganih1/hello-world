/* مصاريفي — service worker (offline cache) */
const CACHE = 'mizan-v6';
const ASSETS = [
  './',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './vendor/qrcode.js',
  './vendor/jsQR.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // المزامنة وأي موقع آخر: لا نلمسها أبداً — لا كاش ولا اعتراض.
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.endsWith('.apk') || url.pathname.startsWith('/.well-known/')) return;

  // Network-first for the app shell so updates arrive, cache as fallback (offline).
  if (req.mode === 'navigate') {
    /* نت ضعيف أو مقطوع: بعد ٢.٥ ثانية منفتح النسخة المحفوظة، والتحديث بيكمل بالخلفية */
    const net = fetch(req).then(res => {
      if(res.ok && url.pathname === '/'){ const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); }
      return res;
    });
    e.waitUntil(net.catch(() => {}));
    const cached = () => caches.match('./').then(hit => hit || net);
    e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 2500))]).then(res => res || cached(), cached));
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
    })
  );
});
