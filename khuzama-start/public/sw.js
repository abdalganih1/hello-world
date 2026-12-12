// start.khuzama.cc service worker: only here to receive push notifications.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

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
