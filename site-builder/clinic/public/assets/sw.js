/* مواعيد · Service Worker لكل عيادة (scope = /<slug>/)
   - بيخلي التطبيق يفتح بسرعة وبدون نت (آخر نسخة محفوظة)
   - بيستقبل تنبيهات المواعيد ويعرضها باسم العيادة وشعارها */
const V = "mw-v1";
const BASE = self.registration.scope; // https://clinic.md2.dev/<slug>/
const SHELL = [BASE, "/assets/app.css", "/assets/app.js", "/vendor/qrcode.js", BASE + "icon-192.png"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL).catch(() => {}))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  // الشبكة أولاً، وإذا ما في نت منرجع للنسخة المحفوظة
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok && (u.pathname.startsWith("/assets/") || u.pathname.startsWith("/vendor/") || u.href.startsWith(BASE))) { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request.mode === "navigate" ? BASE : e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request.mode === "navigate" ? BASE : e.request, { ignoreSearch: true })));
});

self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "موعد", {
    body: d.body || "", tag: d.tag, renotify: !!d.tag, dir: "rtl", lang: "ar",
    icon: BASE + "icon-192.png", badge: BASE + "icon-192.png", data: { url: d.url || BASE }, vibrate: [120, 60, 120],
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const target = new URL(e.notification.data && e.notification.data.url || BASE, location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) if (c.url.startsWith(BASE)) { c.navigate(target).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(target);
  }));
});
