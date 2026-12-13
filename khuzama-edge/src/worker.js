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
// Interim fix for the 5 old prices that had two extra zeros. It matches only these ids at these exact old values,
// so once the final menu is applied (/admin/menu) it stops on its own and real prices like 1200 stay 1200.
const OLD_PRICES = { p_mvnyzzfi_smuswd: 8000, p_mvnyzzxf_0kp5kq: 7000, p_mvnz00g2_sayh0t: 10000, p_mvnz00y9_z3un75: 6000, p_mvnz01h3_vf7rjh: 5000 };
const priceRule = (n, id) => (OLD_PRICES[id] === n ? Math.round(n / 100) : n);
function fixPrices(body) {
  try {
    const d = JSON.parse(body);
    const fix = (p) => { if (p && typeof p.price === "number") p.price = priceRule(p.price, p.id); return p; };
    return JSON.stringify(Array.isArray(d) ? d.map(fix) : Array.isArray(d.products) ? { ...d, products: d.products.map(fix) } : fix(d));
  } catch (e) { return body; }
}
const STORE_SHAM = 'id="shamCash" aria-label="نسخ رقم شام كاش">0981398553<svg';
const STORE_SHAM_NEW = 'id="shamCash" aria-label="نسخ رمز حساب شام كاش" style="flex-wrap:wrap;max-width:100%;font-size:.86rem;letter-spacing:0;word-break:break-all;overflow-wrap:anywhere;text-align:left">' + SHAM_CODE + '<svg';
const STORE_HOME = [
  ['<a href="/" class="brand" aria-label="متجر خزامى — الصفحة الرئيسية">', '<a href="https://khuzama.cc" class="brand" aria-label="موقع جمعية خزامى — الرئيسية">'],
  ['<a href="/"><svg class="i" aria-hidden="true"><use href="#i-home"/></svg>الرئيسية</a>', '<a href="https://khuzama.cc"><svg class="i" aria-hidden="true"><use href="#i-home"/></svg>الرئيسية</a>'],
  ['<li><a href="/"><svg class="i" aria-hidden="true"><use href="#i-home"/></svg>الصفحة الافتتاحية</a></li>', '<li><a href="https://khuzama.cc"><svg class="i" aria-hidden="true"><use href="#i-home"/></svg>الصفحة الرئيسية</a></li>'],
];
// "Made by Techno Enjaz" line at the very bottom of the site footer (main site and store)
const TE_CREDIT =
  '<div class="te-credit" style="display:flex;justify-content:center;padding:.4rem 1rem 1.3rem">' +
  '<a href="https://technoenjaz.com" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:.55rem;flex-wrap:wrap;justify-content:center;text-decoration:none;color:inherit;opacity:.88;font-size:.9rem;font-weight:600;line-height:1.5">' +
  '<img src="/pwa/technoenjaz.png" alt="شعار تكنو انجاز" width="30" height="30" loading="lazy" decoding="async" style="width:30px;height:30px;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,.15)">' +
  '<span>صُنع بواسطة <b>تكنو انجاز</b></span><span dir="ltr" style="opacity:.7;font-size:.82rem">technoenjaz.com</span></a></div>';
function addCredit(html) {
  if (html.includes('class="te-credit"')) return html;
  const start = html.indexOf('<footer class="site-foot"'); if (start < 0) return html;
  const end = html.indexOf("</footer>", start); if (end < 0) return html;
  return html.slice(0, end) + TE_CREDIT + html.slice(end);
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
    if (url.pathname === "/pwa/install.html" || url.pathname === "/menu-import.html") return new Response("Not found", { status: 404 });
    const isStore = url.hostname.startsWith("store.") || (env.ORIGIN || "").includes("//store.");
    // one-click import of the final menu, run by the owner while logged in to the store admin (uses their own session)
    if (isStore && (url.pathname === "/admin/menu" || url.pathname === "/admin/menu/")) {
      const r = await env.ASSETS.fetch(new Request(new URL("/menu-import.html", url)));
      const out = new Response(r.body, r);
      out.headers.set("cache-control", "no-store");
      out.headers.set("content-type", "text/html; charset=utf-8");
      return out;
    }
    // ORIGIN is set only on the preview worker (khuzama-edge-preview): it reads the Pages site directly.
    const res = await fetch(env.ORIGIN ? new Request(env.ORIGIN + url.pathname + url.search, req) : req);
    const type = res.headers.get("content-type") || "";
    if (req.method !== "GET") return res;
    if (type.includes("application/json")) {
      // store settings (storeName…) come from /api/settings: same spelling fix as the HTML
      let body = (await res.text()).replaceAll("خزامة", "خزامى");
      if (url.pathname.startsWith("/api/products")) body = fixPrices(body);
      if (url.pathname.startsWith("/api/settings")) body = body.replace('"shamCash":"0981398553"', '"shamCash":"' + SHAM_CODE + '"');
      const j = new Response(body, res);
      j.headers.delete("content-length");
      j.headers.delete("etag");
      return j;
    }
    if (!type.includes("text/html")) return res;
    let html = await res.text();
    html = html.replace(NAV_DONATE, NAV_STORE).replaceAll("خزامة", "خزامى");
    // Sham Cash: the account code (the hex under the QR image) instead of the phone number, main site and store
    html = html.replace(SHAM_CARD, SHAM_CARD_NEW).replace(STORE_SHAM, STORE_SHAM_NEW);
    // store: logo, menu «الرئيسية» and footer link go back to the main site (on store.khuzama.cc "/" only reloads the store)
    html = addCredit(html);
    if (isStore) {
      for (const [a, b] of STORE_HOME) html = html.replace(a, b);
      html = html.replaceAll("ل.س", "ل.ج"); // the final menu is priced in new Syrian pounds
    }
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
