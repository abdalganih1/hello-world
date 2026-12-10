// Binary Search Tree reel (خوارزموسفير #17). Hook: search/add/delete among a million numbers in 20 steps.
// Lines: 0 hook · 1 the name · 2 each node has two branches: smaller left, bigger right · 3 search 40: root 50, smaller, go left ·
// 4 bigger than 30, go right: found in 3 steps · 5 inserting walks the same way and hangs the new node where it stops ·
// 6 a million numbers: 20 comparisons, each step cuts half · 7 sorted input makes a long slow stick ·
// 8 so there are self-balancing trees like AVL · 9 database indexes build on the idea (B-Tree) · 10 teaser + follow
"use strict";
window.EPISODE = 17; // خوارزموسفير #17
const fmt = (n) => Math.round(n).toLocaleString("en-US");
function pill(x, y, w, h, txt, bg, fg, a, o = {}) { if (a <= 0) return; fillRR(x - w / 2, y - h / 2, w, h, h / 2, bg, a, o.sh || 10); T(txt, x, y + (o.dy || 3), { size: o.size || 40, fam: o.fam, color: fg, a }); }
function popPill(t, t0, x, y, w, h, txt, bg, fg, a, o = {}) { const s = pop(t, t0, 0.45); if (s <= 0) return; withT(x, y, s, s, 0, () => pill(0, 0, w, h, txt, bg, fg, a * clamp(s * 2), o)); }
// a tree node
function node(x, y, v, col, a, o = {}) { if (a <= 0) return; const r = o.r || 44;
  if (o.glow) halo(x, y, r * 2.6, hexA(o.glowCol || C.teal, 0.45), a * o.glow);
  circle(x, y, r, col, a, 8); if (o.ring) ring(x, y, r + 9, o.ring, 6, a); T(String(v), x, y + 2, { size: o.size || 40, fam: "mono", color: "#fff", a }); }
const edge = (p, q, col, lw, a) => seg(p[0], p[1], q[0], q[1], col, lw, a);

// ---------- hook: scanning a million numbers one by one vs. a tree that walks down 20 levels
const HV = ["83", "17", "62", "5", "29", "…", "71", "40", "56"], AX = (i) => 960 - i * 100;
const MT = [[540, 870], [380, 945], [700, 945], [300, 1020], [460, 1020], [620, 1020], [780, 1020]];
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(1) - 0.25, 0.35); if (ha <= 0) return;
  const tS = AT(0, "مليون") - 0.1, tF = AT(0, "هناك") - 0.1, tE = AT(0, "بعشرين") - 0.1;
  fillRR(40, 560, 1000, 560, 30, "#ffffff", ha * 0.9, 18); T("📋 1,000,000 رقم", 110, 608, { size: 30, color: C.mut, align: "left", a: ha });
  popPill(t, 0.4, 905, 608, 150, 54, "🔍 40", C.gold, "#fff", ha, { size: 30 });
  const sc = t >= tS && t < tF + 0.2, k = Math.floor(Math.max(0, t - tS) / 0.11) % HV.length;
  HV.forEach((n, i) => { const x = AX(i), hit = sc && i === k, pa = pop(t, 0.05 + i * 0.05, 0.4);
    if (pa <= 0) return; withT(x, 690, pa, pa, 0, () => { fillRR(-45, -40, 90, 80, 14, hit ? C.redSoft : "#f2f7fa", ha); strokeRR(-45, -40, 90, 80, 14, hit ? C.red : C.line, 3, ha); T(n, 0, 2, { size: n === "…" ? 34 : 30, fam: "mono", color: hit ? C.red : C.navy, a: ha }); }); });
  if (sc) ring(AX(k), 690, 58, C.red, 5, ha);
  const r = pop(t, tS, 0.45); if (r > 0) withT(540, 800, r, r, 0, () => { const q = ha * clamp(r * 2); fillRR(-300, -40, 600, 80, 40, C.redSoft, q, 8); strokeRR(-300, -40, 600, 80, 40, hexA(C.red, 0.5), 3, q); T(`🐢 مقارنات: ${fmt(1e6 * eo(P(t, tS + 0.2, 2.4)))}`, 0, 3, { size: 36, color: C.red, a: q }); });
  // the tree: walks down one level per step
  const la = ha * P(t, tF - 0.2, 0.3); if (la > 0) { const path = [0, 1, 4], st = (j) => tF + 0.4 + j * 0.35;
    [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([p, c]) => { const on = path.includes(c) && t >= st(path.indexOf(c)); edge(MT[p], MT[c], on ? C.gold : C.line, on ? 7 : 4, la); });
    MT.forEach((p, i) => { const j = path.indexOf(i), on = j >= 0 && t >= st(j), dim = j < 0 && t >= st(1) ? 0.35 : 1; node(p[0], p[1], "", on ? C.gold : C.teal2, la * dim, { r: 24, glow: on ? imp(t, st(j), 0.6) : 0, glowCol: C.gold }); });
    T("🌳", 975, 880, { size: 44, a: la }); }
  popPill(t, tE, 540, 1085, 340, 64, "⚡ 20 خطوة بس", C.teal, "#fff", ha, { size: 34 });
  KR(t < tS ? "thinking" : t < tF ? "sad" : "happy", 905, 1800, 310, { a: ha });
};
// ---------- the name card
SCENES.answer = (t) => {
  const s0 = L0(1) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const tc = AT(1, "Binary") - 0.15, k = lerp(0.8, 1, back(P(t, tc, 0.45), 1.5)), q = clamp(P(t, tc, 0.2) * 2);
  withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-450, -125, 900, 250, 54, C.navy, q, 36);
    T("🌳", -360, -12, { size: 84, a: q }); T("Binary Search Tree", 60, -14, { size: 54, fam: "mono", color: "#fff", a: q });
    T("شجرة البحث الثنائية", 60, 66, { size: 38, color: "#9fe8e2", a: q * clamp(P(t, AT(1, "أي"), 0.3)) }); });
  sparkle(540, 780, tc + 0.05, { n: 34, r: 440 });
  popPill(t, AT(1, "الثنائيه", "الثنائية") - 0.1, 540, 1075, 560, 104, "🌿 كل عقدة إلها فرعين", C.teal, "#fff", ex, { size: 40 });
};

// ---------- lines 2-5: the tree, the rule, searching 40, inserting 35
const TV = [50, 30, 70, 20, 40, 60, 80], TP = [[540, 660], [300, 800], [780, 800], [180, 940], [420, 940], [660, 940], [900, 940]], TE = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
const SLOT = [330, 1065], PR = [0, 1, 4], HOME = [900, 640], off = (p) => [p[0] + 78, p[1] - 56], chip = (f, g, u) => [lerp(f[0], g[0], u), lerp(f[1], g[1], u)];
SCENES.tree = (t) => {
  const a = P(t, L0(2) - 0.2, 0.3) * (1 - P(t, L0(6) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18);
  const pt = (i) => L0(2) + (i === 0 ? 0.1 : i < 3 ? 0.45 + (i - 1) * 0.12 : 0.8 + (i - 3) * 0.1), tB = AT(2, "فرعان") - 0.1;
  // line 2: smaller left, bigger right
  const tL = AT(2, "الأصغر", "الاصغر") - 0.1, tR = AT(2, "والأكبر", "والاكبر") - 0.1, rg = 1 - P(t, L0(3) - 0.2, 0.3);
  { const u = P(t, tL, 0.3) * rg; if (u > 0) fillRR(110, 740, 410, 260, 34, hexA(C.teal, 0.12), a * u); const v = P(t, tR, 0.3) * rg; if (v > 0) fillRR(560, 740, 410, 260, 34, hexA(C.gold, 0.14), a * v); }
  popPill(t, tL, 255, 610, 300, 56, "أصغر من 50 ⬅️", C.teal, "#fff", a * rg, { size: 30 });
  popPill(t, tR, 825, 610, 300, 56, "➡️ أكبر من 50", "#d99a1e", "#fff", a * rg, { size: 30 });
  // line 3-4: the search for 40
  const s1 = AT(3, "الجذر") - 0.1, s2 = AT(3, "فنذهب") - 0.1, s3 = AT(4, "فنذهب") - 0.1, tF = AT(4, "وجدناه") - 0.1, sEnd = L0(5) - 0.15;
  const inS = t >= L0(3) && t < sEnd, step = t < s2 ? 0 : t < s3 ? 1 : 2;
  const gone = (i) => { if (!inS) return 1; if (t >= s2 && [2, 5, 6].includes(i)) return 0.3; if (t >= s3 && i === 3) return 0.3; return 1; };
  const inI = t >= L0(5) - 0.05, h0 = AT(5, "نمشي") - 0.1, hop = (j) => h0 + j * 0.45, tH = AT(5, "نعلقه") - 0.1, road = [TP[0], TP[1], TP[4], SLOT], hang = inI ? eo(P(t, tH, 0.4)) : 0;
  let k5 = -1; road.forEach((_, j) => { if (t >= hop(j)) k5 = j; });
  const roadOn = inI && t < tH + 0.6 ? 1 - P(t, tH + 0.3, 0.3) : 0;
  TE.forEach(([p, c]) => { const pa = P(t, pt(c) - 0.05, 0.25), hot = inS && ((c === 1 && t >= s2) || (c === 4 && t >= s3)), ri = roadOn > 0 && ((c === 1 && k5 >= 1) || (c === 4 && k5 >= 2));
    edge(TP[p], TP[c], hot ? C.gold : C.line, hot ? 8 : 5, a * pa * Math.min(gone(p), gone(c))); if (ri) edge(TP[p], TP[c], C.teal, 8, a * roadOn); });
  if (hang > 0) edge(TP[4], SLOT, C.teal, 6, a * hang);
  const hb = imp(t, tB, 0.8); if (hb > 0) { edge(TP[0], TP[1], C.teal, 8, a * hb); edge(TP[0], TP[2], C.teal, 8, a * hb); }
  TV.forEach((v, i) => { const s = pop(t, pt(i), 0.45); if (s <= 0) return; const found = inS && i === 4 && t >= tF, onp = inS && PR.indexOf(i) >= 0 && PR.indexOf(i) <= step && t >= s1;
    withT(TP[i][0], TP[i][1], s, s, 0, () => node(0, 0, v, found ? C.teal : onp ? "#d99a1e" : i === 0 ? C.navy : C.teal2, a * clamp(s * 2) * gone(i), { ring: found ? C.teal : 0, glow: found ? imp(t, tF, 0.9) : 0 })); });
  if (inS && t >= L0(3) + 0.05) { // the probe chip "40" rides next to the current node
    const tg = [s1, s2, s3], k = step, [x, y] = chip(k ? off(TP[PR[k - 1]]) : HOME, off(TP[PR[k]]), eio(P(t, tg[k], 0.35)));
    const s = pop(t, L0(3) + 0.05, 0.45), cq = a * clamp(s * 2) * (1 - P(t, tF + 0.2, 0.3)); if (cq > 0) withT(x, y, s, s, 0, () => { fillRR(-46, -32, 92, 64, 16, C.gold, cq, 8); T("40", 0, 2, { size: 34, fam: "mono", color: "#fff", a: cq }); });
    if (t >= s1) ring(TP[PR[k]][0], TP[PR[k]][1], 56, C.gold, 5, a * (t >= tF ? 0 : 1));
    const d1 = win(t, AT(3, "أصغر") - 0.1, s2 + 0.4, 0.12); if (d1 > 0) T("⬅️", TP[0][0] - 110, TP[0][1] - 30, { size: 46, a: a * d1 });
    const d2 = win(t, AT(4, "أكبر") - 0.1, s3 + 0.4, 0.12); if (d2 > 0) T("➡️", TP[1][0], TP[1][1] + 75, { size: 40, a: a * d2 });
    popPill(t, s1, 860, 1080, 230, 56, `🔍 خطوة ${step + 1}`, "#d99a1e", "#fff", a * (1 - P(t, tF, 0.2)), { size: 28 });
    if (t >= tF) sparkle(TP[4][0], TP[4][1], tF, { n: 22, r: 160 });
    popPill(t, tF + 0.15, 700, 1080, 420, 70, "✓ 3 خطوات من 7", C.teal, "#fff", a, { size: 34 }); }
  // line 5: insert 35 along the same road
  if (inI) { const k = k5;
    const ss = P(t, hop(3) - 0.2, 0.3); if (ss > 0 && t < tH + 0.3) { ctx.save(); ctx.setLineDash([10, 9]); ring(SLOT[0], SLOT[1], 44, C.teal, 4, a * ss); ctx.restore(); }
    const s = pop(t, L0(5) + 0.05, 0.45); if (s > 0) { const tgt = (j) => (j === 3 ? SLOT : off(road[j])), [x, y] = k < 0 ? HOME : chip(k ? tgt(k - 1) : HOME, tgt(k), eio(P(t, hop(k), 0.35)));
      if (hang > 0) node(SLOT[0], SLOT[1], 35, C.teal, a, { glow: imp(t, tH + 0.3, 0.9) });
      else withT(x, y, s, s, 0, () => { fillRR(-46, -32, 92, 64, 16, C.teal, a * clamp(s * 2), 8); T("35", 0, 2, { size: 34, fam: "mono", color: "#fff", a: a * clamp(s * 2) }); }); }
    if (hang > 0) sparkle(SLOT[0], SLOT[1], tH + 0.3, { n: 20, r: 150 });
    popPill(t, tH + 0.5, 720, 1070, 340, 64, "📌 علّقناها هون", C.teal, "#fff", a, { size: 32 }); }
};
// ---------- line 6: a million numbers, 20 comparisons, each step cuts half
const BD = 6, BX = (k, i) => 540 + (i + 0.5 - (1 << k) / 2) * (880 / (1 << k)), BY = (k) => 630 + k * 72, BITS = [0, 1, 1, 0, 1];
SCENES.big = (t) => {
  const a = P(t, L0(6) - 0.2, 0.3) * (1 - P(t, L0(7) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18);
  const t0 = L0(6) + 0.3, dur = Math.max(2.6, AT(6, "لأن", "لان") - t0 + 0.6), d = Math.min(BD - 1, Math.floor(clamp((t - t0) / dur) * BD)), pidx = [0];
  for (let k = 1; k < BD; k++) pidx.push(pidx[k - 1] * 2 + BITS[k - 1]);
  const alive = (k, i) => { const dd = Math.min(d, k); return i >> (k - dd) === pidx[dd]; }, onp = (k, i) => k <= d && pidx[k] === i;
  for (let k = 1; k < BD; k++) for (let i = 0; i < 1 << k; i++) { const p = i >> 1; edge([BX(k - 1, p), BY(k - 1)], [BX(k, i), BY(k)], onp(k, i) ? C.gold : C.line, onp(k, i) ? 6 : 2.5, a * (alive(k, i) ? 1 : 0.18)); }
  for (let k = 0; k < BD; k++) for (let i = 0; i < 1 << k; i++) circle(BX(k, i), BY(k), Math.max(6, 22 - 3.4 * k), onp(k, i) ? "#d99a1e" : C.teal2, a * (alive(k, i) ? 1 : 0.18));
  if (t >= t0) { const k = d; ring(BX(k, pidx[k]), BY(k), Math.max(6, 22 - 3.4 * k) + 10, C.gold, 4, a); }
  const tc = AT(6, "تلغي") - 0.1, sc = win(t, tc, tc + 1.4, 0.15); if (sc > 0) { const y = BY(Math.min(d + 1, BD - 1)) - 36; T("✂️", lerp(980, 120, P(t, tc, 1.3)), y, { size: 52, a: a * sc }); }
  const c = t < t0 ? 0 : Math.min(20, 1 + Math.floor(19 * clamp((t - t0) / dur))), left = c >= 20 ? 1 : 1e6 / 2 ** Math.max(0, c - 1);
  popPill(t, t0 - 0.1, 300, 1068, 340, 70, `🔍 مقارنة: ${c}`, C.navy, "#fff", a, { size: 34 });
  popPill(t, t0, 760, 1068, 380, 70, `باقي: ${fmt(left)}`, c >= 20 ? C.teal : C.redSoft, c >= 20 ? "#fff" : C.red, a, { size: 34 });
  if (c >= 20) T("✓", 990, 1070, { size: 40, color: C.teal, a });
};
// ---------- lines 7-8: sorted input becomes a stick; a self-balancing tree fixes it
const SV = [10, 20, 30, 40, 50], SPOS = (i) => [180 + 150 * i, 640 + 95 * i], BPOS = [[220, 940], [330, 800], [540, 660], [750, 800], [860, 940]];
const SPAR = [-1, 0, 1, 2, 3], BPAR = [1, 2, -1, 2, 3];
SCENES.stick = (t) => {
  const a = P(t, L0(7) - 0.2, 0.3) * (1 - P(t, L0(9) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18);
  const tI = AT(7, "الأرقام", "الارقام") - 0.2, tS = AT(7, "عصا") - 0.1, tW = tS + 0.1, tB = AT(8, "توازن") - 0.2, m = eio(P(t, tB, 0.8));
  const pos = SV.map((_, i) => { const s = SPOS(i), b = BPOS[i]; return [lerp(s[0], b[0], m), lerp(s[1], b[1], m)]; });
  SV.forEach((_, i) => { if (SPAR[i] >= 0 && t >= tI + i * 0.3 + 0.15) edge(pos[SPAR[i]], pos[i], m > 0 ? C.line : C.red, 5, a * (1 - m) * (t >= tS ? 1 : 0.7)); if (BPAR[i] >= 0) edge(pos[BPAR[i]], pos[i], C.teal2, 5, a * m); });
  SV.forEach((v, i) => { const s = pop(t, L0(7) + 0.1 + i * 0.08, 0.4), g = 1 - P(t, tI + i * 0.3 - 0.1, 0.15); if (s <= 0 || g <= 0) return;
    withT(960 - (4 - i) * 95, 620, s, s, 0, () => { fillRR(-40, -30, 80, 60, 14, C.navy, a * clamp(s * 2) * g, 6); T(String(v), 0, 2, { size: 30, fam: "mono", color: "#fff", a: a * clamp(s * 2) * g }); }); });
  // walking down the stick
  const wk = t >= tW && t < tB, j = Math.min(4, Math.floor(Math.max(0, t - tW) / 0.32));
  SV.forEach((v, i) => { const s = pop(t, tI + i * 0.3, 0.4); if (s <= 0) return; const drop = (1 - eo(P(t, tI + i * 0.3, 0.35))) * 60;
    withT(pos[i][0], pos[i][1] - drop, s, s, 0, () => node(0, 0, v, m > 0.5 ? (i === 2 ? C.navy : C.teal2) : wk && i <= j ? C.red : C.teal2, a * clamp(s * 2))); });
  if (wk) ring(pos[j][0], pos[j][1], 56, C.red, 5, a);
  popPill(t, tS, 840, 640, 230, 60, "🥢 عصاية", C.red, "#fff", a * (1 - P(t, tB, 0.3)), { size: 32 });
  popPill(t, tW + 0.6, 470, 1095, 560, 60, "🐢 صارت متل القائمة المرتبطة", C.red, "#fff", a * (1 - P(t, tB, 0.3)), { size: 30 });
  const bal = pop(t, tB + 0.3, 0.5); if (bal > 0) withT(870, 650, bal, bal, Math.sin(t * 3) * 0.08, () => T("⚖️", 0, 0, { size: 70, a: a * clamp(bal * 2) }));
  popPill(t, AT(8, "AVL") - 0.15, 540, 1070, 280, 80, "AVL ⚖️", C.teal, "#fff", a, { size: 40, fam: "mono" });
  popPill(t, tB + 0.9, 210, 660, 230, 56, "⚡ 3 خطوات", C.navy, "#fff", a, { size: 28 });
};
// ---------- line 9: database indexes (a B-Tree)
const BB = [[540, 800, ["30", "60"]], [250, 950, ["10", "20"]], [540, 950, ["40", "50"]], [830, 950, ["70", "80"]]];
SCENES.uses = (t) => {
  const s0 = L0(9) - 0.25, s1 = SCN.teaser.t0 - 0.15; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18); T("🗄️ 10,000,000 صف", 110, 608, { size: 30, color: C.mut, align: "left", a });
  const q0 = pop(t, L0(9) - 0.05, 0.45); if (q0 > 0) withT(540, 680, q0, q0, 0, () => { const q = a * clamp(q0 * 2); fillRR(-330, -40, 660, 80, 40, C.navy, q, 10); T("WHERE id = 40", 30, 2, { size: 36, fam: "mono", color: "#9fe8e2", a: q }); T("🔍", -270, 2, { size: 36, a: q }); });
  const tf = AT(9, "فهارس") - 0.2, h1 = tf + 0.3, h2 = tf + 0.75, h3 = tf + 1.15;
  const ta = P(t, tf - 0.4, 0.35); if (ta > 0) { T("📇 Index · B-Tree", 960, 760, { size: 26, fam: "mono", color: C.mut, align: "right", a: a * ta });
    [[0, 1, -90], [0, 2, 0], [0, 3, 90]].forEach(([p, c, ox]) => { const hot = c === 2 && t >= h2; seg(BB[p][0] + ox, BB[p][1] + 35, BB[c][0], BB[c][1] - 35, hot ? C.gold : C.line, hot ? 7 : 4, a * ta); });
    BB.forEach(([x, y, ks], b) => { const s = pop(t, tf - 0.4 + b * 0.1, 0.4); if (s <= 0) return; withT(x, y, s, s, 0, () => { const q = a * clamp(s * 2);
      ks.forEach((kk, j) => { const hit = (b === 0 && t >= h1 && t < h2 + 0.2) || (b === 2 && j === 0 && t >= h3), on = b === 2 && t >= h2;
        fillRR(-90 + j * 90, -35, 88, 70, 12, hit ? (b === 2 ? C.teal : "#d99a1e") : on ? C.tealSoft : "#f2f7fa", q, 4); strokeRR(-90 + j * 90, -35, 88, 70, 12, hit ? "#d99a1e" : C.line, 3, q);
        T(kk, -46 + j * 90, 2, { size: 32, fam: "mono", color: hit ? "#fff" : C.navy, a: q }); }); }); }); }
  if (t >= h3) sparkle(BB[2][0] - 46, BB[2][1], h3, { n: 18, r: 130 });
  popPill(t, h3 + 0.25, 540, 1075, 560, 76, "⚡ 3 خطوات بدل 10 مليون", C.teal, "#fff", a, { size: 34 });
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
function hostPose(t) { const f4 = AT(4, "وجدناه") - 0.1;
  const seq = [[SCN.tree.t0 + 0.1, "walking"], [SCN.tree.t0 + 1.8, "presenting"], [L0(3), "thinking"], [f4, "celebrating"], [f4 + 1.3, "happy"], [L0(5), "working"], [L0(6), "surprised"], [L0(6) + 2.2, "hero"], [AT(7, "عصا") - 0.1, "sad"], [L0(8), "idea"], [L0(9), "presenting"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.tree.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "answer", "tree", "big", "stick", "uses", "teaser", "khwarizmo"];

window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  const tS = AT(0, "مليون") - 0.1, tF = AT(0, "هناك") - 0.1;
  ev(0.02, "hit"); ev(0.4, "pop", 2); for (let i = 0; i < 9; i++) ev(0.05 + i * 0.05, "tick", i); ev(tS, "no", 0); for (let k = 0; k < 10; k++) ev(tS + 0.2 + k * 0.22, "tick", k % 9);
  ev(tF - 0.2, "card"); for (let j = 0; j < 3; j++) ev(tF + 0.4 + j * 0.35, "pop", j); ev(AT(0, "بعشرين") - 0.1, "found", 5);
  const tc = AT(1, "Binary") - 0.15; ev(tc - 0.05, "flip", 1); ev(tc + 0.05, "found", 9); ev(AT(1, "الثنائيه", "الثنائية") - 0.1, "pop");
  ev(L0(2) + 0.1, "drop", 1); ev(L0(2) + 0.45, "pop", 1); ev(L0(2) + 0.57, "pop", 2); for (let i = 0; i < 4; i++) ev(L0(2) + 0.8 + i * 0.1, "tick", i);
  ev(AT(2, "فرعان") - 0.1, "swish", 1); ev(AT(2, "الأصغر", "الاصغر") - 0.1, "card"); ev(AT(2, "والأكبر", "والاكبر") - 0.1, "card");
  ev(L0(3) + 0.05, "pop", 3); ev(AT(3, "الجذر") - 0.1, "swish", 2); ev(AT(3, "أصغر") - 0.1, "tick", 4); ev(AT(3, "فنذهب") - 0.1, "swish", 3);
  ev(AT(4, "أكبر") - 0.1, "tick", 6); ev(AT(4, "فنذهب") - 0.1, "swish", 4); ev(AT(4, "وجدناه") - 0.1, "found", 5); ev(AT(4, "وجدناه") + 0.05, "pop", 4);
  { const h0 = AT(5, "نمشي") - 0.1; ev(L0(5) + 0.05, "pop", 1); for (let j = 0; j < 4; j++) ev(h0 + j * 0.45, "swish", j); ev(AT(5, "نعلقه") - 0.1, "drop", 2); ev(AT(5, "نعلقه") + 0.3, "found", 3); }
  { const t0 = L0(6) + 0.3; ev(t0 - 0.1, "card"); for (let k = 0; k < 6; k++) ev(t0 + k * 0.5, "tick", k); ev(AT(6, "تلغي") - 0.1, "swish", 5); }
  { const tI = AT(7, "الأرقام", "الارقام") - 0.2, tS2 = AT(7, "عصا") - 0.1; for (let i = 0; i < 5; i++) ev(tI + i * 0.3, "drop", i); ev(tS2, "no", 1); for (let j = 0; j < 5; j++) ev(tS2 + 0.1 + j * 0.32, "tick", j); ev(tS2 + 0.7, "no", 2); }
  ev(AT(8, "توازن") - 0.2, "swish", 6); ev(AT(8, "توازن") + 0.5, "rise", 2); ev(AT(8, "AVL") - 0.15, "found", 4);
  { const tf = AT(9, "فهارس") - 0.2; ev(L0(9) - 0.05, "card"); ev(tf - 0.4, "pop", 1); ev(tf + 0.3, "tick", 1); ev(tf + 0.75, "tick", 2); ev(tf + 1.15, "found", 6); ev(tf + 1.4, "pop", 3); }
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
