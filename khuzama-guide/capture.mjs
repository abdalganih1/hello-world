// Retakes the guide's phone screenshots (iPhone 13 viewport 390×664 at 2x) and prints the button rectangles for R in index.html.
// Donate screens come from HOME (the preview until the Sham Cash code is live), store screens from the live store.
//   HOME=https://khuzama-edge-preview.abdalganih1.workers.dev node capture.mjs
import { chromium, devices } from "/opt/node22/lib/node_modules/playwright/index.mjs";
import path from "node:path"; import { fileURLToPath } from "node:url";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "public/img");
const HOME = process.env.HOME_URL || process.env.HOME_SITE || "https://khuzama-edge-preview.abdalganih1.workers.dev";
const STORE = "https://store.khuzama.cc";
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 2, permissions: ["clipboard-read", "clipboard-write"] });
await ctx.addInitScript(() => { try { sessionStorage.setItem("kz_ins_no", "1"); } catch {} });
const p = await ctx.newPage();
const R = {};
const settle = (ms = 800) => p.waitForTimeout(ms);
async function clean() {
  await p.addStyleTag({ content: `.rv,.rv-x,.rv-z,.cascade,.cascade>*{opacity:1!important;transform:none!important;transition:none!important}#kz-ins{display:none!important}html,body{scroll-behavior:auto!important}` });
  await p.evaluate(() => { for (const e of document.querySelectorAll("a[href*='wa.me'],.fab")) if (getComputedStyle(e).position === "fixed") e.style.display = "none"; });
}
async function rect(k, sel, pad = 0) { const bb = await p.locator(sel).first().boundingBox(); if (bb) R[k] = [bb.x - pad, bb.y - pad, bb.width + 2 * pad, bb.height + 2 * pad].map(Math.round); }
async function shot(name) { await settle(700); await p.screenshot({ path: path.join(OUT, name + ".jpg"), type: "jpeg", quality: 90 }); console.log("shot", name); }
const scrollTo = (sel, off) => p.evaluate(([s, o]) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY - o); }, [sel, off]);

// ---------- donate (home)
await p.goto(HOME + "/", { waitUntil: "networkidle" }); await settle(1500); await clean();
await scrollTo("#donate .copy-btn", 260);
await rect("copy", "#donate .copy-btn"); await rect("bank", "#donate .method >> nth=1", 2);
await shot("h_sham");
await p.locator("#donate .copy-btn").first().click(); await settle(300);
console.log("clipboard:", await p.evaluate(() => navigator.clipboard.readText()));
await rect("toast1", "#toast", 2); await shot("h_sham_copied");
await settle(2600);
await scrollTo("#donate .br", 420);
await rect("tiles", "#donate .branches", 4); await rect("zakat", "#donate .br >> nth=0", 2);
await shot("h_codes");
await p.locator("#donate .br").first().click(); await settle(300);
await rect("toast2", "#toast", 2); await shot("h_codes_sel");
await settle(2600);
await scrollTo("#donate a.save", 560); await rect("qr", "#donate figure.qr img, #donate figure.qr", 4); await shot("h_qr");

// ---------- store (live)
await p.goto(STORE + "/", { waitUntil: "networkidle" }); await settle(1500); await clean();
const cards = p.locator("#grid .pcard"); const n = await cards.count();
for (let i = 0; i < n; i++) { const c = cards.nth(i); await c.scrollIntoViewIfNeeded(); await settle(200); await c.screenshot({ path: path.join(OUT, `card${i}.jpg`), type: "jpeg", quality: 90 }); }
await p.evaluate(() => scrollTo(0, 0)); await settle(400);
await p.evaluate(() => { const c = document.querySelectorAll("#grid .pcard")[7]; scrollTo(0, c.getBoundingClientRect().top + scrollY - 70); });
await rect("add7", "#grid .pcard >> nth=7 >> button.add"); await rect("order1", "#grid .pcard >> nth=7 >> text=اطلب", 2);
await shot("s_grid");
await cards.nth(7).locator("button.add").click(); await settle(500); await rect("bar1", "#bar", 2); await shot("s_add1");
await cards.nth(8).locator("button.add").click(); await settle(600); await rect("fist", "#grid .pcard >> nth=8 >> button.add"); await rect("view", "text=عرض السلة", 2); await shot("s_add2");
await p.getByText("عرض السلة").first().click(); await settle(600);
await rect("qty", "#basket .stepper >> nth=0", 2); await rect("total", "#basket >> text=المجموع >> xpath=..", 2); await rect("send", "text=أرسل الطلب عبر واتساب", 2);
await shot("s_cart");
console.log("RECTS " + JSON.stringify(R));
await b.close();
