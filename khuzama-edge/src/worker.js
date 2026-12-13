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
// Sham Cash card (donate section only): show and copy the Sham Cash account code instead of the phone number.
// The phone number stays everywhere else on the site (contact, WhatsApp, FAQ…).
const SHAM_CARD =
  '<span class="copy-val">0981398553</span>\n' +
  '                <button type="button" class="copy-btn" data-copy="0981398553" data-label="رقم شام كاش" aria-label="نسخ رقم شام كاش 0981398553">';
const SHAM_CODE = "b32baf8986bcb8078b0b8606090e547e";
const SHAM_CARD_NEW =
  '<span class="copy-val" style="font-size:clamp(.8rem,.55rem + 1.2vw,1.15rem);letter-spacing:0;overflow-wrap:anywhere;word-break:break-all">' + SHAM_CODE + '</span>\n' +
  '                <button type="button" class="copy-btn" data-copy="' + SHAM_CODE + '" data-label="رمز حساب شام كاش" aria-label="نسخ رمز حساب شام كاش">';
// Store rule from the owner: no item may cost more than 1000, so any price above 1000 loses two zeros (12000 → 120).
const priceRule = (n) => (n > 1000 ? Math.round(n / 100) : n);
function fixPrices(body) {
  try {
    const d = JSON.parse(body);
    const fix = (p) => { if (p && typeof p.price === "number") p.price = priceRule(p.price); else if (p && typeof p.price === "string" && /^\d+$/.test(p.price)) p.price = String(priceRule(+p.price)); return p; };
    return JSON.stringify(Array.isArray(d) ? d.map(fix) : Array.isArray(d.products) ? { ...d, products: d.products.map(fix) } : fix(d));
  } catch (e) { return body; }
}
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
    // ORIGIN is set only on the preview worker (khuzama-edge-preview): it reads the Pages site directly.
    const res = await fetch(env.ORIGIN ? new Request(env.ORIGIN + url.pathname + url.search, req) : req);
    const type = res.headers.get("content-type") || "";
    if (req.method !== "GET") return res;
    if (type.includes("application/json")) {
      // store settings (storeName…) come from /api/settings: same spelling fix as the HTML
      let body = (await res.text()).replaceAll("خزامة", "خزامى");
      if (url.pathname.startsWith("/api/products")) body = fixPrices(body);
      const j = new Response(body, res);
      j.headers.delete("content-length");
      j.headers.delete("etag");
      return j;
    }
    if (!type.includes("text/html")) return res;
    let html = await res.text();
    html = html.replace(NAV_DONATE, NAV_STORE).replaceAll("خزامة", "خزامى");
    // Sham Cash account code: on the preview worker only until the owner approves it for khuzama.cc
    if (env.SHAM_CODE === "on") html = html.replace(SHAM_CARD, SHAM_CARD_NEW);
    // store rule: no item above 1000 (also the offline demo items in the store page)
    html = html.replace(/\bprice:(\d+)/g, (m, n) => "price:" + priceRule(+n));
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
