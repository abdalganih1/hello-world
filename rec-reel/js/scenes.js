// Recursion reel (خوارزموسفير #10). Hook: a function that calls itself; one small slip crashes the program with an error that
// carries the name of the most famous programmers' site.
// Lines: 0 hook · 1 the name (Recursion) · 2 a Russian doll, a smaller one inside · 3 smaller and smaller, the smallest does not open ·
// 4 the same problem, smaller · 5 counting: 1 + the count inside · 6 the smallest returns 1 and stops (base case) ·
// 7 the answers come back 1, 2, 3, 4 · 8 forget the base case: it calls itself forever · 9 memory fills: Stack Overflow, like the site ·
// 10 teaser + follow
"use strict";
window.EPISODE = 10; // خوارزموسفير #10
function line(pts, col, lw, a, dash) { if (a <= 0 || pts.length < 2) return; A(a); ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function pill(x, y, w, h, s, o = {}) { const { bg = "#ffffff", bd = C.line, col = C.navy, size = 36, a = 1, sh = 6, lw = 3, fam = "Cairo" } = o; if (a <= 0) return;
  fillRR(x - w / 2, y - h / 2, w, h, h / 2, bg, a, sh); if (bd) strokeRR(x - w / 2, y - h / 2, w, h, h / 2, bd, lw, a); T(s, x, y + 3, { size, color: col, a, fam }); }

// ---------- hook: a tunnel of frames, each one calling the next (f() inside f() inside f()…), zooming in forever; then it cracks
const TCX = 540, TCY = 900;
const tCrash = () => AT(0, "ينهار") - 0.1, tMyst = () => AT(0, "بخطأ") - 0.1;
function tunnel(t, a, o = {}) {
  const red = o.red || 0, ph = o.ph; for (let k = 0; k < 13; k++) { const S = 800 * Math.pow(0.8, k - ph); if (S < 18) break; const la = a * clamp((1000 - S) / 200);
    if (la <= 0) continue; const par = (k + Math.floor(o.base || 0)) % 2, col = red > 0 ? (par ? C.red : "#b8344a") : par ? C.teal : C.navy;
    fillRR(TCX - S / 2, TCY - S / 2, S, S, S * 0.08, par ? "#ffffff" : "#f2f8fb", la * 0.92); strokeRR(TCX - S / 2, TCY - S / 2, S, S, S * 0.08, col, Math.max(1.5, S * 0.008), la);
    T("f()", TCX - S / 2 + S * 0.1, TCY - S / 2 + S * 0.055, { size: Math.max(8, S * 0.05), fam: "mono", color: col, a: la * clamp(S / 80) }); }
  halo(TCX, TCY, 120, red > 0 ? "rgba(232,86,108,0.5)" : "rgba(31,181,181,0.45)", a);
}
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(1) - 0.25, 0.35); if (ha <= 0) return; const tc = tCrash(), sp = 0.9, ph = (Math.min(t, tc) * sp) % 1, base = Math.floor(Math.min(t, tc) * sp);
  const sh = Math.sin(t * 55) * 0.02 * imp(t, tc, 0.9), red = P(t, tc, 0.15);
  withT(TCX, TCY, 1 + 0.02 * imp(t, tc, 0.5), 1 + 0.02 * imp(t, tc, 0.5), sh, () => { ctx.translate(-TCX, -TCY); tunnel(t, ha, { ph, base: -base, red }); });
  // the crack: jagged lines out from the centre
  if (t >= tc) { const u = eo(P(t, tc, 0.3)); for (let i = 0; i < 7; i++) { const an = i * 0.9 + rnd(i) * 0.6, pts = [[TCX, TCY]]; let r = 0; while (r < 430) { r += 50 + rnd(i * 13 + r) * 40; const j = (rnd(i * 7 + r * 0.1) - 0.5) * 0.5; pts.push([TCX + Math.cos(an + j) * r * u, TCY + Math.sin(an + j) * r * u]); } line(pts, "#1d3557", 5, ha * 0.8); }
    const b = pop(t, tc + 0.02, 0.4); withT(TCX, TCY, b, b, 0, () => T("💥", 0, 0, { size: 150, a: ha * clamp(b * 2) })); sparkle(TCX, TCY, tc, { n: 36, r: 420 }); }
  // the mystery: an error message whose name is hidden
  const m = pop(t, tMyst(), 0.45); if (m > 0) withT(540, 1440, m, m, 0, () => { const q = ha * clamp(m * 2); fillRR(-330, -58, 660, 116, 30, C.navy, q, 20);
    T("Error:", -205, 2, { size: 44, fam: "mono", color: "#ff8fa3", a: q }); const sx = ((t - tMyst()) * 0.8) % 1.4;
    [[-60, 130], [140, 200]].forEach(([x, w]) => { fillRR(x - w / 2 + 40, -20, w, 40, 14, "#4a6a92", q); ctx.save(); rr(x - w / 2 + 40, -20, w, 40, 14); ctx.clip(); const gx = lerp(-400, 400, sx / 1.4); const g = ctx.createLinearGradient(gx - 60, 0, gx + 60, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); A(q); ctx.fillStyle = g; ctx.fillRect(-330, -20, 660, 40); ctx.restore(); });
    T("؟", 285, 6, { size: 60, color: C.gold, a: q }); });
  KR(t < tc ? "surprised" : t < tMyst() ? "angry" : "thinking", 905, 1800, 320, { a: ha });
};
// ---------- the name card: Recursion + the loop arrow, and a one-line definition in code
SCENES.answer = (t) => {
  const s0 = L0(1) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const tc = AT(1, "Recursion") - 0.15, k = lerp(0.8, 1, back(P(t, tc, 0.45), 1.5)), q = clamp(P(t, tc, 0.2) * 2);
  withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-360, -125, 720, 250, 54, C.navy, q, 36); withT(-250, 0, 1, 1, t * 2.2, () => T("🔁", 0, 0, { size: 110, a: q }));
    T("Recursion", 70, -10, { size: 84, fam: "mono", color: "#fff", a: q }); T("الاستدعاء الذاتي", 70, 66, { size: 36, color: "#9fe8e2", a: q * clamp(P(t, AT(1, "أي"), 0.3)) }); });
  sparkle(540, 780, tc + 0.05, { n: 34, r: 420 });
  const p = pop(t, AT(1, "الذاتي") - 0.1, 0.45); withT(540, 1075, p * ex, p * ex, 0, () => { fillRR(-300, -54, 600, 108, 54, C.teal, clamp(p * 2), 16); T("f() {  f()  }", 0, 4, { size: 50, fam: "mono", color: "#fff", a: clamp(p * 2) }); });
};

// ---------- Russian dolls, drawn in code; `lift` opens the top half
const DOLLS = [{ x: 843, h: 400, c: "#e8566c" }, { x: 580, h: 330, c: C.teal }, { x: 360, h: 265, c: C.teal2 }, { x: 177, h: 210, c: C.gold }], YB = 1060;
function dollShape(cx, yb, h) { const w = h * 0.62; ctx.beginPath(); ctx.ellipse(cx, yb - h * 0.34, w / 2, h * 0.34, 0, 0, 6.2832); ctx.moveTo(cx + w * 0.4, yb - h * 0.73); ctx.arc(cx, yb - h * 0.73, w * 0.4, 0, 6.2832); }
function dollBody(cx, yb, h, col, a) { const w = h * 0.62;
  ctx.save(); A(a); ctx.shadowColor = "rgba(29,53,87,0.2)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; dollShape(cx, yb, h); ctx.fillStyle = col; ctx.fill(); ctx.restore();
  ctx.save(); A(a); dollShape(cx, yb, h); ctx.clip(); const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, "rgba(255,255,255,0.28)"); g.addColorStop(0.4, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,0.12)"); ctx.fillStyle = g; ctx.fillRect(cx - w, yb - h - 10, w * 2, h + 20); ctx.restore();
  ctx.save(); A(a); ctx.beginPath(); ctx.ellipse(cx, yb - h * 0.29, w * 0.3, h * 0.21, 0, 0, 6.2832); ctx.fillStyle = "#fff6ec"; ctx.fill(); ctx.restore(); // apron
  for (let i = 0; i < 5; i++) { const an = i * 1.2566 - 1.57; circle(cx + Math.cos(an) * h * 0.045, yb - h * 0.3 + Math.sin(an) * h * 0.045, h * 0.032, col, a); } circle(cx, yb - h * 0.3, h * 0.03, C.gold, a);
  circle(cx, yb - h * 0.73, h * 0.155, "#ffe1cc", a); ctx.save(); A(a); ctx.beginPath(); ctx.arc(cx, yb - h * 0.75, h * 0.155, Math.PI * 1.08, Math.PI * 1.92); ctx.lineTo(cx, yb - h * 0.8); ctx.closePath(); ctx.fillStyle = "#6b3a2a"; ctx.fill(); ctx.restore(); // hair
  circle(cx - h * 0.05, yb - h * 0.725, h * 0.014, C.navy, a); circle(cx + h * 0.05, yb - h * 0.725, h * 0.014, C.navy, a); circle(cx - h * 0.085, yb - h * 0.69, h * 0.022, "rgba(232,86,108,0.45)", a); circle(cx + h * 0.085, yb - h * 0.69, h * 0.022, "rgba(232,86,108,0.45)", a);
  ring(cx, yb - h * 0.69, h * 0.03, "#c0394f", Math.max(2, h * 0.008), a, 0.4, 2.7);
  fillRR(cx - w * 0.47, yb - h * 0.47, w * 0.94, h * 0.022, h * 0.01, hexA(C.gold, 0.9), a); }
function doll(cx, yb, h, col, o = {}) { const { lift = 0, a = 1, jig = 0 } = o; if (a <= 0) return; const ys = yb - h * 0.46, w = h * 0.62;
  if (lift <= 0.001 && !jig) return dollBody(cx, yb, h, col, a);
  ctx.save(); ctx.beginPath(); ctx.rect(cx - w, ys, w * 2, h); ctx.clip(); dollBody(cx, yb, h, col, a); ctx.restore();
  ctx.save(); ctx.translate(cx - w / 2, ys); ctx.rotate(-lift * 0.22 + jig); ctx.translate(0, -lift * h * 0.42); ctx.translate(-(cx - w / 2), -ys); ctx.beginPath(); ctx.rect(cx - w, yb - h - 20, w * 2, h * 0.54 + 20 - 0.5); ctx.clip(); dollBody(cx, yb, h, col, a); ctx.restore(); }
const dA = (t) => P(t, L0(2) - 0.2, 0.3) * (1 - P(t, L0(8) - 0.3, 0.35));
let DT = null;
function dollTimes() { return { show: L0(2) - 0.05, open: [AT(2, "تفتحها") - 0.1, L0(3) - 0.05, AT(3, "حتى") - 0.1], stop: AT(3, "تفتح") - 0.1 }; }
SCENES.dolls = (t) => { const a = dA(t); if (a <= 0) return; if (!DT) DT = dollTimes();
  // each doll i>0 comes out of doll i-1 when it opens; the parent closes again after
  const draws = [];
  DOLLS.forEach((d, i) => { let x = d.x, y = YB, va = 1;
    if (i === 0) { const e = pop(t, DT.show, 0.5); if (e <= 0) return; va = clamp(e * 2); draws.push({ i, x, y, s: e }); return; }
    const to = DT.open[i - 1]; if (t < to + 0.15) return; const u = eio(P(t, to + 0.15, 0.75)), px = DOLLS[i - 1].x; x = lerp(px, d.x, u); y = YB - Math.sin(u * Math.PI) * 150 - (1 - u) * 8; draws.push({ i, x, y, s: 1, u }); });
  // draw order: a doll on its way out is behind its parent's bottom half until it clears it
  const lift = (i) => i < 3 ? back(P(t, DT.open[i], 0.35), 1.2) * (1 - eio(P(t, DT.open[i] + 0.95, 0.35))) : 0;
  const jig = (i) => i === 3 ? Math.sin(t * 40) * 0.05 * win(t, DT.stop, DT.stop + 0.7, 0.1) : 0;
  const focus = (i) => { const k = AT(4, "مشكلة") - 0.1; return i === 0 ? 0.25 * win(t, k, AT(4, "نفس") - 0.1, 0.2) : 0; };
  draws.sort((p, q) => (p.u != null && p.u < 0.5 ? -1 : 0) - (q.u != null && q.u < 0.5 ? -1 : 0));
  draws.forEach((dr) => { const d = DOLLS[dr.i]; if (focus(dr.i) > 0) halo(dr.x, YB - d.h * 0.5, d.h * 0.8, "rgba(31,181,181,0.35)", a * focus(dr.i) * 4);
    withT(dr.x, dr.y, dr.s, dr.s, 0, () => doll(0, 0, d.h, d.c, { lift: lift(dr.i), a, jig: jig(dr.i) })); });
  // the smallest refuses to open: 🛑
  const st = pop(t, DT.stop + 0.15, 0.45) * (1 - P(t, L0(8) - 0.4, 0.3)); if (st > 0) withT(DOLLS[3].x - 78, YB - DOLLS[3].h * 0.55, st, st, 0, () => T("🛑", 0, 0, { size: 56, a: a * clamp(st * 2) }));
  // the same problem, smaller: arcs from each doll to the next
  for (let i = 0; i < 3; i++) { const ta = AT(4, "نفس") - 0.15 + i * 0.35, u = eio(P(t, ta, 0.45)), oa = a * (1 - P(t, L0(5) - 0.2, 0.3)); if (u <= 0 || oa <= 0) continue; const p0 = DOLLS[i], p1 = DOLLS[i + 1], y0 = YB + 40;
    const pts = []; for (let k = 0; k <= 20 * u; k++) { const v = k / 20; pts.push([lerp(p0.x, p1.x, v), y0 + Math.sin(v * Math.PI) * 60]); } line(pts, C.teal, 6, oa, [14, 12]);
    if (u >= 1) { const k2 = pop(t, ta + 0.45, 0.35); withT((p0.x + p1.x) / 2, y0 + 62, k2, k2, 0, () => { circle(0, 0, 28, "#ffffff", oa, 8); T("🔁", 0, 2, { size: 32, a: oa }); }); } }
  // the calls (line 5): a bubble over each doll «1 + ?», then the answers come back (line 7)
  const tq = [0, 1, 2].map((i) => AT(5, "يساوي") - 0.2 + i * 0.4), t1 = AT(6, "ترجع") - 0.1, back7 = [AT(7, "واحد") - 0.05, AT(7, "اثنان") - 0.1, AT(7, "ثلاثه", "ثلاثة") - 0.1, AT(7, "أربعه", "أربعة") - 0.1];
  DOLLS.forEach((d, i) => { const by = YB - d.h - 56, bt = i < 3 ? tq[i] : t1; const k = pop(t, bt, 0.4); if (k <= 0) return; const oa = a;
    const ri = 3 - i, rt = back7[ri], done = t >= rt, val = String(ri + 1), rk = pop(t, rt, 0.4), w = done ? 96 : i < 3 ? 160 : 96;
    withT(d.x, by, done ? lerp(1.25, 1, rk) : k, done ? lerp(1.25, 1, rk) : k, 0, () => { fillRR(-w / 2, -36, w, 72, 36, done ? C.teal : i === 3 ? C.tealSoft : "#ffffff", oa, 10); strokeRR(-w / 2, -36, w, 72, 36, done ? C.teal : i === 3 ? C.teal : C.line, 3, oa);
      T(done ? val : i < 3 ? "1 + ?" : "1", 0, 3, { size: 42, fam: "mono", color: done ? "#fff" : i === 3 ? C.teal : C.navy, a: oa }); });
    if (done) { const r = imp(t, rt, 0.6); ring(d.x, by, 40 + 90 * (1 - r), hexA(C.teal, 0.6), 6 * r + 1, a * r); }
    if (i < 3 && t >= back7[ri - 1 + 0] - 0.0 && ri > 0) { const tf = back7[ri - 1], u = eio(P(t, tf + 0.05, 0.4)), fa = a * (1 - P(t, rt + 0.6, 0.3)); const c = DOLLS[i + 1], cy = YB - c.h - 56;
      if (u > 0 && fa > 0) { const pts = []; for (let k = 0; k <= 16 * u; k++) { const v = k / 16; pts.push([lerp(c.x, d.x, v), lerp(cy, by, v) - Math.sin(v * Math.PI) * 50]); } line(pts, C.teal, 5, fa); } } });
  if (t >= back7[3]) sparkle(DOLLS[0].x, YB - DOLLS[0].h - 56, back7[3], { n: 34, r: 320 });
  code(t, a); strip(t, a); };
// ---------- the code under the dolls: count(doll); the line being said lights up
const CL = ["def count(doll):", "    if doll.smallest: return 1", "    return 1 + count(doll.inner)"];
function codeLine(s, x, y, n, a) { const re = /(\bdef\b|\bif\b|\breturn\b|\b\d+\b|count)/g; let out = [], last = 0, m; while ((m = re.exec(s))) { if (m.index > last) out.push([s.slice(last, m.index), "#e8f1f8"]); const w = m[0]; out.push([w, /\d/.test(w) ? "#ff9fb0" : w === "count" ? "#f6c76a" : "#5fe0d8"]); last = m.index + w.length; } if (last < s.length) out.push([s.slice(last), "#e8f1f8"]);
  let cx = x, left = n; for (const [p, col] of out) { if (left <= 0) break; const q = p.slice(0, left); left -= p.length; T(q, cx, y, { size: 36, fam: "mono", color: col, align: "left", a }); cx += measure(q, 36, 900, "mono"); } return cx; }
function code(t, a) { const s0 = AT(5, "مثال") - 0.1, e = pop(t, s0, 0.5); if (e <= 0) return; const q = a * clamp(e * 2), Y0 = 1160;
  withT(540, Y0 + 115, e, e, 0, () => { fillRR(-450, -115, 900, 230, 30, C.navy, q, 22); });
  const tot = CL.reduce((p, l) => p + l.length, 0); let n = Math.floor(tot * P(t, s0 + 0.2, Math.max(1.2, AT(5, "يساوي") - s0 - 0.3)));
  const hl = [[2, AT(5, "يساوي") - 0.2, L0(6) - 0.1], [1, AT(6, "ترجع") - 0.2, L0(7) - 0.1]];
  CL.forEach((l, j) => { const y = Y0 + 50 + j * 66; hl.forEach(([k, a0, a1]) => { if (k === j) { const h = win(t, a0, a1, 0.2); if (h > 0) fillRR(90 + 14, y - 30, 872, 58, 14, hexA(C.teal, 0.28), q * h); } });
    const k = Math.min(n, l.length); const lx = codeLine(l, 130, y, k, q); if (k > 0 && k < l.length) fillRR(lx + 4, y - 22, 18, 44, 4, C.teal, q * (Math.sin(t * 16) > 0 ? 1 : 0.2)); n -= l.length; }); }
// ---------- chips to the right of the host
const SY = 1500, SXc = 650;
function chip(t, t0, t1, w, bg, s, col, sz = 42, border, fam) { const k = pop(t, t0, 0.45) * (1 - P(t, t1, 0.25)); if (k <= 0) return; withT(SXc, SY, k, k, 0, () => { fillRR(-w / 2, -48, w, 96, 48, bg, clamp(k * 2), 12); if (border) strokeRR(-w / 2, -48, w, 96, 48, border, 4, clamp(k * 2)); T(s, 0, 4, { size: sz, color: col, a: clamp(k * 2), fam: fam || "Cairo" }); }); }
function strip(t, a) { chip(t, AT(6, "شرط") - 0.1, L0(7) - 0.15, 460, C.navy, "🛑 Base Case", "#fff", 44, null, "mono");
  chip(t, AT(7, "أربعه", "أربعة") + 0.15, L0(8) - 0.35, 440, C.tealSoft, "count = 4 ✓", C.teal, 44, C.teal, "mono"); }

// ---------- overflow: the call stack fills with count() frames, faster and faster, until it spills over; the error has a famous name
const BX = 540, BW = 560, BY0 = 560, BY1 = 1160, FH = 62, FG = 8, CAP = Math.floor((BY1 - BY0 - 20) / (FH + FG));
const oA = (t) => P(t, L0(8) - 0.25, 0.35) * (1 - P(t, SCN.teaser.t0 - 0.2, 0.35));
const tFull = () => AT(9, "الذاكره", "الذاكرة") + 0.15;
function frameAt(k, t0, tf) { // time frame k is pushed: accelerating from t0 so frame CAP lands at tf
  return t0 + (tf - t0) * Math.pow(k / CAP, 0.6); }
SCENES.overflow = (t) => { const a = oA(t); if (a <= 0) return; const t0 = AT(8, "تستدعي") - 0.1, tf = tFull(), heat = clamp((t - t0) / (tf - t0)), boom = t >= tf;
  const sh = boom ? Math.sin(t * 50) * 0.012 * (0.4 + 0.6 * imp(t, tf, 1.2)) : 0, e = pop(t, L0(8) - 0.2, 0.5);
  withT(BX, (BY0 + BY1) / 2, e, e, sh, () => { const h = BY1 - BY0, col = boom ? C.red : heat > 0.6 ? "#f0884f" : C.line;
    if (boom) halo(0, 0, 520, `rgba(232,86,108,${0.25 + 0.15 * Math.sin(t * 10)})`, a);
    fillRR(-BW / 2, -h / 2, BW, h, 34, "#ffffff", a * 0.96 * clamp(e * 2), 20); strokeRR(-BW / 2, -h / 2, BW, h, 34, col, boom ? 7 : 4, a * clamp(e * 2));
    for (let k = 0; k < CAP; k++) { const tk = frameAt(k, t0, tf), u = eio(P(t, tk, 0.22)); if (u <= 0) continue; const y = h / 2 - 14 - FH / 2 - k * (FH + FG) - (1 - u) * 120;
      const hot = k / CAP; fillRR(-BW / 2 + 22, y - FH / 2, BW - 44, FH, 16, boom ? "#ffe6ea" : hexA(hot > 0.6 ? "#f0884f" : C.teal2, 0.13 + 0.1 * hot), a * u, 4); strokeRR(-BW / 2 + 22, y - FH / 2, BW - 44, FH, 16, boom ? C.red : hot > 0.6 ? "#f0884f" : C.teal2, 3, a * u);
      T("count(🪆)", 0, y + 2, { size: 34, fam: "mono", color: C.navy, a: a * u }); } });
  T("📚 Stack", BX, BY0 - 38, { size: 36, fam: "mono", color: C.navy, a: a * clamp(e * 2) });
  // after it is full: frames keep coming and spill out over the top
  if (boom) for (let k = 0; k < 14; k++) { const tk = tf + k * 0.16, u = (t - tk) / 1.3; if (u <= 0 || u >= 1) continue; const sd = k % 2 ? 1 : -1, x = BX + sd * (80 + 330 * eo(u)) * (0.6 + 0.4 * rnd(k)), y = BY0 + 30 - 90 * Math.sin(u * Math.PI * 0.8) + 520 * u * u;
    withT(x, y, 0.8, 0.8, sd * u * 2.2, () => { fillRR(-200, -FH / 2, 400, FH, 16, "#ffe6ea", a * (1 - u), 6); strokeRR(-200, -FH / 2, 400, FH, 16, C.red, 3, a * (1 - u)); T("count(🪆)", 0, 2, { size: 34, fam: "mono", color: C.red, a: a * (1 - u) }); }); }
  const inf = pop(t, AT(8, "نهايه", "نهاية") - 0.2, 0.4) * (1 - P(t, tf, 0.3)); if (inf > 0) withT(BX + BW / 2 + 70, BY0 + 80, inf, inf, 0, () => { circle(0, 0, 50, C.navy, a * clamp(inf * 2), 12); T("♾️", 0, 3, { size: 56, a: a * clamp(inf * 2) }); });
  if (boom) { const b = pop(t, tf, 0.4); withT(BX, BY0 + 60, b, b, 0, () => T("💥", 0, 0, { size: 120, a: a * clamp(b * 2) * (1 - P(t, tf + 1.2, 0.4)) })); }
  // the error itself (Java names it after the stack)
  const ce = pop(t, AT(9, "خطأ") - 0.15, 0.45); if (ce > 0) withT(540, 1300, ce, ce, 0, () => { const q = a * clamp(ce * 2); fillRR(-460, -100, 920, 200, 28, "#13233f", q, 24); ["#ff6b6b", "#ffd166", "#06d6a0"].forEach((c, j) => circle(-420 + j * 30, -70, 9, c, q));
    T('Exception in thread "main"', -420, -18, { size: 34, fam: "mono", color: "#ff8fa3", align: "left", a: q });
    const sw = AT(9, "Stack") - 0.1, n = "java.lang.StackOverflowError", m = Math.floor(n.length * P(t, sw - 0.5, 0.6)); T(n.slice(0, Math.max(10, m)), -420, 42, { size: 40, fam: "mono", color: "#ffffff", align: "left", a: q });
    const hl = P(t, sw, 0.4); if (hl > 0) { const x0 = -420 + measure("java.lang.", 40, 900, "mono"), w = measure("StackOverflow", 40, 900, "mono"); fillRR(x0 - 6, 70, (w + 12) * eo(hl), 8, 4, C.gold, q); } });
  // ...and the site is named after it
  const site = pop(t, AT(9, "الموقع") - 0.15, 0.45); if (site > 0) withT(SXc, SY + 20, site, site, 0, () => { const q = a * clamp(site * 2); fillRR(-300, -46, 600, 92, 46, "#ffffff", q, 14); strokeRR(-300, -46, 600, 92, 46, C.line, 3, q);
    T("🌐", -250, 2, { size: 40, a: q }); T("stackoverflow.com", 20, 3, { size: 38, fam: "mono", color: C.navy, a: q }); T("😅", 262, 2, { size: 40, a: q }); });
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
function hostPose(t) { if (!DT) DT = dollTimes(); const b7 = AT(7, "أربعه", "أربعة") - 0.1;
  const seq = [[SCN.dolls.t0 + 0.1, "walking"], [SCN.dolls.t0 + 1.8, "front"], [DT.open[0] + 0.2, "surprised"], [L0(3), "happy"], [DT.stop, "presenting"], [L0(4), "thinking"], [L0(5), "studying"], [L0(6), "idea"], [L0(7), "presenting"], [b7, "celebrating"], [b7 + 1.3, "happy"],
    [L0(8), "surprised"], [tFull(), "sad"], [AT(9, "نعم") - 0.1, "happy"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.dolls.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "answer", "dolls", "overflow", "teaser", "khwarizmo"];

window.collectSfx = () => {
  if (!DT) DT = dollTimes(); const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); for (let i = 0; i < 6; i++) ev(0.3 + i / 0.9 * 0.5, "tick", i % 7); ev(tCrash() - 0.05, "no", 1); ev(tCrash(), "hit"); ev(tMyst(), "card"); ev(tMyst() + 0.05, "pop", 2);
  const tc = AT(1, "Recursion") - 0.15; ev(tc - 0.05, "flip", 1); ev(tc + 0.05, "found", 9); ev(AT(1, "الذاتي") - 0.1, "pop");
  ev(DT.show, "pop", 1); DT.open.forEach((to, i) => { ev(to, "flip", i); ev(to + 0.15, "swish", i); ev(to + 0.85, "drop", i); ev(to + 0.95, "card", i); }); ev(DT.stop, "no", 1); ev(DT.stop + 0.15, "pop", 3);
  for (let i = 0; i < 3; i++) { ev(AT(4, "نفس") - 0.15 + i * 0.35, "tick", i * 2); ev(AT(4, "نفس") + 0.3 + i * 0.35, "pop", i); }
  ev(AT(5, "مثال") - 0.1, "card"); { const s0 = AT(5, "مثال") + 0.1, d = Math.max(1.2, AT(5, "يساوي") - s0 - 0.1); for (let x = 0; x < d; x += 0.1) ev(s0 + x, "flip", 0); }
  [0, 1, 2].forEach((i) => ev(AT(5, "يساوي") - 0.2 + i * 0.4, "pop", i)); ev(AT(6, "ترجع") - 0.1, "pop", 3); ev(AT(6, "شرط") - 0.1, "card", 2);
  [AT(7, "واحد") - 0.05, AT(7, "اثنان") - 0.1, AT(7, "ثلاثه", "ثلاثة") - 0.1, AT(7, "أربعه", "أربعة") - 0.1].forEach((x, i) => ev(x, i === 3 ? "found" : "pop", i === 3 ? 9 : i + 1)); ev(AT(7, "أربعه", "أربعة") + 0.1, "rise", 2);
  ev(L0(8) - 0.2, "card"); { const t0 = AT(8, "تستدعي") - 0.1, tf = tFull(); for (let k = 0; k < CAP; k++) ev(frameAt(k, t0, tf), "tick", k % 7); ev(tf, "hit"); ev(tf + 0.03, "no", 2); for (let k = 0; k < 8; k++) ev(tf + k * 0.16, "swish", k); ev(AT(8, "نهايه", "نهاية") - 0.2, "pop", 1); }
  ev(AT(9, "خطأ") - 0.15, "card", 1); ev(AT(9, "Stack") - 0.1, "pop", 2); ev(AT(9, "الموقع") - 0.15, "pop", 3); ev(AT(9, "الموقع"), "found", 4);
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
