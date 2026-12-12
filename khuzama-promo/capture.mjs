// Captures the real khuzama.cc / store.khuzama.cc screens (iPhone 13, 2x) used inside the video's phone mockups,
// plus the on-screen rectangles of every button the animated finger taps. Output: assets/shots/*.jpg + shots.json
import { chromium, devices } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const dir = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(dir, "assets/shots"); mkdirSync(OUT, { recursive: true });
const meta = {};
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 2 });
await ctx.addInitScript(() => { try { sessionStorage.setItem("kz_ins_no", "1"); } catch {} });
const p = await ctx.newPage();
const settle = (ms = 900) => p.waitForTimeout(ms);
async function clean() {
  await p.addStyleTag({ content: `.rv,.rv-x,.rv-z,.cascade,.cascade>*{opacity:1!important;transform:none!important;transition:none!important}
    #kz-ins{display:none!important}` });
  await p.evaluate(() => { for (const e of document.querySelectorAll("a[href*='wa.me'],.fab")) { const s = getComputedStyle(e); if (s.position === "fixed") e.style.display = "none"; } });
}
async function shot(name, rects = {}) {
  await settle(700);
  await p.screenshot({ path: path.join(OUT, name + ".jpg"), type: "jpeg", quality: 90 });
  const r = {};
  for (const [k, sel] of Object.entries(rects)) {
    const bb = await p.locator(sel).first().boundingBox();
    if (bb) r[k] = [bb.x, bb.y, bb.width, bb.height].map((v) => Math.round(v));
  }
  meta[name] = r; console.log(name, JSON.stringify(r));
}
const scrollTo = (sel, off = 0) => p.evaluate(([s, o]) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY - o); }, [sel, off]);

// ---------- home
await p.goto("https://khuzama.cc/", { waitUntil: "networkidle" }); await settle(1500); await clean();
await shot("h_hero", { navStore: "a.head-cta", donate: "a.btn-primary.pulse" });
// full page for the scrolling tour
const secs = await p.evaluate(() => Object.fromEntries(["overview", "about", "domains", "projects", "numbers", "initiatives", "stories", "donate"].map((id) => {
  const e = document.getElementById(id); return [id, [Math.round(e.getBoundingClientRect().top + scrollY), e.offsetHeight]]; })));
meta.sections = secs; console.log(secs);
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
await settle(800);
await p.screenshot({ path: path.join(OUT, "h_full.jpg"), type: "jpeg", quality: 85, fullPage: true });
await scrollTo("#donate", 0); await shot("h_don");
await scrollTo("#donate .copy-btn", 260); await shot("h_sham", { copy: "#donate .copy-btn", num: "#donate .copy-btn >> xpath=.." });
await p.locator("#donate .copy-btn").first().click().catch(() => {}); await shot("h_sham_copied", { copy: "#donate .copy-btn" });
await scrollTo("#donate .br", 420); await shot("h_codes", { zakat: "#donate .br >> nth=0", sadaqa: "#donate .br >> nth=1", kafala: "#donate .br >> nth=2" });
await p.locator("#donate .br").first().click().catch(() => {}); await shot("h_codes_sel", { zakat: "#donate .br >> nth=0" });
await scrollTo("#donate a.save", 560); await shot("h_qr");

// ---------- store
await p.goto("https://store.khuzama.cc/", { waitUntil: "networkidle" }); await settle(1500); await clean();
await shot("s_hero");
const cards = p.locator("#grid .pcard");
const n = await cards.count(); meta.products = [];
for (let i = 0; i < n; i++) {
  const c = cards.nth(i); await c.scrollIntoViewIfNeeded(); await settle(250);
  await c.screenshot({ path: path.join(OUT, `card${i}.jpg`), type: "jpeg", quality: 90 });
  meta.products.push(await c.evaluate((e) => ({ name: e.querySelector("h3,.pname,a")?.textContent.trim(), price: (e.textContent.match(/[\d,]+(?=\s*ل\.س)/) || [""])[0] })));
}
await p.evaluate(() => scrollTo(0, 0)); await settle(400);
await p.evaluate(() => { const c = document.querySelectorAll("#grid .pcard")[7]; scrollTo(0, c.getBoundingClientRect().top + scrollY - 70); });
await shot("s_grid", { add7: "#grid .pcard >> nth=7 >> button.add", add8: "#grid .pcard >> nth=8 >> button.add", cart: "header button, .cart-btn" });
await cards.nth(7).locator("button.add").click(); await shot("s_add1", { add8: "#grid .pcard >> nth=8 >> button.add" });
await cards.nth(8).locator("button.add").click(); await settle(400); await shot("s_add2", { view: "text=عرض السلة" });
await p.getByText("عرض السلة").first().click(); await shot("s_cart", { send: "text=أرسل الطلب عبر واتساب" });

// ---------- desktop views for the laptop
const d = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.334 });
await d.addInitScript(() => { try { sessionStorage.setItem("kz_ins_no", "1"); } catch {} });
const dp = await d.newPage();
await dp.goto("https://khuzama.cc/", { waitUntil: "networkidle" }); await dp.waitForTimeout(1800);
await dp.screenshot({ path: path.join(OUT, "d_home.jpg"), type: "jpeg", quality: 90 });
await dp.goto("https://store.khuzama.cc/", { waitUntil: "networkidle" }); await dp.waitForTimeout(1800);
await dp.screenshot({ path: path.join(OUT, "d_store.jpg"), type: "jpeg", quality: 90 });
writeFileSync(path.join(dir, "assets/shots.json"), JSON.stringify(meta, null, 1));
await b.close();
