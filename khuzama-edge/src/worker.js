// Sits in front of the khuzama.cc Pages site (khuzama-gateway): small HTML edits + installable app (PWA).
// Remove the routes in wrangler.jsonc (or delete this worker) to serve the Pages site untouched again.
const NAV_DONATE = /<a href="#donate" class="btn btn-primary head-cta"><svg class="i" aria-hidden="true"><use href="#i-heart-hand"\/><\/svg>تبرّع الآن<\/a>/;
const NAV_STORE =
  '<a href="https://store.khuzama.cc" class="btn btn-primary head-cta"><svg class="i" aria-hidden="true"><use href="#i-basket"/></svg>أطايب خزامى</a>';
const HEAD_TAGS =
  '<link rel="manifest" href="/manifest.webmanifest">' +
  '<link rel="apple-touch-icon" href="/pwa/apple-touch-icon.png">' +
  '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">' +
  '<meta name="apple-mobile-web-app-title" content="خزامى"><meta name="apple-mobile-web-app-status-bar-style" content="default">';
const OWN = new Set(["/manifest.webmanifest", "/sw.js"]);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (OWN.has(url.pathname) || (url.pathname.startsWith("/pwa/") && url.pathname !== "/pwa/install.html")) {
      const r = await env.ASSETS.fetch(req);
      const out = new Response(r.body, r);
      if (url.pathname === "/sw.js") out.headers.set("cache-control", "no-cache");
      return out;
    }
    if (url.pathname === "/pwa/install.html") return new Response("Not found", { status: 404 });
    const res = await fetch(req);
    const type = res.headers.get("content-type") || "";
    if (req.method !== "GET") return res;
    if (type.includes("application/json")) {
      // store settings (storeName…) come from /api/settings: same spelling fix as the HTML
      const body = (await res.text()).replaceAll("خزامة", "خزامى");
      const j = new Response(body, res);
      j.headers.delete("content-length");
      j.headers.delete("etag");
      return j;
    }
    if (!type.includes("text/html")) return res;
    let html = await res.text();
    html = html.replace(NAV_DONATE, NAV_STORE).replaceAll("خزامة", "خزامى");
    if (!html.includes('rel="manifest"')) {
      const banner = await (await env.ASSETS.fetch(new URL("/pwa/install.html", url))).text();
      html = html.replace("</head>", HEAD_TAGS + "</head>").replace("</body>", banner + "</body>");
    }
    const out = new Response(html, res);
    out.headers.delete("content-length");
    out.headers.delete("etag");
    return out;
  },
};
