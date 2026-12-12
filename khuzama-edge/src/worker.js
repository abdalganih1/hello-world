// Sits in front of the khuzama.cc Pages site (khuzama-gateway) and applies small text edits to its HTML.
// Remove the routes in wrangler.jsonc (or delete this worker) to serve the Pages site untouched again.
const NAV_DONATE = /<a href="#donate" class="btn btn-primary head-cta"><svg class="i" aria-hidden="true"><use href="#i-heart-hand"\/><\/svg>تبرّع الآن<\/a>/;
const NAV_STORE =
  '<a href="https://store.khuzama.cc" class="btn btn-primary head-cta"><svg class="i" aria-hidden="true"><use href="#i-basket"/></svg>أطايب خزامى</a>';

export default {
  async fetch(req) {
    const res = await fetch(req);
    const type = res.headers.get("content-type") || "";
    if (!type.includes("text/html") || req.method !== "GET") return res;
    let html = await res.text();
    html = html.replace(NAV_DONATE, NAV_STORE).replaceAll("خزامة", "خزامى");
    const out = new Response(html, res);
    out.headers.delete("content-length");
    out.headers.delete("etag");
    return out;
  },
};
