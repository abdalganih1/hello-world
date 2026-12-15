// Render «مين زرعها براسك؟» covers (1080x1920 PNG) straight from the kit, without an episode folder.
// Usage (any directory; needs playwright, see SKILL.md):
//   node scripts/covers.mjs                          all episodes in covers.json  -> ./covers/NN-<en>-cover.png
//   node scripts/covers.mjs --ep 6,18                only these episodes
//   node scripts/covers.mjs --ep 5 --title "الواي فاي 📶" --en "Wi-Fi Myth"     a new episode (not yet in covers.json)
//   node scripts/covers.mjs --out /some/dir          output folder (default ./covers)
// The cover design lives in kit/js/cover.js; only {ep, title, en} change per episode.
import { chromium } from "playwright";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const KIT = path.join(here, "..", "kit");
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
let list = JSON.parse(readFileSync(path.join(here, "..", "covers.json"), "utf8"));
if (arg("--title")) list = [{ ep: +arg("--ep"), title: arg("--title"), en: arg("--en") || "" }];
else if (arg("--ep")) { const eps = arg("--ep").split(",").map(Number); list = list.filter((c) => eps.includes(c.ep)); }
if (arg("--cut") != null) list = list.filter((c) => (c.cut || "") === arg("--cut"));
const OUT = path.resolve(arg("--out") || "covers"); mkdirSync(OUT, { recursive: true });

const MIME = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".ttf": "font/ttf", ".json": "application/json" };
const page_ = (c) => `<!doctype html><html lang="ar"><head><meta charset="utf-8">
<style>html,body{margin:0;width:1080px;height:1920px;overflow:clip;background:#fff}canvas{display:block}</style></head>
<body><canvas id="c" width="1080" height="1920"></canvas>
<script>window.EPISODE=${c.ep};window.COVER=${JSON.stringify({ ep: c.ep, title: c.title, en: c.en })};</script>
<script src="js/engine.js"></script><script src="js/cover.js"></script></body></html>`;
let cur = null;
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (u === "/cover.html") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(page_(cur)); }
  const f = path.join(KIT, u); if (!f.startsWith(KIT) || !existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const b = await chromium.launch();
for (const c of list) {
  cur = c; const page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on("pageerror", (e) => { console.error(e.message); process.exit(1); });
  await page.goto(`http://127.0.0.1:${server.address().port}/cover.html`);
  await page.evaluate(async () => { await window.setup({ total: 1, scenes: [], lines: [], env: [] }); await window.drawCover(); });
  const slug = c.folder || `seed-${String(c.ep).padStart(2, "0")}-${(c.en || "myth").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  const f = path.join(OUT, `${slug}-cover.png`);
  await page.locator("canvas").screenshot({ path: f }); await page.close(); console.log(f);
}
await b.close(); server.close();
