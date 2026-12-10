// Two Pointers reel (خوارزموسفير #11). Hook: a million numbers, two that add up to 10: half a trillion pairs, or one pass.
// Lines: 0 hook · 1 the name · 2 sorted numbers, target 10 · 3 a pointer at the start, one at the end · 4 too big: end back ·
// 5 too small: start forward · 6 demo: 13 big, 12 big, 8 small · 7 3 + 7 = 10 · 8 each step crosses one out: a million instead of
// half a trillion · 9 Two Sum, LeetCode #1, an interview classic · 10 teaser + follow
"use strict";
window.EPISODE = 11; // خوارزموسفير #11
const fmt = (n) => Math.round(n).toLocaleString("en-US");
function line(pts, col, lw, a, dash) { if (a <= 0 || pts.length < 2) return; A(a); ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function numLabel(num, lab, x, y, o = {}) { const { ns = 54, ls = 40, nc = C.navy, lc = C.navy, a = 1 } = o, nw = measure(num, ns, 900, "mono"), lw = measure(lab, ls), g = 18, tot = nw + g + lw;
  T(num, x + tot / 2 - nw / 2, y + 2, { size: ns, fam: "mono", color: nc, a }); T(lab, x - tot / 2 + lw / 2, y, { size: ls, color: lc, a }); }
// a two-sided row: Arabic label on the right, a mono number on the left
function row(x, y, w, lab, num, col, a, o = {}) { T(lab, x + w / 2 - 30, y, { size: o.ls || 38, color: col, align: "right", a }); T(num, x - w / 2 + 30, y + 2, { size: o.ns || 44, fam: "mono", color: col, align: "left", a }); }

// ---------- hook: a tape of numbers rolling past; red pair-arcs race to half a trillion; then two pointers sweep in once
const tPairs = () => SG(0, 2) - 0.05, tOne = () => SG(0, 3) - 0.05;
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(1) - 0.25, 0.35); if (ha <= 0) return; const TY = 760, CW = 84, GP = 96, off = (t * 140) % GP;
  ctx.save(); rr(50, TY - 70, 980, 140, 0); ctx.clip();
  for (let i = -1; i < 12; i++) { const x = 70 + i * GP - off + 42, k = Math.floor(t * 140 / GP) + i, v = 1 + ((k * 37) % 97), ea = ha * clamp((x - 50) / 70) * clamp((1030 - x) / 70);
    fillRR(x - CW / 2, TY - CW / 2, CW, CW, 18, "#ffffff", ea, 6); strokeRR(x - CW / 2, TY - CW / 2, CW, CW, 18, C.line, 3, ea); T(String(v), x, TY + 3, { size: 34, fam: "mono", color: C.navy, a: ea }); }
  ctx.restore(); T("··· 1,000,000 رقم ···", 540, TY + 95, { size: 32, color: C.mut, a: ha });
  // half a trillion pairs: red arcs flicker between random cells, the counter races
  const pr = P(t, tPairs(), 0.35); if (pr > 0) { const fa = ha * (1 - 0.6 * P(t, tOne(), 0.4));
    for (let j = 0; j < 5; j++) { const s = Math.floor(t * 9) + j * 7, x1 = 112 + (Math.floor(rnd(s) * 9)) * GP - off, x2 = 112 + (Math.floor(rnd(s + 3) * 9)) * GP - off, hh = 40 + Math.abs(x2 - x1) * 0.25;
      const pts = []; for (let k = 0; k <= 16; k++) { const v = k / 16; pts.push([lerp(x1, x2, v), TY - 50 - Math.sin(v * Math.PI) * hh]); } line(pts, hexA(C.red, 0.55), 4, fa * pr); }
    const k = pop(t, tPairs(), 0.45); withT(540, 1000, k, k, 0, () => { fillRR(-380, -60, 760, 120, 60, C.redSoft, ha * clamp(k * 2), 14); strokeRR(-380, -60, 760, 120, 60, hexA(C.red, 0.5), 3, ha * clamp(k * 2));
      row(0, 0, 760, "🐢 كل زوج", fmt(5e11 * Math.pow(P(t, tPairs(), 1.6), 2)), C.red, ha * clamp(k * 2)); }); }
  // one pass: two pointers come in from both ends and meet
  const q = pop(t, tOne(), 0.45); if (q > 0) { withT(540, 1150, q, q, 0, () => { fillRR(-380, -60, 760, 120, 60, C.tealSoft, ha * clamp(q * 2), 14); strokeRR(-380, -60, 760, 120, 60, C.teal, 3, ha * clamp(q * 2));
      row(0, 0, 760, "⚡ مؤشرين", fmt(1e6 * eo(P(t, tOne(), 1.2))), C.teal, ha * clamp(q * 2)); });
    const u = eio(P(t, tOne(), 1.6)), xs = lerp(90, 500, u), xe = lerp(990, 580, u); [[xs, C.teal], [xe, C.gold]].forEach(([x, c]) => { poly([[x - 20, TY + 75], [x, TY + 50], [x + 20, TY + 75]], null, 0, ha, true, c); halo(x, TY + 60, 60, hexA(c, 0.35), ha); });
    if (u >= 1) sparkle(540, TY, tOne() + 1.6, { n: 26, r: 260 }); }
  KR(t < tPairs() ? "surprised" : t < tOne() ? "sad" : "happy", 905, 1800, 320, { a: ha });
};
// ---------- the name card
SCENES.answer = (t) => {
  const s0 = L0(1) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const tc = AT(1, "Two") - 0.15, k = lerp(0.8, 1, back(P(t, tc, 0.45), 1.5)), q = clamp(P(t, tc, 0.2) * 2);
  withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-380, -125, 760, 250, 54, C.navy, q, 36); const w = Math.sin(t * 4) * 10;
    T("👉", -300 + w, -6, { size: 80, a: q }); T("👈", 300 - w, -6, { size: 80, a: q }); T("Two Pointers", 0, -12, { size: 68, fam: "mono", color: "#fff", a: q });
    T("المؤشرين", 0, 66, { size: 38, color: "#9fe8e2", a: q * clamp(P(t, AT(1, "أي"), 0.3)) }); });
  sparkle(540, 780, tc + 0.05, { n: 34, r: 420 });
  const p = pop(t, AT(1, "المؤشران") - 0.1, 0.45); withT(540, 1075, p * ex, p * ex, 0, () => { fillRR(-300, -54, 600, 108, 54, C.teal, clamp(p * 2), 16); T("بداية 👉 · · · 👈 نهاية", 0, 4, { size: 44, color: "#fff", a: clamp(p * 2) }); });
};

// ---------- the array: 7 sorted cells, value bars, the target, two pointers, the running sum and its verdict
const V = [1, 3, 4, 5, 7, 11, 12], CX = (i) => 150 + 130 * i, CY = 760, CWD = 116, CHT = 120, PY = 860;
const aA = (t) => P(t, L0(2) - 0.2, 0.3) * (1 - P(t, L0(9) - 0.3, 0.35));
let TM = null;
function times() { const st = [SG(6, 1) - 0.05, SG(6, 2) - 0.05, SG(6, 3) - 0.05, L0(7) - 0.05];
  return { st, vt: [lerp(st[0], st[1], 0.5), lerp(st[1], st[2], 0.5), SG(6, 4) - 0.05, SG(7, 1) - 0.05], mvE: [st[1] - 0.35, st[2] - 0.35], mvS: SG(6, 4) + 0.35, found: SG(7, 1) - 0.05, sIn: AT(3, "البدايه", "البداية") - 0.1, eIn: AT(3, "النهايه", "النهاية") - 0.1 }; }
const tm = () => TM || (TM = times());
function ptr(t) { const m = tm(); let s = 0, e = 6; const se = eio(P(t, m.mvS, 0.4)); s = se; let ee = 6 - eio(P(t, m.mvE[0], 0.4)) - eio(P(t, m.mvE[1], 0.4)); return { s, e: ee }; }
const crossT = (i) => { const m = tm(); return i === 6 ? m.mvE[0] : i === 5 ? m.mvE[1] : i === 0 ? m.mvS : null; };
SCENES.arr = (t) => { const a = aA(t); if (a <= 0) return; const m = tm(), tB = AT(2, "مرتبه", "مرتبة") - 0.15, fnd = t >= m.found;
  // target
  const tg = pop(t, AT(2, "والهدف") - 0.05, 0.45); if (tg > 0) withT(540, 548, tg, tg, 0, () => { fillRR(-120, -44, 240, 88, 44, C.navy, a * clamp(tg * 2), 16); numLabel("10", "🎯", 0, 0, { ns: 52, ls: 46, nc: "#fff", a: a * clamp(tg * 2) }); });
  V.forEach((v, i) => { const x = CX(i), k = pop(t, L0(2) - 0.05 + i * 0.09, 0.4); if (k <= 0) return; const ct = crossT(i), cr = ct != null ? P(t, ct + 0.2, 0.3) : 0, win7 = fnd && (i === 1 || i === 4);
    // value bars (sorted: they climb)
    const bh = 7 * v * eo(P(t, tB + i * 0.07, 0.4)); if (bh > 0) fillRR(x - 22, CY - CHT / 2 - 14 - bh, 44, bh, 8, win7 ? C.teal : hexA(C.teal2, 0.35 * (1 - 0.6 * cr)), a);
    withT(x, CY, k, k, 0, () => { if (win7) halo(0, 0, 130, "rgba(31,181,181,0.4)", a);
      fillRR(-CWD / 2, -CHT / 2, CWD, CHT, 24, win7 ? C.teal : cr > 0 ? "#f3f5f8" : "#ffffff", a, 10); strokeRR(-CWD / 2, -CHT / 2, CWD, CHT, 24, win7 ? C.teal : C.line, 3, a);
      T(String(v), 0, 4, { size: 56, fam: "mono", color: win7 ? "#fff" : cr > 0 ? "#b6c2d1" : C.navy, a });
      if (cr > 0) { seg(-CWD / 2 + 14, CHT / 2 - 14, -CWD / 2 + 14 + (CWD - 28) * eo(cr), CHT / 2 - 14 - (CHT - 28) * eo(cr), C.red, 6, a * 0.8); } });
    if (cr > 0) { const sc = pop(t, ct + 0.2, 0.4) * (1 - P(t, ct + 1.0, 0.3)) + 0.9 * win(t, AT(8, "تشطب") - 0.1, L0(9) - 0.3, 0.2); if (sc > 0) withT(x + 46, CY - 56, Math.min(1, sc), Math.min(1, sc), 0, () => T("✂️", 0, 0, { size: 44, a: a * clamp(sc * 2) })); }
    if (win7) sparkle(x, CY, m.found, { n: 24, r: 220 }); });
  // pointers
  const { s, e } = ptr(t); [[s, m.sIn, C.teal, "بداية", -1], [e, m.eIn, C.gold, "نهاية", 1]].forEach(([ix, tin, col, lab, sd]) => { const k = pop(t, tin, 0.45); if (k <= 0) return; const x = lerp(CX(Math.floor(ix)), CX(Math.ceil(ix)), ix - Math.floor(ix));
    const nudge = (sd > 0 ? -1 : 1) * 22 * Math.abs(Math.sin(t * 5)) * win(t, sd > 0 ? AT(4, "نرجع") - 0.2 : AT(5, "نقدم") - 0.2, sd > 0 ? L0(5) - 0.1 : L0(6) - 0.1, 0.2);
    withT(x + nudge, PY, k, k, 0, () => { poly([[-26, 26], [0, -8], [26, 26]], null, 0, a, true, col); fillRR(-62, 34, 124, 54, 27, col, a, 8); T(lab, 0, 62, { size: 30, color: "#fff", a }); });
    if (nudge !== 0) T(sd > 0 ? "⬅" : "➡", x + (sd > 0 ? -80 : 80), PY + 4, { size: 46, color: col, a: a * clamp(Math.abs(nudge) / 10) }); });
  // the sum and its verdict
  m.st.forEach((st, k) => { const nx = m.st[k + 1] ?? L0(8) - 0.2, ea = a * P(t, st, 0.2) * (1 - P(t, nx - 0.12, 0.12)); if (ea <= 0) return; const si = k < 3 ? 0 : 1, ei = [6, 5, 4, 4][k], A1 = V[si], B1 = V[ei], S = A1 + B1;
    const vk = pop(t, m.vt[k], 0.4), big = S > 10, ok = S === 10, col = vk > 0 ? (ok ? C.teal : big ? C.red : "#e8862e") : C.navy, eq = `${A1} + ${B1} = ${S}`;
    withT(540, 1030, 1 + 0.06 * imp(t, m.vt[k], 0.4), 1 + 0.06 * imp(t, m.vt[k], 0.4), 0, () => { const w = measure(`${A1} + ${B1} = `, 84, 900, "mono"), sw = measure(String(S), 84, 900, "mono"), x0 = -(w + sw) / 2;
      T(`${A1} + ${B1} = `, x0 + w / 2, 0, { size: 84, fam: "mono", color: C.navy, a: ea }); T(String(S), x0 + w + sw / 2, 0, { size: 84, fam: "mono", color: col, a: ea }); });
    if (vk > 0) withT(540, 1140, vk, vk, 0, () => { const lab = ok ? "🎯 بالزبط!" : big ? "كبير ⬆️" : "صغير ⬇️", w = ok ? 300 : 240; fillRR(-w / 2, -42, w, 84, 42, ok ? C.teal : big ? C.red : "#e8862e", ea * clamp(vk * 2), 10); T(lab, 0, 4, { size: 42, color: "#fff", a: ea * clamp(vk * 2) }); }); void eq; });
  rules(t, a); compare(t, a); };
// ---------- the two rules (lines 4-5), right of the host
function rules(t, a) { const ra = a * (1 - P(t, L0(8) - 0.25, 0.3));
  [[AT(4, "أكبر") - 0.1, "المجموع أكبر؟ ← رجّع النهاية", C.red, C.redSoft, 1300], [AT(5, "أصغر") - 0.1, "أصغر؟ ← قدّم البداية", "#e8862e", "#fff1e4", 1400]].forEach(([t0, s, c, bg, y], i) => {
    const k = pop(t, t0, 0.45); if (k <= 0) return; withT(660, y, k, k, 0, () => { fillRR(-300, -40, 600, 80, 40, bg, ra * clamp(k * 2), 8); strokeRR(-300, -40, 600, 80, 40, hexA(c, 0.6), 3, ra * clamp(k * 2)); T(s, 0, 3, { size: 36, color: c, a: ra * clamp(k * 2) }); }); }); }
// ---------- why it is fast (line 8)
function compare(t, a) { const k = pop(t, L0(8) - 0.1, 0.45) * (1 - P(t, L0(9) - 0.35, 0.3)); if (k <= 0) return; const u = P(t, AT(8, "مليون") - 0.2, 1.4);
  withT(660, 1350, k, k, 0, () => { const q = a * clamp(k * 2); fillRR(-330, -100, 660, 200, 36, "#ffffff", q, 18); strokeRR(-330, -100, 660, 200, 36, C.line, 3, q); seg(-300, 0, 300, 0, C.line, 3, q);
    row(0, -50, 660, "🐢 كل زوج", fmt(5e11 * Math.max(0.0001, P(t, AT(8, "نصف") - 0.3, 1.0))), C.red, q * clamp(P(t, AT(8, "بدل") - 0.2, 0.3) * 2 + 0.25), { ns: 38, ls: 36 });
    row(0, 50, 660, "⚡ مؤشرين", fmt(1e6 * eo(u)), C.teal, q, { ns: 42, ls: 36 }); }); }

// ---------- Two Sum: a problem card, «#1» stamped on it, and the interview chip
SCENES.leet = (t) => {
  const s0 = L0(9) - 0.25, s1 = SCN.teaser.t0 - 0.15; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35)), e = pop(t, L0(9) - 0.1, 0.5);
  withT(540, 820, e, e, 0, () => { const q = a * clamp(e * 2); fillRR(-450, -270, 900, 540, 40, "#ffffff", q, 28); strokeRR(-450, -270, 900, 540, 40, C.line, 3, q);
    T("1. Two Sum", -400, -200, { size: 64, fam: "mono", color: C.navy, align: "left", a: q });
    seg(-400, -140, 400, -140, C.line, 3, q);
    const ls = [["nums   = [1,3,4,5,7,11,12]", C.navy], ["target = 10", C.navy], ["Output: [1, 4]   ✓", C.teal]]; const tp = P(t, L0(9) + 0.3, 1.8);
    ls.forEach(([s, c], j) => { const n = Math.floor(s.length * clamp(tp * 3 - j)); if (n > 0) T(s.slice(0, n), -400, -60 + j * 85, { size: 40, fam: "mono", color: c, align: "left", a: q }); });
    fillRR(-400, 190, 800, 10, 5, hexA(C.teal, 0.15), q); fillRR(-400, 190, 800 * eo(P(t, L0(9) + 0.3, 2.2)), 10, 5, C.teal, q); });
  const st = pop(t, AT(9, "أول") - 0.1, 0.4); if (st > 0) withT(880, 560, lerp(1.6, 1, eo(P(t, AT(9, "أول") - 0.1, 0.3))), lerp(1.6, 1, eo(P(t, AT(9, "أول") - 0.1, 0.3))), -0.2, () => { circle(0, 0, 80, C.gold, a * clamp(st * 2), 16); T("#1", 0, 4, { size: 62, fam: "mono", color: "#fff", a: a * clamp(st * 2) }); });
  const ch = pop(t, AT(9, "المقابلات") - 0.15, 0.45); if (ch > 0) withT(640, 1250, ch, ch, 0, () => { fillRR(-300, -50, 600, 100, 50, C.navy, a * clamp(ch * 2), 14); T("💼 سؤال مقابلات كلاسيكي", 0, 4, { size: 40, color: "#fff", a: a * clamp(ch * 2) }); });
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
  const seq = [[SCN.arr.t0 + 0.1, "walking"], [SCN.arr.t0 + 1.8, "front"], [L0(3), "presenting"], [L0(4), "thinking"], [L0(6), "studying"], [m.found, "celebrating"], [m.found + 1.3, "happy"], [L0(8), "idea"], [L0(9), "hero"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.arr.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "answer", "arr", "leet", "teaser", "khwarizmo"];

window.collectSfx = () => {
  const m = tm(), e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); for (let i = 0; i < 10; i++) ev(0.3 + i * 0.32, "tick", i % 7); ev(tPairs(), "no", 1); for (let i = 0; i < 12; i++) ev(tPairs() + 0.1 + i * 0.12, "flip", 0); ev(tOne(), "swish", 2); ev(tOne() + 1.6, "found", 9);
  const tc = AT(1, "Two") - 0.15; ev(tc - 0.05, "flip", 1); ev(tc + 0.05, "found", 9); ev(AT(1, "المؤشران") - 0.1, "pop");
  V.forEach((v, i) => ev(L0(2) - 0.05 + i * 0.09, "tick", i)); ev(AT(2, "مرتبه", "مرتبة") - 0.15, "rise", 1); ev(AT(2, "والهدف") - 0.05, "pop", 2);
  ev(m.sIn, "pop", 1); ev(m.eIn, "pop", 3); ev(AT(4, "أكبر") - 0.1, "card"); ev(AT(5, "أصغر") - 0.1, "card", 1);
  m.st.forEach((s, k) => { ev(s, "tick", k); ev(m.vt[k], k === 3 ? "found" : "no", k === 3 ? 9 : k); }); m.mvE.forEach((x) => { ev(x, "swish", 1); ev(x + 0.25, "flip", 1); }); ev(m.mvS, "swish", 2); ev(m.mvS + 0.25, "flip", 1); ev(m.found + 0.05, "rise", 2);
  ev(L0(8) - 0.1, "card"); ev(AT(8, "تشطب") - 0.1, "pop", 1); ev(AT(8, "مليون") - 0.2, "tick", 3); ev(AT(8, "مليون") + 1.2, "pop", 2);
  ev(L0(9) - 0.1, "card"); for (let x = L0(9) + 0.3; x < L0(9) + 2.1; x += 0.1) ev(x, "flip", 0); ev(AT(9, "أول") - 0.1, "hit"); ev(AT(9, "المقابلات") - 0.15, "pop", 3);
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
