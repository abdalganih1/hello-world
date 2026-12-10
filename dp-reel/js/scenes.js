// Dynamic Programming reel (خوارزموسفير #13). Hook: a 40-step staircase, one or two steps at a time: how many ways up?
// Lines: 0 hook (331 million computations, or 40) · 1 the name · 2 five steps, one or two at a time ·
// 3 to reach 5 you come from 4 or 3: add their ways · 4 the direct solution repeats itself: f(3) twice, f(2) three times ·
// 5 with 40 steps: 331 million computations · 6 the trick: compute each step once, save it in a table ·
// 7 1, 2, 3, 5, 8: each is the sum of the two before · 8 40 steps instead of 331 million ·
// 9 autocorrect and git diff use the same idea · 10 teaser + follow
// Stairs climb right-to-left (Arabic reading order): step 1 on the right, step 5 top-left.
"use strict";
window.EPISODE = 13; // خوارزموسفير #13
const fmt = (n) => Math.round(n).toLocaleString("en-US");
function line(pts, col, lw, a, dash) { if (a <= 0 || pts.length < 2) return; A(a); ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function curve(x1, y1, x2, y2, lift, col, lw, a, u = 1) { if (a <= 0 || u <= 0) return; const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - lift, n = 24, pts = []; for (let i = 0; i <= n * clamp(u); i++) { const s = i / n; pts.push([(1 - s) * (1 - s) * x1 + 2 * s * (1 - s) * mx + s * s * x2, (1 - s) * (1 - s) * y1 + 2 * s * (1 - s) * my + s * s * y2]); } line(pts, col, lw, a); return pts[pts.length - 1]; }
function row(x, y, w, lab, num, col, a, o = {}) { T(lab, x + w / 2 - 30, y, { size: o.ls || 38, color: col, align: "right", a }); T(num, x - w / 2 + 30, y + 2, { size: o.ns || 44, fam: "mono", color: col, align: "left", a }); }
function pill(x, y, w, h, txt, bg, fg, a, o = {}) { if (a <= 0) return; fillRR(x - w / 2, y - h / 2, w, h, h / 2, bg, a, o.sh || 10); if (o.stroke) strokeRR(x - w / 2, y - h / 2, w, h, h / 2, o.stroke, 3, a); T(txt, x, y + (o.dy || 3), { size: o.size || 40, fam: o.fam, color: fg, a }); }
const FIB = (() => { const w = [1, 1]; for (let i = 2; i <= 41; i++) w.push(w[i - 1] + w[i - 2]); return w; })(); // ways(n) = FIB[n]

// ---------- hook: a 40-step staircase; many paths up; the direct solution explodes (red), DP climbs once (teal)
const HXR = 1000, HSW = 23, HSH = 11.5, HG = 1060, hx = (k) => (k === 0 ? 1016 : HXR - (k - 0.5) * HSW), hy = (k) => HG - k * HSH;
const tRe = () => SG(0, 1) - 0.05, tSm = () => SG(0, 2) - 0.05, tQ = () => AT(0, "بكم");
const HPATHS = Array.from({ length: 6 }, (_, p) => { const s = [0]; let k = 0, i = 0; while (k < 40) { k = Math.min(40, k + (rnd(p * 97 + i * 13 + 5) < 0.5 ? 1 : 2)); s.push(k); i++; } return s; });
function fractal(x, y, dx, dy, d, D, col, a) { if (d >= D) return; const w = Math.max(0.6, 3.2 - d * 0.3), q = a * (1 - d * 0.06); seg(x, y, x - dx, y + dy, col, w, q); seg(x, y, x + dx, y + dy, col, w, q); fractal(x - dx, y + dy, dx * 0.52, dy * 0.92, d + 1, D, col, a); fractal(x + dx, y + dy, dx * 0.52, dy * 0.92, d + 1, D, col, a); }
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(1) - 0.25, 0.35); if (ha <= 0) return;
  fillRR(40, 560, 1000, 540, 30, "#ffffff", ha * 0.9, 18);
  // the staircase builds from the bottom
  const n = Math.round(40 * eo(P(t, -0.5, 1.1))), dp = t >= tSm() ? Math.min(40, Math.floor((t - tSm() - 0.2) * 26)) : -1;
  if (n > 0) { const pts = [[HXR + 30, HG]]; for (let k = 1; k <= n; k++) { pts.push([HXR - (k - 1) * HSW, hy(k)]); pts.push([HXR - k * HSW, hy(k)]); } pts.push([HXR - n * HSW, HG]);
    poly(pts, C.teal2, 3, ha, true, hexA(C.teal2, 0.22)); for (let k = 1; k <= Math.min(n, dp); k++) fillRR(HXR - k * HSW, hy(k), HSW, HG - hy(k), 0, hexA(C.teal, 0.55), ha); }
  seg(60, HG + 2, 1020, HG + 2, C.line, 3, ha);
  const fl = pop(t, 0.6, 0.45); if (fl > 0) withT(hx(40), hy(40) - 42, fl, fl, 0, () => { fillRR(-58, -28, 116, 52, 26, C.navy, ha * clamp(fl * 2), 8); T("🏁 40", 0, 0, { size: 28, fam: "mono", color: "#fff", a: ha * clamp(fl * 2) }); });
  // many paths: hops of one or two steps
  const p0 = tQ() - 0.1; HPATHS.forEach((s, p) => { const u = P(t, p0 + p * 0.22, 1.3), fade = 1 - 0.75 * P(t, tRe(), 0.4); if (u <= 0) return; const m = (s.length - 1) * u, col = [C.teal, C.gold, C.teal2, C.red, C.navy, C.teal][p];
    for (let j = 0; j < Math.min(s.length - 1, Math.ceil(m)); j++) { const a = s[j], b = s[j + 1]; curve(hx(a), hy(a) - 6, hx(b), hy(b) - 6, (b - a) * 16 + 10 + p * 3, col, 3, ha * 0.75 * fade, clamp(m - j)); } });
  const qb = pop(t, tQ() + 0.2, 0.45) * (1 - P(t, tRe(), 0.3)); if (qb > 0) withT(300, 680, qb, qb, 0, () => { fillRR(-130, -40, 260, 80, 40, C.navy, ha * clamp(qb * 2), 10); T("؟ طريقة", 0, 3, { size: 40, color: "#fff", a: ha * clamp(qb * 2) }); });
  // the direct solution: a recursion tree exploding over the stairs
  const fr = P(t, tRe(), 1.5) * (1 - 0.7 * P(t, tSm(), 0.4)); if (fr > 0) fractal(330, 610, 150, 44, 0, Math.round(lerp(1, 10, eo(fr))), C.red, ha * 0.5 * clamp(fr * 3));
  // DP: one climb, step by step
  if (dp >= 0) { const k = Math.max(0, dp), g = (t - tSm() - 0.2) * 26 - dp; halo(hx(k), hy(k) - 20, 60, hexA(C.teal, 0.5), ha); circle(hx(k), hy(k) - 18 - Math.sin(clamp(g) * Math.PI) * 14, 14, C.teal, ha, 8); }
  if (dp >= 40) sparkle(hx(40), hy(40) - 20, tSm() + 0.2 + 40 / 26, { n: 26, r: 220 });
  const r = pop(t, tRe(), 0.45); if (r > 0) withT(540, 1180, r, r, 0, () => { const q = ha * clamp(r * 2); fillRR(-380, -56, 760, 112, 56, C.redSoft, q, 12); strokeRR(-380, -56, 760, 112, 56, hexA(C.red, 0.5), 3, q); row(0, 0, 760, "🐢 الحل المباشر", fmt(331160281 * eo(P(t, tRe(), 1.6))), C.red, q); });
  const s = pop(t, tSm(), 0.45); if (s > 0) withT(540, 1320, s, s, 0, () => { const q = ha * clamp(s * 2); fillRR(-380, -56, 760, 112, 56, C.tealSoft, q, 12); strokeRR(-380, -56, 760, 112, 56, C.teal, 3, q); row(0, 0, 760, "⚡ برمجة ديناميكية", fmt(Math.max(0, Math.min(40, dp))), C.teal, q); });
  KR(t < tRe() ? "surprised" : t < tSm() ? "sad" : "happy", 905, 1800, 310, { a: ha });
};
// ---------- the name card
SCENES.answer = (t) => {
  const s0 = L0(1) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const tc = AT(1, "Dynamic") - 0.15, k = lerp(0.8, 1, back(P(t, tc, 0.45), 1.5)), q = clamp(P(t, tc, 0.2) * 2);
  withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-420, -125, 840, 250, 54, C.navy, q, 36);
    T("🧠", -330, -14, { size: 70, a: q }); T("Dynamic Programming", 60, -12, { size: 54, fam: "mono", color: "#fff", a: q });
    T("البرمجة الديناميكية", 60, 66, { size: 38, color: "#9fe8e2", a: q * clamp(P(t, AT(1, "أي"), 0.3)) }); });
  sparkle(540, 780, tc + 0.05, { n: 34, r: 420 });
  const p = pop(t, AT(1, "الديناميكيه", "الديناميكية") - 0.1, 0.45); withT(540, 1075, p * ex, p * ex, 0, () => { fillRR(-330, -54, 660, 108, 54, C.teal, clamp(p * 2), 16); T("احسب مرة 🧠  ·  واحفظ 📝", 0, 4, { size: 44, color: "#fff", a: clamp(p * 2) }); });
};

// ---------- the five stairs (lines 2-3, back for 6-7) with the memo table under them
const SR = (i) => 900 - (i - 1) * 140, SC = (i) => (i === 0 ? 950 : SR(i) - 70), GY = 1080, SY = (i) => GY - i * 82;
const stA = (t) => P(t, L0(2) - 0.2, 0.3) * (1 - P(t, L0(4) - 0.25, 0.3)) + P(t, L0(6) - 0.2, 0.3) * (1 - P(t, L0(8) - 0.25, 0.3));
const FILL = () => [AT(7, "واحد"), AT(7, "اثنان"), AT(7, "ثلاثه", "ثلاثة"), AT(7, "خمسه", "خمسة"), AT(7, "ثمانيه", "ثمانية")].map((x) => x - 0.12);
function ball(x, y, a) { halo(x, y, 50, hexA(C.teal, 0.45), a); circle(x, y, 17, C.teal, a, 8); circle(x - 5, y - 5, 5, "#ffffff", a * 0.8); }
function hopPos(t, t0, a, b, d = 0.55) { const u = eio(P(t, t0, d)), x = lerp(SC(a), SC(b), u), y = lerp(SY(a), SY(b), u) - 22 - Math.sin(u * Math.PI) * (60 + 40 * (b - a)); return [x, y]; }
SCENES.stairs = (t) => {
  const a = stA(t); if (a <= 0) return; const memo = t >= L0(6) - 0.3, fills = FILL();
  fillRR(70, 560, 940, 560, 34, "#ffffff", a * 0.9, 18);
  seg(100, GY, 990, GY, C.line, 4, a); T("🚶 البداية", 950, GY + 30, { size: 26, color: C.mut, a });
  for (let i = 1; i <= 5; i++) { const u = memo ? 1 : eo(P(t, L0(2) + 0.1 + i * 0.12, 0.45)), top = lerp(GY, SY(i), u), x0 = SR(i) - 140, tgt = i === 5 && !memo ? win(t, AT(3, "لتصل") - 0.1, L1(3) + 0.3, 0.3) : 0;
    const lit = memo && t >= fills[i - 1], col = lit ? (i === 5 ? C.gold : C.teal) : hexA(C.teal2, 0.28 + 0.4 * tgt);
    fillRR(x0 + 4, top, 132, GY - top, 12, col, a); seg(x0 + 4, top, x0 + 136, top, lit ? "#ffffff" : C.teal2, 5, a * 0.8);
    T(String(i), SC(i), top + 44, { size: 44, fam: "mono", color: lit || tgt > 0.5 ? "#ffffff" : C.navy, a: a * u });
    if (i === 5 && tgt > 0) { halo(SC(5), SY(5) - 30, 130, hexA(C.gold, 0.35), a * tgt); T("🎯", SC(5), SY(5) - 60, { size: 56, a: a * tgt }); }
    if (memo) { const v = pop(t, fills[i - 1], 0.45); if (v > 0) withT(SC(i), SY(i) - 46, v, v, 0, () => { circle(0, 0, 32, i === 5 ? C.gold : C.navy, a * clamp(v * 2), 8); T(String(FIB[i]), 0, 3, { size: 36, fam: "mono", color: "#fff", a: a * clamp(v * 2) }); }); } }
  if (!memo) {
    // line 2: one step (+1), then two (+2)
    const h1 = AT(2, "درجه", "درجة") - 0.15, h2 = AT(2, "درجتان") - 0.15, h3 = AT(3, "الرابعه", "الرابعة") - 0.15, h4 = AT(3, "الثالثه", "الثالثة") - 0.15;
    let pos = [SC(0), SY(0) - 22];
    if (t >= h1) pos = hopPos(t, h1, 0, 1); if (t >= h2) pos = hopPos(t, h2, 1, 3);
    if (t >= L0(3) - 0.1) { const r = 1 - P(t, L0(3) - 0.1, 0.25); if (r <= 0) pos = null; }
    if (pos) ball(pos[0], pos[1], a);
    const tag = (x, y, s, col, t0) => { const q = pop(t, t0, 0.4) * (1 - P(t, L0(3) - 0.2, 0.25)); if (q > 0) withT(x, y, q, q, 0, () => { fillRR(-50, -28, 100, 56, 28, col, a * clamp(q * 2), 6); T(s, 0, 2, { size: 34, fam: "mono", color: "#fff", a: a * clamp(q * 2) }); }); };
    curve(SC(0), SY(0) - 22, SC(1), SY(1) - 22, 70, C.teal, 5, a * 0.6 * (1 - P(t, L0(3) - 0.2, 0.25)), P(t, h1, 0.55)); tag((SC(0) + SC(1)) / 2, SY(1) - 140, "+1", C.teal, h1 + 0.2);
    curve(SC(1), SY(1) - 22, SC(3), SY(3) - 22, 120, C.gold, 5, a * 0.6 * (1 - P(t, L0(3) - 0.2, 0.25)), P(t, h2, 0.55)); tag(SC(2), SY(3) - 160, "+2", C.gold, h2 + 0.2);
    // line 3: into step 5 from 4 (+1) and from 3 (+2)
    if (t >= L0(3)) { const u1 = P(t, h3, 0.5), u2 = P(t, h4, 0.5);
      curve(SC(4), SY(4) - 22, SC(5), SY(5) - 22, 70, C.teal, 7, a, u1); if (u1 > 0) { ball(SC(4), SY(4) - 22, a * (1 - 0.6 * u1)); }
      curve(SC(3), SY(3) - 22, SC(5), SY(5) - 22, 150, C.gold, 7, a, u2); if (u2 > 0) { circle(SC(3), SY(3) - 22, 17, C.gold, a * (1 - 0.6 * u2), 8); }
      const eqT = AT(3, "فنجمع") - 0.15, e = pop(t, eqT, 0.45); if (e > 0) withT(540, 1200, e, e, 0, () => { const parts = [["f(5) = ", C.navy], ["f(4)", C.teal], [" + ", C.navy], ["f(3)", "#d99a1e"]], ws = parts.map((p) => measure(p[0], 66, 900, "mono")), tot = ws.reduce((p, q) => p + q, 0); let x = -tot / 2;
        parts.forEach((p, j) => { T(p[0], x + ws[j] / 2, 0, { size: 66, fam: "mono", color: p[1], a: a * clamp(e * 2) }); x += ws[j]; }); }); }
  } else {
    // the memo table under the stairs
    const ta = pop(t, AT(6, "واحفظ") - 0.15, 0.5); if (ta > 0) { const q = a * clamp(ta * 2);
      T("📝", 975, 1205, { size: 46, a: q });
      for (let i = 1; i <= 5; i++) { const v = t >= fills[i - 1], f = imp(t, fills[i - 1], 0.5); withT(SC(i), 1205, 1 + 0.15 * f, 1 + 0.15 * f, 0, () => {
        fillRR(-58, -52, 116, 104, 20, v ? (i === 5 ? C.gold : C.teal) : "#ffffff", q, 10); strokeRR(-58, -52, 116, 104, 20, v ? "#ffffff" : C.line, 3, q);
        T(`f(${i})`, 0, -28, { size: 22, fam: "mono", color: v ? "#ffffff" : C.mut, a: q }); T(v ? String(FIB[i]) : "؟", 0, 14, { size: 46, fam: v ? "mono" : undefined, color: v ? "#ffffff" : C.mut, a: q }); }); }
      // each new cell = the two before it
      for (let i = 3; i <= 5; i++) { const u = P(t, fills[i - 1] - 0.25, 0.3), fo = 1 - P(t, fills[i - 1] + 0.9, 0.3); if (u <= 0 || fo <= 0) continue;
        curve(SC(i - 1), 1262, SC(i), 1262, -40, C.teal2, 4, q * fo, u); curve(SC(i - 2), 1262, SC(i), 1262, -70, C.teal2, 4, q * fo, u); T("+", SC(i - 1) - 10, 1318, { size: 36, fam: "mono", color: C.teal2, a: q * fo * u }); }
      const eq = pop(t, AT(7, "كل") - 0.1, 0.45); if (eq > 0 && t < L0(8)) withT(560, 1345, eq, eq, 0, () => { const qq = q * clamp(eq * 2); fillRR(-210, -46, 420, 92, 46, C.navy, qq, 12); T("3 + 5 = 8", 0, 3, { size: 50, fam: "mono", color: "#fff", a: qq }); }); }
    const tw = FILL()[4]; if (t >= tw) sparkle(SC(5), SY(5) - 46, tw, { n: 30, r: 240 });
  }
};
// ---------- the recursion tree (line 4) exploding for 40 steps (line 5)
const NODES = [
  { l: "f(5)", x: 540, y: 625, lv: 0, p: -1 }, { l: "f(4)", x: 770, y: 775, lv: 1, p: 0 }, { l: "f(3)", x: 310, y: 775, lv: 1, p: 0 },
  { l: "f(3)", x: 880, y: 925, lv: 2, p: 1 }, { l: "f(2)", x: 650, y: 925, lv: 2, p: 1 }, { l: "f(2)", x: 420, y: 925, lv: 2, p: 2 }, { l: "f(1)", x: 200, y: 925, lv: 2, p: 2 },
  { l: "f(2)", x: 950, y: 1075, lv: 3, p: 3 }, { l: "f(1)", x: 810, y: 1075, lv: 3, p: 3 }];
SCENES.tree = (t) => {
  const a = P(t, L0(4) - 0.2, 0.3) * (1 - P(t, L0(6) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(60, 560, 960, 580, 34, "#ffffff", a * 0.9, 18);
  const t3 = AT(4, "الثالثه", "الثالثة") - 0.1, t2 = AT(4, "والثانيه", "والثانية") - 0.1, tb = L0(5) - 0.1, nt = 1 - P(t, tb, 0.4);
  // line 5: the full tree for 40 steps
  const fr = P(t, tb, 2.0); if (fr > 0) { fractal(540, 600, 250, 52, 0, Math.round(lerp(2, 11, eo(fr))), C.red, a * 0.65 * clamp(fr * 4));
    const c = pop(t, tb + 0.3, 0.5); if (c > 0) withT(540, 1225, c, c, 0, () => { const q = a * clamp(c * 2); fillRR(-330, -66, 660, 132, 66, C.redSoft, q, 14); strokeRR(-330, -66, 660, 132, 66, hexA(C.red, 0.5), 3, q); T(fmt(331160281 * eo(P(t, tb + 0.3, 2.2))), 0, 4, { size: 80, fam: "mono", color: C.red, a: q }); });
    const lb = pop(t, tb + 0.8, 0.45); if (lb > 0) T("🐢 f(40) بالحل المباشر", 600, 1335, { size: 36, color: C.red, a: a * clamp(lb * 2) }); }
  if (nt <= 0) return;
  NODES.forEach((n, i) => { const at = L0(4) + 0.05 + n.lv * 0.35, u = eo(P(t, at, 0.35)); if (u <= 0) return; const pp = n.p >= 0 ? NODES[n.p] : null;
    if (pp) line([[pp.x, pp.y + 30], [lerp(pp.x, n.x, u), lerp(pp.y + 30, n.y - 30, u)]], C.line, 5, a * nt); });
  NODES.forEach((n, i) => { const at = L0(4) + 0.05 + n.lv * 0.35, s = pop(t, at + 0.2, 0.4); if (s <= 0) return;
    const is3 = n.l === "f(3)" && t >= t3, is2 = n.l === "f(2)" && t >= t2, f = is3 ? imp(t, t3, 0.6) : is2 ? imp(t, t2, 0.6) : 0, col = is3 ? C.red : is2 ? C.gold : C.navy;
    withT(n.x, n.y, s * (1 + 0.25 * f), s * (1 + 0.25 * f), 0, () => { fillRR(-62, -32, 124, 64, 32, col, a * nt * clamp(s * 2), 8); T(n.l, 0, 3, { size: 38, fam: "mono", color: "#fff", a: a * nt * clamp(s * 2) }); });
    if (f > 0) ring(n.x, n.y, 60 + 50 * (1 - f), is3 ? C.red : C.gold, 5, a * nt * f); });
  const c3 = pop(t, t3 + 0.2, 0.45), c2 = pop(t, t2 + 0.2, 0.45);
  if (c3 > 0) pill(720, 1215, 290, 90, "f(3) × 2 🔁", C.red, "#fff", a * nt * clamp(c3 * 2), { size: 42, fam: "mono" });
  if (c2 > 0) pill(380, 1215, 290, 90, "f(2) × 3 🔁", C.gold, "#fff", a * nt * clamp(c2 * 2), { size: 42, fam: "mono" });
};
// ---------- line 8: the 40-cell table fills in one pass; 40 steps vs 331 million
SCENES.big = (t) => {
  const a = P(t, L0(8) - 0.2, 0.3) * (1 - P(t, L0(9) - 0.3, 0.35)); if (a <= 0) return; const f0 = L0(8) + 0.1, d = 2.4;
  fillRR(70, 560, 940, 560, 34, "#ffffff", a * 0.9, 18); T("📝 الجدول: f(1) … f(40)", 540, 615, { size: 34, color: C.mut, a });
  for (let j = 0; j < 40; j++) { const c = j % 8, r = Math.floor(j / 8), x = 920 - c * 108, y = 700 + r * 76, on = t >= f0 + (j / 40) * d, fl = imp(t, f0 + (j / 40) * d, 0.35), s = String(FIB[j + 1]);
    fillRR(x - 48, y - 32, 96, 64, 14, on ? (j === 39 ? C.gold : C.teal) : "#f2f7fa", a, on ? 4 : 0); if (fl > 0) halo(x, y, 70, hexA(C.teal, 0.4), a * fl);
    if (on) T(fmt(FIB[j + 1]), x, y + 2, { size: Math.min(30, 150 / Math.max(1, fmt(FIB[j + 1]).length)), fam: "mono", color: "#fff", a }); }
  const rs = pop(t, f0 + d + 0.1, 0.45); if (rs > 0) withT(540, 1075, rs, rs, 0, () => T("f(40) = 165,580,141 🎯", 0, 0, { size: 50, fam: "mono", color: "#c98a10", a: a * clamp(rs * 2) }));
  if (t >= f0 + d) sparkle(920 - 7 * 108, 700 + 4 * 76, f0 + d, { n: 30, r: 260 });
  const r = pop(t, AT(8, "بدل") - 0.15, 0.45); if (r > 0) withT(540, 1215, r, r, 0, () => { const q = a * clamp(r * 2); fillRR(-380, -52, 760, 104, 52, C.redSoft, q, 12); strokeRR(-380, -52, 760, 104, 52, hexA(C.red, 0.5), 3, q); row(0, 0, 760, "🐢 الحل المباشر", "331,160,281", C.red, q); seg(-160, 2, 350, 2, C.red, 5, q * eo(P(t, AT(8, "بدل") + 0.5, 0.3))); });
  const s = pop(t, f0 + 0.2, 0.45); if (s > 0) withT(540, 1340, s, s, 0, () => { const q = a * clamp(s * 2); fillRR(-380, -52, 760, 104, 52, C.tealSoft, q, 12); strokeRR(-380, -52, 760, 104, 52, C.teal, 3, q); row(0, 0, 760, "⚡ بالجدول", fmt(Math.min(40, 40 * P(t, f0, d))), C.teal, q); });
};
// ---------- line 9: autocorrect (edit distance is a DP table) and git diff
SCENES.uses = (t) => {
  const s0 = L0(9) - 0.25, s1 = SCN.teaser.t0 - 0.15; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const e1 = pop(t, L0(9) - 0.1, 0.5); if (e1 > 0) withT(540, 760, e1, e1, 0, () => { const q = a * clamp(e1 * 2); fillRR(-440, -190, 880, 380, 40, "#ffffff", q, 24); strokeRR(-440, -190, 880, 380, 40, C.line, 3, q);
    T("✍️ موبايلك", 380, -145, { size: 36, color: C.navy, align: "right", a: q });
    // the typed word, then the fix
    const fx = P(t, AT(9, "الكلمات") - 0.2, 0.35);
    fillRR(20, -100, 390, 84, 20, "#f2f7fa", q); T(fx < 0.5 ? "خوارزمبة" : "خوارزمية", 215, -56, { size: 46, color: fx < 0.5 ? C.navy : C.teal, a: q });
    if (fx < 0.5) { const pts = []; for (let i = 0; i <= 40; i++) pts.push([90 + i * 6.2, -22 + Math.sin(i * 1.4) * 4]); line(pts, C.red, 3, q * clamp(P(t, L0(9) + 0.4, 0.3))); }
    const sg = pop(t, AT(9, "الكلمات") - 0.2, 0.45); if (sg > 0) withT(215, 50, sg, sg, 0, () => { fillRR(-150, -38, 300, 76, 38, C.teal, q * clamp(sg * 2), 8); T("خوارزمية ✓", 0, 3, { size: 40, color: "#fff", a: q * clamp(sg * 2) }); });
    // the DP table behind it, filling along diagonals
    const g0 = L0(9) + 0.2; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const on = t >= g0 + (r + c) * 0.12, x = -150 - c * 46, y = -100 + r * 46;
      fillRR(x - 20, y - 20, 40, 40, 8, on ? hexA(C.teal, 0.2 + 0.12 * Math.min(r, c)) : "#f2f7fa", q); if (on) T(String(Math.abs(r - c) + (r === c && r > 3 ? 1 : 0)), x, y + 2, { size: 20, fam: "mono", color: C.navy, a: q }); }
    T("جدول DP", -265, 170, { size: 26, color: C.mut, a: q }); });
  const e2 = pop(t, AT(9, "ويقارن") - 0.2, 0.5); if (e2 > 0) withT(540, 1170, e2, e2, 0, () => { const q = a * clamp(e2 * 2); fillRR(-440, -150, 880, 300, 40, C.navy, q, 24);
    T("📄 git diff", -380, -105, { size: 34, fam: "mono", color: C.teal, align: "left", a: q });
    const L = [["  function total(cart) {", "#c8d6e5", ""], ["-   let s = 0", "#ff8a9a", "#5c2a3a"], ["+   let sum = 0", "#7ee2b8", "#1f4f45"], ["    for (const x of cart)", "#c8d6e5", ""]];
    L.forEach((l, i) => { const u = P(t, AT(9, "ويقارن") + i * 0.25, 0.3); if (u <= 0) return; const y = -45 + i * 54; if (l[2]) fillRR(-410, y - 24, 820, 48, 8, l[2], q * u); T(l[0], -390, y, { size: 32, fam: "mono", color: l[1], align: "left", a: q * u }); }); });
  const ch = pop(t, AT(9, "نسختين") - 0.1, 0.45); if (ch > 0) withT(640, 1390, ch, ch, 0, () => { fillRR(-300, -48, 600, 96, 48, C.teal, a * clamp(ch * 2), 12); T("نفس الفكرة: احفظ ولا تعيد 🧠", 0, 4, { size: 36, color: "#fff", a: a * clamp(ch * 2) }); });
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
function hostPose(t) { const fl = FILL();
  const seq = [[SCN.stairs.t0 + 0.1, "walking"], [SCN.stairs.t0 + 1.8, "front"], [L0(3), "presenting"], [L0(4), "thinking"], [AT(4, "الثالثه", "الثالثة") - 0.1, "surprised"], [L0(5), "sad"], [L0(6), "idea"], [L0(7), "studying"], [fl[4], "celebrating"], [fl[4] + 1.3, "happy"], [L0(8), "hero"], [L0(9), "working"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.stairs.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "answer", "stairs", "tree", "big", "uses", "teaser", "khwarizmo"];

window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v }), fl = FILL();
  ev(0.02, "hit"); for (let k = 0; k < 8; k++) ev(0.05 + k * 0.12, "tick", k); ev(0.6, "pop", 1);
  for (let p = 0; p < 6; p++) ev(tQ() - 0.1 + p * 0.22, "swish", p); ev(tQ() + 0.2, "pop", 2);
  ev(tRe(), "no", 0); for (let k = 0; k < 6; k++) ev(tRe() + 0.15 + k * 0.22, "no", 1 + (k % 2)); ev(tSm(), "swish", 2); ev(tSm() + 0.1, "found", 4);
  for (let k = 0; k < 40; k += 4) ev(tSm() + 0.2 + k / 26, "tick", k); ev(tSm() + 0.2 + 40 / 26, "found", 9);
  const tc = AT(1, "Dynamic") - 0.15; ev(tc - 0.05, "flip", 1); ev(tc + 0.05, "found", 9); ev(AT(1, "الديناميكيه", "الديناميكية") - 0.1, "pop");
  for (let i = 1; i <= 5; i++) ev(L0(2) + 0.1 + i * 0.12, "tick", i);
  ev(AT(2, "درجه", "درجة") - 0.15, "swish", 1); ev(AT(2, "درجه", "درجة") + 0.35, "drop", 1); ev(AT(2, "درجتان") - 0.15, "swish", 2); ev(AT(2, "درجتان") + 0.35, "drop", 2);
  ev(AT(3, "لتصل") - 0.1, "rise", 1); ev(AT(3, "الرابعه", "الرابعة") - 0.15, "swish", 3); ev(AT(3, "الثالثه", "الثالثة") - 0.15, "swish", 4); ev(AT(3, "فنجمع") - 0.15, "pop", 2);
  for (let lv = 0; lv < 4; lv++) ev(L0(4) + 0.25 + lv * 0.35, "pop", lv); ev(AT(4, "الثالثه", "الثالثة") - 0.1, "no", 1); ev(AT(4, "والثانيه", "والثانية") - 0.1, "no", 2);
  ev(L0(5) - 0.1, "rise", 3); for (let k = 0; k < 8; k++) ev(L0(5) + k * 0.25, "tick", k); ev(L0(5) + 0.3, "hit", 1);
  ev(AT(6, "واحفظ") - 0.15, "card"); fl.forEach((x, i) => ev(x, i === 4 ? "found" : "pop", i)); ev(fl[4] + 0.1, "rise", 2); ev(AT(7, "كل") - 0.1, "pop", 4);
  for (let j = 0; j < 40; j += 3) ev(L0(8) + 0.1 + (j / 40) * 2.4, "tick", j); ev(L0(8) + 2.5, "found", 9); ev(AT(8, "بدل") - 0.15, "card"); ev(AT(8, "بدل") + 0.5, "no", 1);
  ev(L0(9) - 0.1, "card"); ev(AT(9, "الكلمات") - 0.2, "found", 3); ev(AT(9, "ويقارن") - 0.2, "card", 1); ev(AT(9, "نسختين") - 0.1, "pop", 3);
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
