// Home page as consecutive viewport screens (header hidden, counters finished) -> stacked into tiles for the scroll tour.
import { chromium, devices } from "playwright";
import { writeFileSync, readFileSync } from "node:fs";
const b = await chromium.launch();
const ctx = await b.newContext({ userAgent: devices["iPhone 13"].userAgent, viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, hasTouch: true, isMobile: false });
await ctx.addInitScript(() => { try { sessionStorage.setItem("kz_ins_no", "1"); } catch {} });
const p = await ctx.newPage();
await p.goto("https://khuzama.cc/", { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
await p.addStyleTag({ content: `#kz-ins{display:none!important}` });
const hdr = await p.evaluate(() => { const h = document.querySelector("header"); return Math.round(h.getBoundingClientRect().height); });
await p.screenshot({ path: "assets/shots/header.jpg", type: "jpeg", quality: 92, clip: { x: 0, y: 0, width: 390, height: hdr } });
await p.addStyleTag({ content: `header{visibility:hidden!important}` });
await p.evaluate(() => { for (const e of document.querySelectorAll("a[href*='wa.me'],.fab")) if (getComputedStyle(e).position === "fixed") e.style.display = "none"; });
const VH = 664, END = 11984 + 200; let i = 0;
for (let y = 0; y < END; y += VH) {
  await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(y === 0 ? 400 : 1300);
  const sw = await p.evaluate(() => document.documentElement.scrollWidth); if (sw > 390) console.log("overflow", y, sw);
  const real = await p.evaluate(() => scrollY); if (real !== y) console.log("scroll mismatch", y, real);
  await p.screenshot({ path: `assets/shots/v${String(i++).padStart(2, "0")}.jpg`, type: "jpeg", quality: 88 });
}
const m = JSON.parse(readFileSync("assets/shots.json")); m.tour = { n: i, vh: VH, header: hdr }; writeFileSync("assets/shots.json", JSON.stringify(m, null, 1));
console.log("screens", i, "header", hdr); await b.close();
