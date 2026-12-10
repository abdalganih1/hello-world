// Sliding Window reel (خوارزموسفير #12). Hook: a year of sales, the best week: re-add every week, or a far smarter trick.
// Lines: 0 hook · 1 the name · 2 simplified: 8 days, best 3 in a row · 3 a window on the first 3, add them (13) ·
// 4 slide it one day without re-adding · 5 subtract the day that left, add the day that came in: two operations ·
// 6 on to the end, remembering the biggest · 7 best: 19 (days 5-7) · 8 however wide the window, two operations a step ·
// 9 health apps' 7-day average and the stock market's moving average · 10 teaser + follow
// Days run right-to-left (Arabic reading order): day 1 on the right, the window slides left.
"use strict";
window.EPISODE = 12; // خوارزموسفير #12
const fmt = (n) => Math.round(n).toLocaleString("en-US");
function line(pts, col, lw, a, dash) { if (a <= 0 || pts.length < 2) return; A(a); ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function numLabel(num, lab, x, y, o = {}) { const { ns = 54, ls = 40, nc = C.navy, lc = C.navy, a = 1 } = o, nw = measure(num, ns, 900, "mono"), lw = measure(lab, ls), g = 18, tot = nw + g + lw;
  T(num, x + tot / 2 - nw / 2, y + 2, { size: ns, fam: "mono", color: nc, a }); T(lab, x - tot / 2 + lw / 2, y, { size: ls, color: lc, a }); }
function row(x, y, w, lab, num, col, a, o = {}) { T(lab, x + w / 2 - 30, y, { size: o.ls || 38, color: col, align: "right", a }); T(num, x - w / 2 + 30, y + 2, { size: o.ns || 44, fam: "mono", color: col, align: "left", a }); }

// ---------- hook: a year of daily sales (365 thin bars); a 7-day window hops and re-adds (red), then glides (teal)
const YR = Array.from({ length: 365 }, (_, i) => 0.45 + 0.25 * Math.sin(i / 58) + 0.18 * Math.sin(i / 9 + 1) + 0.22 * rnd(i * 3 + 1));
const HX0 = 60, HBW = 960 / 365, HBASE = 1010, HMAX = 380;
const tRe = () => SG(0, 2) - 0.05, tSm = () => SG(0, 3) - 0.05;
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(1) - 0.25, 0.35); if (ha <= 0) return; const grow = eo(P(t, -0.4, 0.9));
  fillRR(40, 560, 1000, 500, 30, "#ffffff", ha * 0.9, 18);
  // window position (in days, from the right): hops while re-adding, glides with the trick
  const hop = t >= tRe() && t < tSm() ? Math.floor((t - tRe()) * 7) * 9 : 0, glide = t >= tSm() ? (t - tSm()) * 70 : 0, wd = t < tSm() ? hop % 300 : (Math.floor((tSm() - tRe()) * 7) * 9) % 300 + glide;
  const w0 = Math.min(358, Math.max(0, Math.round(wd))) , act = t >= tRe() - 0.2;
  for (let i = 0; i < 365; i++) { const x = HX0 + 960 - (i + 1) * HBW, h = YR[i] * HMAX * grow, inW = act && i >= w0 && i < w0 + 7; fillRR(x, HBASE - h, HBW - 0.7, h, 0, inW ? (t < tSm() ? C.red : C.teal) : hexA(C.teal2, 0.55), ha); }
  seg(60, HBASE + 2, 1020, HBASE + 2, C.line, 3, ha); T("365 يوم", 540, HBASE + 34, { size: 30, color: C.mut, a: ha });
  if (act) { const xr = HX0 + 960 - w0 * HBW, xl = xr - 7 * HBW, col = t < tSm() ? C.red : C.teal; halo((xl + xr) / 2, 760, 110, hexA(col, 0.25), ha); strokeRR(xl - 6, 600, xr - xl + 12, HBASE - 590, 8, col, 4, ha);
    withT((xl + xr) / 2, 590, 1, 1, 0, () => { fillRR(-62, -30, 124, 50, 25, col, ha, 6); T("7 أيام", 0, -4, { size: 26, color: "#fff", a: ha }); });
    if (t < tSm()) { const f = (t - tRe()) * 7 % 1; for (let k = 0; k < 6; k++) T("+", (xl + xr) / 2 + (k - 2.5) * 18, 660 + k * 26, { size: 34, fam: "mono", color: C.red, a: ha * (f < 0.6 ? 1 : 0.3) }); }
    else { T("➖", xr + 26, 700, { size: 30, a: ha * 0.9 }); T("➕", xl - 26, 700, { size: 30, a: ha * 0.9 }); } }
  // counters: re-adding every week vs sliding
  const r = pop(t, tRe(), 0.45); if (r > 0) withT(540, 1170, r, r, 0, () => { const q = ha * clamp(r * 2); fillRR(-380, -56, 760, 112, 56, C.redSoft, q, 12); strokeRR(-380, -56, 760, 112, 56, hexA(C.red, 0.5), 3, q); row(0, 0, 760, "🐢 من جديد كل مرة", fmt(2154 * eo(P(t, tRe(), 1.6))), C.red, q); });
  const s = pop(t, tSm(), 0.45); if (s > 0) withT(540, 1310, s, s, 0, () => { const q = ha * clamp(s * 2); fillRR(-380, -56, 760, 112, 56, C.tealSoft, q, 12); strokeRR(-380, -56, 760, 112, 56, C.teal, 3, q); row(0, 0, 760, "⚡ النافذة المنزلقة", fmt(722 * eo(P(t, tSm(), 1.2))), C.teal, q); });
  KR(t < tRe() ? "surprised" : t < tSm() ? "sad" : "happy", 905, 1800, 310, { a: ha });
};
// ---------- the name card
SCENES.answer = (t) => {
  const s0 = L0(1) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const tc = AT(1, "Sliding") - 0.15, k = lerp(0.8, 1, back(P(t, tc, 0.45), 1.5)), q = clamp(P(t, tc, 0.2) * 2);
  withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-390, -125, 780, 250, 54, C.navy, q, 36); const sl = Math.sin(t * 2.2) * 40;
    strokeRR(-330 + sl, -100, 120, 120, 18, C.teal, 6, q * 0.9); T("Sliding Window", 60, -12, { size: 62, fam: "mono", color: "#fff", a: q }); T("🪟", -270 + sl, -40, { size: 56, a: q });
    T("النافذة المنزلقة", 60, 66, { size: 38, color: "#9fe8e2", a: q * clamp(P(t, AT(1, "أي"), 0.3)) }); });
  sparkle(540, 780, tc + 0.05, { n: 34, r: 420 });
  const p = pop(t, AT(1, "المنزلقه", "المنزلقة") - 0.1, 0.45); withT(540, 1075, p * ex, p * ex, 0, () => { fillRR(-320, -54, 640, 108, 54, C.teal, clamp(p * 2), 16); T("➖ يلي طلع  ·  ➕ يلي فات", 0, 4, { size: 44, color: "#fff", a: clamp(p * 2) }); });
};

// ---------- the chart: 8 days, a 3-day window sliding left, the running sum, the best so far
const V = [4, 2, 7, 1, 6, 8, 5, 3], BX = (i) => 939 - 114 * i, BW2 = 90, BASE = 1060, UH = 52, SUMS = [13, 10, 14, 15, 19, 16];
const cA = (t) => P(t, L0(2) - 0.2, 0.3) * (1 - P(t, L0(9) - 0.3, 0.35));
let TM = null;
function times() { const s6 = L0(6) + 0.15, d6 = (L1(6) - 0.35 - s6) / 4;
  return { win: AT(3, "نافذة") - 0.1, sum0: AT(3, "ونجمعها") - 0.1, mv: [AT(4, "نحركها") - 0.1, s6, s6 + d6, s6 + 2 * d6, s6 + 3 * d6], out1: AT(5, "نطرح") - 0.1, in1: AT(5, "ونضيف") - 0.1, best: L0(7) - 0.05 }; }
const tm = () => TM || (TM = times());
function winPos(t) { const m = tm(); let p = 0; m.mv.forEach((x) => (p += eio(P(t, x, 0.5)))); if (t >= m.best) p = lerp(p, 4, eio(P(t, m.best, 0.6))); return p; }
const curStep = (t) => { const m = tm(); let k = 0; m.mv.forEach((x, i) => { if (t >= x) k = i + 1; }); return k; };
SCENES.chart = (t) => { const a = cA(t); if (a <= 0) return; const m = tm(), dim = 1 - 0.55 * win(t, L0(8) - 0.1, L0(9) - 0.3, 0.3), best7 = t >= m.best;
  fillRR(70, 560, 940, 560, 34, "#ffffff", a * 0.9, 18);
  const wp = winPos(t), wa = pop(t, m.win, 0.45), k = curStep(t);
  V.forEach((v, i) => { const x = BX(i), u = eo(P(t, L0(2) + 0.05 + i * 0.08, 0.45)), h = v * UH * u, inW = wa > 0 && i >= Math.round(wp) && i < Math.round(wp) + 3 && Math.abs(wp - Math.round(wp)) < 0.2;
    const out = k >= 1 && i === k - 1, inn = k >= 1 && i === k + 2, flOut = out ? imp(t, k === 1 ? m.out1 : m.mv[k - 1] + 0.15, 0.7) : 0, flIn = inn ? imp(t, k === 1 ? m.in1 : m.mv[k - 1] + 0.3, 0.7) : 0;
    const gold = best7 && i >= 4 && i <= 6, col = gold ? C.gold : flOut > 0.05 ? C.red : flIn > 0.05 ? C.teal : inW ? C.teal : hexA(C.teal2, 0.45);
    fillRR(x - BW2 / 2, BASE - h, BW2, h, 14, col, a * dim); T(String(v), x, BASE - h - 30, { size: 44, fam: "mono", color: gold ? "#c98a10" : C.navy, a: a * u * dim }); T(String(i + 1), x, BASE + 34, { size: 28, fam: "mono", color: C.mut, a: a * u * dim });
    if (flOut > 0) T(`−${v}`, x, BASE - h - 80 - 60 * (1 - flOut), { size: 44, fam: "mono", color: C.red, a: a * flOut });
    if (flIn > 0) T(`+${v}`, x, BASE - h - 80 - 60 * (1 - flIn), { size: 44, fam: "mono", color: C.teal, a: a * flIn }); });
  // the window
  if (wa > 0) { const xr = BX(wp) + 57, xl = BX(wp + 2) - 57; withT((xl + xr) / 2, (590 + BASE + 50) / 2, wa, wa, 0, () => { const w = xr - xl, h = BASE + 50 - 590; fillRR(-w / 2, -h / 2, w, h, 26, hexA(best7 ? C.gold : C.teal, 0.12), a * dim); strokeRR(-w / 2, -h / 2, w, h, 26, best7 ? C.gold : C.teal, 6, a * dim); });
    T("🪟", xr - 30, 616, { size: 40, a: a * dim * clamp(wa * 2) }); }
  if (best7) sparkle(BX(5), 700, m.best + 0.3, { n: 34, r: 320 });
  // the running sum
  const ea = a * (1 - P(t, L0(8) - 0.2, 0.3)); if (ea > 0) { const ex = (s, cols) => { const ps = s.split("|"), ws = ps.map((p) => measure(p, 72, 900, "mono")), tot = ws.reduce((p, q) => p + q, 0); let x = 540 - tot / 2; ps.forEach((p, j) => { T(p, x + ws[j] / 2, 1190, { size: 72, fam: "mono", color: cols[j] || C.navy, a: ea }); x += ws[j]; }); };
    if (best7) ex("6 + 8 + 5 = |19", [C.navy, C.gold]);
    else if (k === 0 && t >= m.sum0) ex("4 + 2 + 7 = |13", [C.navy, C.teal]);
    else if (k === 1) { const g = win(t, AT(4, "نعيد") - 0.2, m.out1 - 0.05, 0.15); if (g > 0) { T("2 + 7 + 1", 540, 1190, { size: 72, fam: "mono", color: C.mut, a: ea * g }); seg(380, 1190, 700, 1190, C.red, 8, ea * g); T("✗", 750, 1190, { size: 60, color: C.red, a: ea * g }); }
      if (t >= m.out1) ex(t < m.in1 ? "13 |− 4" : "13 |− 4 |+ 1 = |10", [C.navy, C.red, C.teal, C.navy]); }
    else if (k >= 2) { const prev = SUMS[k - 1], o = V[k - 1], n = V[k + 2], s = SUMS[k]; ex(`${prev} |− ${o} |+ ${n} = |${s}`, [C.navy, C.red, C.teal, s === 19 ? C.gold : C.navy]); } }
  // the best so far
  const bb = pop(t, m.sum0 + 0.3, 0.45) * (1 - P(t, L0(8) - 0.2, 0.3)); if (bb > 0) { let best = 13; for (let j = 1; j <= k; j++) best = Math.max(best, SUMS[j]); const up = [2, 3, 4].map((j) => imp(t, m.mv[j - 1] + 0.3, 0.5)).reduce((p, q) => p + q, 0) + imp(t, m.best, 0.6);
    withT(660, 1330, bb * (1 + 0.15 * up), bb * (1 + 0.15 * up), 0, () => { fillRR(-190, -48, 380, 96, 48, best === 19 && t >= m.best ? C.gold : C.navy, a * clamp(bb * 2), 12); numLabel(String(best), "🏆 الأفضل:", 0, 0, { ns: 52, ls: 38, nc: "#fff", lc: "#fff", a: a * clamp(bb * 2) }); }); }
  compare(t, a); };
// ---------- line 8: however wide the window, a step costs two
function compare(t, a) { const k = pop(t, L0(8) - 0.1, 0.45) * (1 - P(t, L0(9) - 0.35, 0.3)); if (k <= 0) return; const t0 = AT(8, "كبرت") - 0.1;
  withT(660, 1300, k, k, 0, () => { const q = a * clamp(k * 2); fillRR(-330, -150, 660, 300, 36, "#ffffff", q, 18); strokeRR(-330, -150, 660, 300, 36, C.line, 3, q);
    T("النافذة", 250, -104, { size: 30, color: C.mut, a: q }); T("🐢 من جديد", 40, -104, { size: 30, color: C.red, a: q }); T("⚡ منزلقة", -220, -104, { size: 30, color: C.teal, a: q }); seg(-300, -76, 300, -76, C.line, 3, q);
    [7, 30, 100].forEach((w, i) => { const r = pop(t, t0 + i * 0.55, 0.4); if (r <= 0) return; const y = -30 + i * 64, rq = q * clamp(r * 2);
      T(`${w} يوم`, 250, y, { size: 34, color: C.navy, a: rq }); T(String(w), 40, y + 2, { size: 42, fam: "mono", color: C.red, a: rq }); withT(-220, y + 2, 1 + 0.2 * imp(t, t0 + i * 0.55 + 0.2, 0.4), 1 + 0.2 * imp(t, t0 + i * 0.55 + 0.2, 0.4), 0, () => T("2", 0, 0, { size: 46, fam: "mono", color: C.teal, a: rq })); }); }); }

// ---------- line 9: where it lives: a health app's 7-day average, a stock chart's moving average
const PR = (() => { const a = []; let v = 50; for (let i = 0; i < 60; i++) { v += (rnd(i * 7 + 3) - 0.47) * 9; a.push(v); } return a; })();
SCENES.uses = (t) => {
  const s0 = L0(9) - 0.25, s1 = SCN.teaser.t0 - 0.15; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  // health card
  const e1 = pop(t, L0(9) - 0.1, 0.5); if (e1 > 0) withT(540, 700, e1, e1, 0, () => { const q = a * clamp(e1 * 2); fillRR(-440, -150, 880, 300, 40, "#ffffff", q, 24); strokeRR(-440, -150, 880, 300, 40, C.line, 3, q);
    T("⌚ خطواتك", 380, -105, { size: 36, color: C.navy, align: "right", a: q });
    const wpos = ((t - L0(9)) * 2.2) % 8; for (let i = 0; i < 14; i++) { const x = 380 - i * 56, h = 40 + 110 * (0.5 + 0.5 * Math.sin(i * 1.7) * rnd(i + 4) + 0.3 * rnd(i)), inW = i >= Math.floor(wpos) && i < Math.floor(wpos) + 7;
      fillRR(x - 20, 120 - h, 40, h, 8, inW ? C.teal : hexA(C.teal2, 0.3), q); }
    const wx0 = 380 - Math.floor(wpos) * 56 + 30, wx1 = 380 - (Math.floor(wpos) + 6) * 56 - 30; strokeRR(wx1, -60, wx0 - wx1, 190, 16, C.teal, 4, q);
    withT(-250, -100, 1, 1, 0, () => { fillRR(-160, -32, 320, 64, 32, C.tealSoft, q); numLabel("8,432", "متوسط 7 أيام", 0, 0, { ns: 30, ls: 26, nc: C.teal, lc: C.teal, a: q }); }); });
  // stock card with the moving average drawn in
  const e2 = pop(t, AT(9, "وترسم") - 0.2, 0.5); if (e2 > 0) withT(540, 1100, e2, e2, 0, () => { const q = a * clamp(e2 * 2); fillRR(-440, -170, 880, 340, 40, C.navy, q, 24);
    T("📈 البورصة", 380, -125, { size: 36, color: "#fff", align: "right", a: q }); T("MA 7", -380, -125, { size: 32, fam: "mono", color: C.teal, align: "left", a: q });
    const xs = (i) => -400 + i * (800 / 59), ys = (v) => 120 - (v - 20) * 3.2, pts = PR.map((v, i) => [xs(i), ys(v)]); line(pts, "#8fb3d9", 4, q);
    const ma = []; for (let i = 6; i < 60; i++) { let s = 0; for (let j = i - 6; j <= i; j++) s += PR[j]; ma.push([xs(i), ys(s / 7)]); } const u = eio(P(t, AT(9, "وترسم"), 2.0)), n = Math.max(2, Math.floor(ma.length * u)); line(ma.slice(0, n), C.teal, 8, q);
    const hx = ma[n - 1]; if (u < 1) { strokeRR(hx[0] - 7 * (800 / 59), -90, 7 * (800 / 59), 220, 10, hexA(C.gold, 0.9), 3, q); circle(hx[0], hx[1], 10, C.gold, q); } });
  const ch = pop(t, AT(9, "المتحرك") - 0.1, 0.45); if (ch > 0) withT(640, 1380, ch, ch, 0, () => { fillRR(-300, -48, 600, 96, 48, C.teal, a * clamp(ch * 2), 12); T("نفس النافذة المنزلقة 🪟", 0, 4, { size: 40, color: "#fff", a: a * clamp(ch * 2) }); });
};
// ---------- teaser: "?" -> «في الريل القادم» -> follow card
SCENES.teaser = (t) => {
  const XO = 1 - eio(P(t, -0.2 + AT(10, "تابع") - 0.25, 0.35));
  const s0 = SCN.teaser.t0; if (t < s0 - 0.1) return; const e = eo(P(t, s0, 0.5)); KR("wink", 540, 1720 + (1 - e) * 600, 700, { bob: 0.6 });
  const rv = AT(10, "Reel"), q = pop(t, s0 + 0.05, 0.45), wob = Math.sin(t * 9) * 0.06 * win(t, s0 + 0.4, rv, 0.15);
  for (let k = 0; k < 2; k++) { const u = ((t - s0) * 1.3 + k / 2) % 1; ring(540, 680 - 140 * (1 - XO), 130 + u * 110, hexA(C.teal, 0.5), 6 * (1 - u), (1 - u) * clamp(q) * XO); }
  withT(540, 680 - 140 * (1 - XO), q * XO, q * XO, wob, () => { circle(0, 0, 130, C.navy, clamp(q * 2), 30); T("؟", 0, 12, { size: 170, color: "#fff", a: clamp(q * 2) }); });
  const p = pop(t, rv + 0.1, 0.5); withT(540, 900 - 160 * (1 - XO), p * XO, p * XO, 0, () => T("في الريل القادم 👀", 0, 0, { size: 84, color: C.teal, a: clamp(p * 2) * XO }));
  followOutro(t, 10);
};
// ---------- host on the left
const HOSTX = 170, HOSTY = 1790, HOSTH = 380;
function hostPose(t) { const m = tm();
  const seq = [[SCN.chart.t0 + 0.1, "walking"], [SCN.chart.t0 + 1.8, "front"], [L0(3), "presenting"], [L0(4), "thinking"], [L0(5), "studying"], [L0(6), "working"], [m.best, "celebrating"], [m.best + 1.3, "happy"], [L0(8), "idea"], [L0(9), "hero"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.chart.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "answer", "chart", "uses", "teaser", "khwarizmo"];

window.collectSfx = () => {
  const m = tm(), e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); for (let x = tRe(); x < tSm(); x += 1 / 7) ev(x, "no", 0); ev(tSm(), "swish", 2); ev(tSm() + 0.1, "found", 4); ev(tSm() + 1.2, "pop", 2);
  const tc = AT(1, "Sliding") - 0.15; ev(tc - 0.05, "flip", 1); ev(tc + 0.05, "found", 9); ev(AT(1, "المنزلقه", "المنزلقة") - 0.1, "pop");
  V.forEach((v, i) => ev(L0(2) + 0.05 + i * 0.08, "tick", i)); ev(m.win, "card"); ev(m.sum0, "pop", 2); ev(m.sum0 + 0.3, "pop", 3);
  m.mv.forEach((x, i) => { ev(x, "swish", i); if (i) { ev(x + 0.15, "no", 1); ev(x + 0.3, "tick", 4); } }); ev(AT(4, "نعيد") - 0.2, "no", 2); ev(m.out1, "no", 1); ev(m.in1, "pop", 2);
  ev(m.best, "found", 9); ev(m.best + 0.1, "rise", 2);
  ev(L0(8) - 0.1, "card"); [0, 1, 2].forEach((i) => ev(AT(8, "كبرت") - 0.1 + i * 0.55, "pop", i));
  ev(L0(9) - 0.1, "card"); ev(AT(9, "وترسم") - 0.2, "card", 1); ev(AT(9, "وترسم"), "rise", 1); ev(AT(9, "المتحرك") - 0.1, "pop", 3);
  ev(SCN.teaser.t0 + 0.05, "pop"); ev(AT(10, "Reel") + 0.1, "pop", 1); { const tf = AT(10, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(10, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
  TL.scenes.slice(1).forEach((s) => ev(s.t0, "swish", 9));
  return { total: TL.total, scenes: TL.scenes, events: e.sort((a, b) => a.t - b.t) };
};
// ---------- outro: «تابع تكنو إنجاز» as an Instagram-style profile card that gets followed on the beat
// card springs in on «تابع», a finger taps the button on «إنجاز», the button morphs to «تمت المتابعة ✓», hearts rise.
function followOutro(t, L) {
  const tf = AT(L, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(L, "إنجاز") + 0.05); if (t < tf) return;
  const CX = 540, CY0 = 520, CW = 760, CH = 480, AY = 625, AR = 84, BY = 912, BW = 470, BH = 100;
  const ci = back(P(t, tf, 0.6), 1.5), ca = clamp(P(t, tf, 0.25) * 1.6);
  ctx.save(); ctx.translate(CX, CY0 + CH / 2 + (1 - ci) * 90); ctx.scale(lerp(0.72, 1, ci), lerp(0.72, 1, ci)); ctx.translate(-CX, -(CY0 + CH / 2));
  // the card: white glass, soft shadow, thin teal top line
  fillRR(CX - CW / 2, CY0, CW, CH, 52, "#ffffff", ca * 0.97, 44); strokeRR(CX - CW / 2, CY0, CW, CH, 52, hexA(C.teal, 0.25), 3, ca);
  // avatar: خوارزمو close-up in a circle, wrapped in a spinning teal->navy gradient ring (glows on the follow)
  const ai = pop(t, tf + 0.12, 0.5), fl = imp(t, tt + 0.02, 0.9);
  if (ai > 0) { ctx.save(); ctx.translate(CX, AY); ctx.scale(ai, ai);
    const g = ctx.createConicGradient(t * 2.4, 0, 0); g.addColorStop(0, C.teal); g.addColorStop(0.35, "#7fe8e1"); g.addColorStop(0.65, C.navy); g.addColorStop(1, C.teal);
    A(clamp(ai * 2)); ctx.beginPath(); ctx.arc(0, 0, AR + 14, 0, 6.2832); ctx.strokeStyle = g; ctx.lineWidth = 10 + 6 * fl; ctx.shadowColor = C.teal; ctx.shadowBlur = 30 * fl; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(0, 0, AR + 5, 0, 6.2832); ctx.fillStyle = "#fff"; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, AR, 0, 6.2832); ctx.clip(); const im = IMG.closeup;
    if (im) { const s = (AR * 2.9) / 721; ctx.drawImage(im, -335 * s, -405 * s, 721 * s, 778 * s); } ctx.restore(); ctx.restore(); }
  // name revealed right-to-left, then the verified badge pops
  const nr = eio(P(t, tf + 0.3, 0.45)); if (nr > 0) { ctx.save(); A(1); ctx.font = font(66, 900); const nw = ctx.measureText("تكنو إنجاز").width;
    ctx.beginPath(); ctx.rect(CX + 22 + nw / 2 + 24 - (nw + 48) * nr, AY + 70, (nw + 48) * nr, 140); ctx.clip(); T("تكنو إنجاز", CX + 22, AY + 142, { size: 66, color: C.navy }); ctx.restore();
    const bp = pop(t, tf + 0.62, 0.45); withT(CX + 22 - nw / 2 - 34, AY + 140, bp, bp, 0, () => { circle(0, 0, 21, C.teal, clamp(bp * 2)); T("✓", 0, 1, { size: 26, color: "#fff", a: clamp(bp * 2) }); }); }
  T("@techno_enjaz", CX, AY + 206, { size: 34, weight: 700, color: C.mut, fam: "mono", a: ca * clamp(P(t, tf + 0.5, 0.3)) });
  // the button: teal pill «تابع +» with a shimmer -> pressed -> white pill «تمت المتابعة ✓»
  const bi = pop(t, tf + 0.55, 0.5), m = eio(P(t, tt, 0.28)), pr = 1 - 0.09 * Math.sin(Math.PI * P(t, tt - 0.07, 0.3)) + 0.05 * imp(t, tt + 0.2, 0.4);
  if (bi > 0) withT(CX, BY, bi * pr, bi * pr, 0, () => {
    const a0 = clamp(bi * 2); fillRR(-BW / 2, -BH / 2, BW, BH, BH / 2, C.teal, a0 * (1 - m), 24);
    if (m < 1) { ctx.save(); rr(-BW / 2, -BH / 2, BW, BH, BH / 2); ctx.clip(); const sh = ((t - tf) * 0.9) % 1.3; if (sh < 1) { A(0.45 * (1 - m)); const gx = lerp(-BW / 2 - 100, BW / 2 + 100, sh), gr = ctx.createLinearGradient(gx - 70, 0, gx + 70, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gr; ctx.fillRect(gx - 70, -BH / 2, 140, BH); } ctx.restore(); }
    if (m > 0) { fillRR(-BW / 2, -BH / 2, BW, BH, BH / 2, "#ffffff", a0 * m); strokeRR(-BW / 2, -BH / 2, BW, BH, BH / 2, C.teal, 4, a0 * m); }
    const rp = P(t, tt, 0.55); if (rp > 0 && rp < 1) { ctx.save(); rr(-BW / 2, -BH / 2, BW, BH, BH / 2); ctx.clip(); circle(-40, 8, 40 + rp * 320, hexA(C.teal, 0.35), 1 - rp); ctx.restore(); }
    T("تابع +", 0, 3, { size: 50, color: "#fff", a: a0 * (1 - m) }); T("تمت المتابعة ✓", 0, 3, { size: 46, color: C.teal, a: a0 * m }); });
  ctx.restore();
  // the finger: a soft touch dot glides in and presses the button on «إنجاز»
  const fi = eio(P(t, tt - 0.55, 0.47)), fo = 1 - P(t, tt + 0.12, 0.3);
  if (fi > 0 && fo > 0) { const fx = lerp(800, CX - 40, fi), fy = lerp(1130, BY + 8, fi), ps = 1 - 0.25 * Math.sin(Math.PI * P(t, tt - 0.07, 0.25));
    circle(fx, fy, 40 * ps, hexA(C.navy, 0.32), fi * fo, 16); ring(fx, fy, 40 * ps, "#ffffff", 7, fi * fo); circle(fx, fy, 12 * ps, "#ffffff", 0.9 * fi * fo); }
  // the payoff: burst, ring, rising hearts
  if (t >= tt) { sparkle(CX, BY, tt, { n: 40, r: 470 }); const r = imp(t, tt, 0.7); ring(CX, BY, 60 + 380 * (1 - r), hexA(C.teal, 0.55), 8 * r + 1, r);
    for (let i = 0; i < 10; i++) { const d0 = tt + i * 0.05, u = (t - d0) / 1.4; if (u <= 0 || u >= 1) continue; const sd = i % 2 ? 1 : -1, x = CX + sd * (BW / 2 - 30 + eo(u) * (110 + 70 * rnd(i * 7 + 2))) + Math.sin(u * 6 + i) * 18, y = BY - 380 * eo(u) * (0.6 + 0.4 * rnd(i * 3 + 1));
      withT(x, y, 0.6 + 0.6 * pop(t, d0, 0.3), 0.6 + 0.6 * pop(t, d0, 0.3), Math.sin(u * 5 + i) * 0.25, () => T(i % 3 === 1 ? "🤍" : "💙", 0, 0, { size: 46, a: 1 - u * u })); } }
}
