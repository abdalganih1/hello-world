// Greedy reel (خوارزموسفير #14). Hook: give back 30 in as few coins as possible: looks easy, sometimes fools you.
// Lines: 0 hook · 1 the name · 2 the rule: take the biggest now, don't think ahead · 3 coins 25, 10, 5, 1 ·
// 4 for 30: 25 then 5, two coins · 5 change the coins to 1, 3, 4 and the amount to 6 · 6 greedy: 4, 1, 1 = three coins ·
// 7 the best: 3 and 3, two coins · 8 grabbed the biggest now, lost at the end: dynamic programming (#13) ·
// 9 greedy still wins a lot: file compression (Huffman) and shortest paths (Dijkstra, #6) · 10 teaser + follow
// Coins are laid out right-to-left (Arabic reading order): the biggest on the right.
"use strict";
window.EPISODE = 14; // خوارزموسفير #14
const fmt = (n) => Math.round(n).toLocaleString("en-US");
function line(pts, col, lw, a, dash) { if (a <= 0 || pts.length < 2) return; A(a); ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function pill(x, y, w, h, txt, bg, fg, a, o = {}) { if (a <= 0) return; fillRR(x - w / 2, y - h / 2, w, h, h / 2, bg, a, o.sh || 10); if (o.stroke) strokeRR(x - w / 2, y - h / 2, w, h, h / 2, o.stroke, 3, a); T(txt, x, y + (o.dy || 3), { size: o.size || 40, fam: o.fam, color: fg, a }); }
function popPill(t, t0, x, y, w, h, txt, bg, fg, a, o = {}) { const s = pop(t, t0, 0.45); if (s <= 0) return; withT(x, y, s, s, 0, () => pill(0, 0, w, h, txt, bg, fg, a * clamp(s * 2), o)); }
// ---------- coins
const GOLD = ["#f6b73c", "#c98a10"], SILV = ["#d7dfe8", "#8a9bb0"], BRON = ["#e3a066", "#a8622a"];
const CK = { 25: [66, GOLD], 10: [58, SILV], 5: [52, BRON], 1: [44, SILV], 4: [60, GOLD], 3: [54, BRON] };
function coin(x, y, v, a, s = 1, o = {}) { if (a <= 0 || s <= 0) return; const [r, [c, e]] = CK[v]; withT(x, y, s, s, o.rot || 0, () => {
  circle(0, 6, r, hexA(e, 0.55), a); circle(0, 0, r, c, a, 10); ring(0, 0, r - 9, e, 3, a * 0.7); T(String(v), 0, 4, { size: r * 0.82, fam: "mono", color: "#3a2a12", a }); circle(-r * 0.38, -r * 0.42, r * 0.17, "#ffffff", a * 0.5); }); }
function fly(t, t0, x0, y0, x1, y1, d = 0.6, lift = 170) { const u = eio(P(t, t0, d)); return [lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(u * Math.PI) * lift, u]; }
function cross(x, y, r, a) { seg(x - r, y - r, x + r, y + r, C.red, 9, a); seg(x - r, y + r, x + r, y - r, C.red, 9, a); }

// ---------- hook: the change drawer; 30 one-coins (no), then 25 + 5 (two coins), then ⚠️ sometimes it fools you
const DR = [[25, 840], [10, 640], [5, 440], [1, 240]], DY = 1010, TRY = 800;
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(1) - 0.25, 0.35); if (ha <= 0) return;
  const tB = AT(0, "بأقل") - 0.1, tC = AT(0, "الحل") - 0.1, tD = AT(0, "يخدعك") - 0.15, g1 = tC + 0.35, g2 = tC + 1.1;
  const sh = tD < t ? Math.sin(t * 40) * 6 * imp(t, tD, 0.5) : 0;
  withT(sh, 0, 1, 1, 0, () => {
    fillRR(40, 560, 1000, 560, 30, "#ffffff", ha * 0.9, 18);
    // the amount due
    const rem = t < g1 + 0.6 ? 30 : t < g2 + 0.6 ? 5 : 0, done = rem === 0, bump = imp(t, g1 + 0.6, 0.4) + imp(t, g2 + 0.6, 0.4);
    T("🧾 الباقي:", 700, 650, { size: 44, color: C.navy, a: ha }); withT(450, 652, 1 + 0.2 * bump, 1 + 0.2 * bump, 0, () => T(done ? "0 ✓" : String(rem), 0, 0, { size: 78, fam: "mono", color: done ? C.teal : C.navy, a: ha }));
    // the tray
    fillRR(300, TRY - 40, 480, 110, 55, "#eef4f8", ha); strokeRR(300, TRY - 40, 480, 110, 55, C.line, 3, ha);
    // the drawer
    fillRR(110, DY - 80, 860, 150, 24, "#f4f8fb", ha); DR.forEach(([v, x], i) => { strokeRR(x - 90, DY - 72, 180, 134, 18, C.line, 3, ha); for (let k = 2; k >= 0; k--) coin(x, DY + 14 - k * 12, v, ha * (k ? 0.75 : 1), 0.92); });
    // the naive way: a stream of one-coins
    const nb = 1 - P(t, tC, 0.3); if (t >= tB && nb > 0) { for (let k = 0; k < 10; k++) { const t0 = tB + 0.1 + k * 0.17; if (t < t0) break; const [x, y] = fly(t, t0, 240, DY - 10, 420 + (k % 5) * 60, TRY + 10 - Math.floor(k / 5) * 22, 0.35, 120); coin(x, y, 1, ha * nb, 0.8); }
      popPill(t, tB + 0.6, 540, 898, 330, 60, "🐢 30 قطعة؟ ✗", C.red, "#fff", ha * nb, { size: 36 }); }
    // greedy: 25, then 5
    if (t >= g1) { const [x, y] = fly(t, g1, 840, DY - 10, 470, TRY + 10, 0.6); coin(x, y, 25, ha); }
    if (t >= g2) { const [x, y] = fly(t, g2, 440, DY - 10, 610, TRY + 10, 0.6); coin(x, y, 5, ha); }
    if (t >= g2 + 0.6) sparkle(540, TRY, g2 + 0.6, { n: 26, r: 260 });
    popPill(t, g2 + 0.7, 540, 898, 320, 60, "قطعتين ✓ ⚡", C.teal, "#fff", ha * (t >= g2 + 0.7 ? 1 : 0), { size: 38 });
    // ...but sometimes it fools you
    const w = pop(t, tD, 0.45); if (w > 0) withT(230, 640, w, w, -0.12, () => { fillRR(-130, -46, 260, 92, 22, C.red, ha * clamp(w * 2), 14); T("⚠️ أحياناً!", 0, 3, { size: 40, color: "#fff", a: ha * clamp(w * 2) }); });
  });
  KR(t < tB ? "surprised" : t < tC ? "thinking" : t < tD ? "happy" : "sad", 905, 1800, 310, { a: ha });
};
// ---------- the name card
SCENES.answer = (t) => {
  const s0 = L0(1) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const tc = AT(1, "Greedy") - 0.15, k = lerp(0.8, 1, back(P(t, tc, 0.45), 1.5)), q = clamp(P(t, tc, 0.2) * 2);
  withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-360, -125, 720, 250, 54, C.navy, q, 36);
    T("🤑", -230, -10, { size: 96, a: q }); T("Greedy", 90, -14, { size: 84, fam: "mono", color: "#fff", a: q });
    T("الخوارزمية الجشعة", 90, 66, { size: 38, color: "#9fe8e2", a: q * clamp(P(t, AT(1, "أي"), 0.3)) }); });
  sparkle(540, 780, tc + 0.05, { n: 34, r: 420 });
  popPill(t, AT(1, "الجشعه", "الجشعة") - 0.1, 540, 1075, 560, 108, "خود الأكبر هلق 🤑", C.teal, "#fff", ex, { size: 46, dy: 4 });
};

// ---------- coins 25/10/5/1 (lines 2-4): the rule, the coins, 30 = 25 + 5
const RK = [[25, 840], [10, 640], [5, 450], [1, 270]], RY = 700, TY = 1020;
SCENES.coins = (t) => {
  const a = P(t, L0(2) - 0.2, 0.3) * (1 - P(t, L0(5) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 560, 34, "#ffffff", a * 0.9, 18);
  const g1 = AT(4, "نأخذ") + 0.1, g2 = AT(4, "ثم") + 0.05, gx = g2 - 0.55;
  // line 2: the biggest is grabbed now, the rest ignored
  const lift = win(t, AT(2, "الأكبر") - 0.2, L1(2) + 0.1, 0.3), blind = win(t, AT(2, "ولا") - 0.1, L1(2) + 0.1, 0.3);
  RK.forEach(([v, x], i) => { const s = pop(t, L0(2) + 0.05 + i * 0.1, 0.45), nm = imp(t, [AT(3, "خمسة وعشرون"), AT(3, "وعشره", "وعشرة"), AT(3, "وخمسه", "وخمسة"), AT(3, "وواحد")][i] - 0.05, 0.5);
    const used = (v === 25 && t >= g1) || (v === 5 && t >= g2), dimR = i > 0 ? 1 - 0.55 * lift : 1, y = RY - (i === 0 ? 50 * lift : 0);
    if (i === 0 && lift > 0) halo(x, y, 140, hexA(C.gold, 0.45), a * lift);
    coin(x, y, v, a * dimR * (used ? 0.25 : 1), s * (1 + 0.22 * nm), { rot: v === 10 ? Math.sin(t * 50) * 0.12 * win(t, gx, gx + 0.45, 0.1) : 0 });
    if (v === 10 && t >= gx && t < gx + 0.5) cross(x, RY, 34, a * win(t, gx, gx + 0.5, 0.1));
    const lb = pop(t, L0(3) + 0.1, 0.4); if (lb > 0) T(v === 1 ? "ليرة" : "ليرة", x, RY + 92, { size: 26, color: C.mut, a: a * clamp(lb * 2) }); });
  if (lift > 0) { const q = a * lift; withT(840, 560, 1, 1, 0, () => { fillRR(-120, -32, 240, 64, 32, C.gold, q, 8); T("🤑 الأكبر هلق", 0, 2, { size: 32, color: "#fff", a: q }); }); }
  if (blind > 0) pill(450, 880, 440, 84, "🙈 ولا تفكير بالباقي", C.navy, "#fff", a * blind, { size: 38 });
  // line 4: the amount, the tray, the two picks
  if (t >= L0(4) - 0.2) { const q = a * P(t, L0(4) - 0.2, 0.3);
    const rem = t < g1 + 0.6 ? 30 : t < g2 + 0.6 ? 5 : 0, bump = imp(t, g1 + 0.6, 0.4) + imp(t, g2 + 0.6, 0.4);
    T("الباقي:", 760, 870, { size: 42, color: C.navy, a: q }); withT(560, 872, 1 + 0.2 * bump, 1 + 0.2 * bump, 0, () => T(rem === 0 ? "0 ✓" : String(rem), 0, 0, { size: 72, fam: "mono", color: rem === 0 ? C.teal : C.navy, a: q }));
    fillRR(300, TY - 52, 480, 112, 56, "#eef4f8", q); strokeRR(300, TY - 52, 480, 112, 56, C.line, 3, q);
    if (t >= g1) { const [x, y] = fly(t, g1, 840, RY, 620, TY, 0.6, 140); coin(x, y, 25, q); }
    if (t >= g2) { const [x, y] = fly(t, g2, 450, RY, 470, TY, 0.6, 140); coin(x, y, 5, q); }
    if (t >= g2 + 0.6) sparkle(540, TY, g2 + 0.6, { n: 28, r: 280 });
    if (t >= gx && t < gx + 0.6) { const qq = q * win(t, gx, gx + 0.6, 0.12); pill(640, 590, 260, 56, "10 أكبر من 5 ✗", C.red, "#fff", qq, { size: 28 }); }
    popPill(t, AT(4, "قطعتان") - 0.1, 540, 1205, 330, 88, "قطعتين ✓", C.teal, "#fff", a, { size: 46 }); }
};
// ---------- coins 1/3/4, amount 6 (lines 5-8): greedy 4+1+1 vs best 3+3, then the DP table
const FK = [[4, 800], [3, 620], [1, 440]], FY = 655, GR = 830, BR = 1000;
SCENES.fail = (t) => {
  const a = P(t, L0(5) - 0.2, 0.3) * (1 - P(t, L0(9) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 560, 34, "#ffffff", a * 0.9, 18);
  const named = [AT(5, "وأربعة"), AT(5, "وثلاثة"), AT(5, "واحد")];
  FK.forEach(([v, x], i) => { const s = pop(t, L0(5) + 0.1 + i * 0.1, 0.45), nm = imp(t, named[i] - 0.05, 0.5); coin(x, FY, v, a, s * (1 + 0.22 * nm)); });
  const tg = pop(t, AT(5, "والمبلغ") - 0.1, 0.45); if (tg > 0) withT(230, FY, tg, tg, 0, () => { fillRR(-110, -44, 220, 88, 44, C.navy, a * clamp(tg * 2), 10); T("🎯 6", 0, 3, { size: 48, fam: "mono", color: "#fff", a: a * clamp(tg * 2) }); });
  // the two rows
  const rows = P(t, L0(6) - 0.15, 0.3); if (rows > 0) { const q = a * rows;
    seg(110, 745, 970, 745, C.line, 3, q); seg(110, 915, 970, 915, C.line, 3, q);
    T("🤑 الجشع", 960, GR, { size: 36, color: C.red, align: "right", a: q });
    const bA = P(t, L0(7) - 0.15, 0.3); T("🎯 الأفضل", 960, BR, { size: 36, color: C.teal, align: "right", a: a * bA }); }
  const s1 = AT(6, "أربعه", "أربعة") - 0.1, s2 = AT(6, "واحدا") - 0.1, s3 = (s2 + AT(6, "ثلاث")) / 2 - 0.15, slots = [720, 600, 480], src = { 4: 800, 3: 620, 1: 440 };
  [[s1, 4], [s2, 1], [s3, 1]].forEach(([t0, v], k) => { if (t < t0) return; const [x, y] = fly(t, t0, src[v], FY, slots[k], GR, 0.55, 110); coin(x, y, v, a, 0.86); });
  const mis = win(t, L0(8) - 0.1, L0(9), 0.3); if (mis > 0) { ring(720, GR, 62 + 6 * Math.sin(t * 8), C.red, 6, a * mis); pill(720, GR - 95, 230, 54, "هون الغلطة 😬", C.red, "#fff", a * mis, { size: 28 }); }
  if (t >= s3 + 0.5) { const x = Math.sin(t * 30) * 5 * imp(t, s3 + 0.55, 0.5); withT(x, 0, 1, 1, 0, () => popPill(t, s3 + 0.55, 270, GR, 220, 78, "3 قطع ✗", C.red, "#fff", a, { size: 40 })); }
  const b1 = AT(7, "ثلاثة ") - 0.1, b2 = AT(7, "وثلاثه", "وثلاثة") - 0.1;
  [[b1, 0], [b2, 1]].forEach(([t0, k]) => { if (t < t0) return; const [x, y] = fly(t, t0, 620, FY, slots[k], BR, 0.55, 110); coin(x, y, 3, a, 0.86); });
  if (t >= b2 + 0.5) { popPill(t, b2 + 0.55, 270, BR, 240, 78, "قطعتين ✓", C.teal, "#fff", a, { size: 40 }); sparkle(600, BR, b2 + 0.55, { n: 26, r: 240 }); }
  // line 8: DP for every amount 0..6: the fewest coins
  const dt = AT(8, "وهنا") - 0.1, da = pop(t, dt, 0.45); if (da > 0) { const q = a * clamp(da * 2), VAL = [0, 1, 2, 1, 1, 2, 2];
    T("🧠 DP", 985, 1200, { size: 34, color: C.navy, align: "right", a: q });
    VAL.forEach((v, j) => { const x = 790 - j * 98, on = t >= dt + 0.3 + j * 0.16, f = imp(t, dt + 0.3 + j * 0.16, 0.4);
      withT(x, 1200, 1 + 0.15 * f, 1 + 0.15 * f, 0, () => { fillRR(-43, -48, 86, 96, 16, on ? (j === 6 ? C.gold : C.teal) : "#ffffff", q, 8); strokeRR(-43, -48, 86, 96, 16, on ? "#ffffff" : C.line, 3, q);
        T(String(j), 0, -26, { size: 22, fam: "mono", color: on ? "#ffffff" : C.mut, a: q }); T(on ? String(v) : "؟", 0, 14, { size: 40, fam: on ? "mono" : undefined, color: on ? "#ffffff" : C.mut, a: q }); }); });
    if (t >= dt + 0.3 + 6 * 0.16) sparkle(790 - 6 * 98, 1200, dt + 0.3 + 6 * 0.16, { n: 22, r: 200 }); }
};
// ---------- line 9: greedy wins a lot: Huffman compression, Dijkstra
const HF = { d: [-380, 120, "d 1"], c: [-275, 120, "c 1"], b: [-160, 120, "b 2"], a: [-40, 120, "a 5"], n1: [-327, 30, "2"], n2: [-245, -50, "4"], n3: [-140, -125, "9"] };
const HE = [["n1", "d"], ["n1", "c"], ["n2", "n1"], ["n2", "b"], ["n3", "n2"], ["n3", "a"]];
const GN = [[-360, 40], [-200, -50], [-200, 110], [-10, 20], [170, -60], [340, 40]], GE = [[0, 1, 4], [0, 2, 2], [1, 3, 5], [2, 3, 3], [1, 4, 9], [3, 5, 4], [4, 5, 2], [3, 4, 6]], GP = [0, 2, 3, 5];
SCENES.uses = (t) => {
  const s0 = L0(9) - 0.25, s1 = SCN.teaser.t0 - 0.15; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const h0 = AT(9, "ضغط") - 0.2, e1 = pop(t, L0(9) - 0.1, 0.5); if (e1 > 0) withT(540, 760, e1, e1, 0, () => { const q = a * clamp(e1 * 2); fillRR(-440, -190, 880, 380, 40, "#ffffff", q, 24); strokeRR(-440, -190, 880, 380, 40, C.line, 3, q);
    T("🗜️ ضغط الملفات", 400, -145, { size: 36, color: C.navy, align: "right", a: q });
    // Huffman: always merge the two smallest
    const st = (k) => P(t, h0 + 0.3 + k * 0.45, 0.35), show = { d: 1, c: 1, b: 1, a: 1, n1: st(0), n2: st(1), n3: st(2) };
    HE.forEach(([p, c]) => { const u = show[p]; if (u > 0) line([[HF[p][0], HF[p][1] + 20], [lerp(HF[p][0], HF[c][0], u), lerp(HF[p][1] + 20, HF[c][1] - 22, u)]], C.teal2, 4, q); });
    Object.entries(HF).forEach(([k, [x, y, s]]) => { const u = show[k]; if (u <= 0) return; const leaf = s.length > 1; withT(x, y, eo(u), eo(u), 0, () => { fillRR(leaf ? -44 : -30, -24, leaf ? 88 : 60, 48, 24, leaf ? C.navy : C.teal, q, 6); T(s, 0, 2, { size: 26, fam: "mono", color: "#fff", a: q }); }); });
    T("الأصغرين أول 🤑", -200, 175, { size: 26, color: C.mut, a: q * st(0) });
    // the file shrinks
    const sz = lerp(100, 58, eio(P(t, h0 + 1.6, 0.8)));
    T("📄 قبل", 380, -40, { size: 30, color: C.mut, align: "right", a: q }); fillRR(60, -20, 330, 34, 17, hexA(C.teal2, 0.3), q); T("100%", 225, -2, { size: 24, fam: "mono", color: C.navy, a: q });
    T("🗜️ بعد", 380, 70, { size: 30, color: C.teal, align: "right", a: q }); fillRR(390 - 330 * sz / 100, 90, 330 * sz / 100, 34, 17, C.teal, q); T(`${Math.round(sz)}%`, 390 - 330 * sz / 200, 108, { size: 24, fam: "mono", color: "#fff", a: q }); });
  const d0 = AT(9, "Dijkstra") - 0.3, e2 = pop(t, d0, 0.5); if (e2 > 0) withT(540, 1170, e2, e2, 0, () => { const q = a * clamp(e2 * 2); fillRR(-440, -160, 880, 320, 40, C.navy, q, 24);
    T("🗺️ Dijkstra", -400, -118, { size: 34, fam: "mono", color: C.teal, align: "left", a: q }); pill(360, -118, 90, 46, "#6", C.card2, "#9fe8e2", q, { size: 26, fam: "mono" });
    const pk = (i, j) => { for (let k = 0; k < GP.length - 1; k++) if ((GP[k] === i && GP[k + 1] === j) || (GP[k] === j && GP[k + 1] === i)) return k; return -1; };
    GE.forEach(([i, j, w]) => { const k = pk(i, j), on = k >= 0 ? P(t, d0 + 0.55 + k * 0.3, 0.3) : 0;
      line([GN[i], GN[j]], on > 0 ? C.teal : "#4d6a8f", on > 0 ? 8 : 4, q); T(String(w), (GN[i][0] + GN[j][0]) / 2, (GN[i][1] + GN[j][1]) / 2 - 16, { size: 22, fam: "mono", color: "#c8d6e5", a: q }); });
    GN.forEach(([x, y], i) => { const k = GP.indexOf(i), on = k >= 0 && t >= d0 + 0.4 + k * 0.3; circle(x, y, 22, on ? C.teal : "#2a5179", q); ring(x, y, 22, on ? "#ffffff" : "#6f8db3", 3, q); }); });
  popPill(t, L1(9) - 0.9, 600, 1395, 620, 90, "سريع… بس مش دايماً الأصح ⚖️", C.teal, "#fff", a, { size: 36 });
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
function hostPose(t) { const c4 = AT(4, "قطعتان") - 0.1, c7 = AT(7, "وثلاثه", "وثلاثة") + 0.45;
  const seq = [[SCN.coins.t0 + 0.1, "walking"], [SCN.coins.t0 + 1.8, "front"], [L0(3), "presenting"], [L0(4), "working"], [c4, "celebrating"], [c4 + 1.3, "happy"], [L0(5), "thinking"], [L0(6), "presenting"], [AT(6, "ثلاث") - 0.1, "sad"], [L0(7), "idea"], [c7, "celebrating"], [c7 + 1.3, "happy"], [L0(8), "angry"], [AT(8, "وهنا") - 0.1, "studying"], [L0(9), "hero"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.coins.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "answer", "coins", "fail", "uses", "teaser", "khwarizmo"];

window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  const tB = AT(0, "بأقل") - 0.1, tC = AT(0, "الحل") - 0.1, tD = AT(0, "يخدعك") - 0.15;
  ev(0.02, "hit"); for (let k = 0; k < 10; k++) ev(tB + 0.1 + k * 0.17 + 0.33, "tick", k); ev(tB + 0.6, "no", 0);
  ev(tC, "swish", 1); ev(tC + 0.35, "swish", 2); ev(tC + 0.95, "drop", 1); ev(tC + 1.1, "swish", 3); ev(tC + 1.7, "drop", 2); ev(tC + 1.8, "found", 4); ev(tD, "no", 1); ev(tD + 0.05, "hit", 1);
  const tc = AT(1, "Greedy") - 0.15; ev(tc - 0.05, "flip", 1); ev(tc + 0.05, "found", 9); ev(AT(1, "الجشعه", "الجشعة") - 0.1, "pop");
  for (let i = 0; i < 4; i++) ev(L0(2) + 0.05 + i * 0.1, "pop", i); ev(AT(2, "الأكبر") - 0.2, "rise", 1); ev(AT(2, "ولا") - 0.1, "card");
  [AT(3, "خمسة وعشرون"), AT(3, "وعشره", "وعشرة"), AT(3, "وخمسه", "وخمسة"), AT(3, "وواحد")].forEach((x, i) => ev(x - 0.05, "tick", i));
  { const g1 = AT(4, "نأخذ") + 0.1, g2 = AT(4, "ثم") + 0.05; ev(L0(4) - 0.2, "card"); ev(g1, "swish", 1); ev(g1 + 0.6, "drop", 1); ev(g2 - 0.55, "no", 2); ev(g2, "swish", 2); ev(g2 + 0.6, "drop", 2); ev(AT(4, "قطعتان") - 0.1, "found", 5); }
  for (let i = 0; i < 3; i++) ev(L0(5) + 0.1 + i * 0.1, "pop", i); ev(AT(5, "والمبلغ") - 0.1, "card");
  { const s1 = AT(6, "أربعه", "أربعة") - 0.1, s2 = AT(6, "واحدا") - 0.1, s3 = (s2 + AT(6, "ثلاث")) / 2 - 0.15; [s1, s2, s3].forEach((x, i) => { ev(x, "swish", i); ev(x + 0.55, "drop", i); }); ev(s3 + 0.55, "no", 1); }
  { const b1 = AT(7, "ثلاثة ") - 0.1, b2 = AT(7, "وثلاثه", "وثلاثة") - 0.1; [b1, b2].forEach((x, i) => { ev(x, "swish", i + 3); ev(x + 0.55, "drop", i + 3); }); ev(b2 + 0.55, "found", 6); ev(b2 + 0.65, "rise", 1); }
  ev(L0(8) - 0.1, "no", 2); { const dt = AT(8, "وهنا") - 0.1; ev(dt, "card"); for (let j = 0; j < 7; j++) ev(dt + 0.3 + j * 0.16, "tick", j); ev(dt + 0.3 + 6 * 0.16, "found", 7); }
  ev(L0(9) - 0.1, "card"); for (let k = 0; k < 3; k++) ev(AT(9, "ضغط") + 0.1 + k * 0.45, "pop", k); ev(AT(9, "Dijkstra") - 0.3, "card", 1); for (let k = 0; k < 4; k++) ev(AT(9, "Dijkstra") + 0.1 + k * 0.3, "tick", k); ev(L1(9) - 0.9, "pop", 3);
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
