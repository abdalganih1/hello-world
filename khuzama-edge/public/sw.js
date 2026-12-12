// خزامى — service worker: network first, offline fallback to the last cached page.
const CACHE = "khuzama-v2";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/pwa/icon-192.png"]).catch(() => {}))); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("/", copy)); return res; })
      .catch(() => caches.match("/").then((m) => m || Response.error())));
  }
});

// ---- push notifications (sent from admin.khuzama.cc)
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: "خزامى", body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "جمعية خزامى الخيرية", {
    body: d.body || "", icon: "https://khuzama.cc/pwa/icon-192.png", badge: "https://khuzama.cc/pwa/icon-192.png",
    dir: "rtl", lang: "ar", tag: d.tag || "khuzama", renotify: true, data: { url: d.url || "https://khuzama.cc/" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "https://khuzama.cc/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) if (c.url.split("#")[0] === url.split("#")[0] && "focus" in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
