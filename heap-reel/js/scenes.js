// Heap reel (خوارزموسفير #18). Hook: in the ER the most serious patient goes in first, even if they arrived last.
// Lines: 0 hook · 1 the name (a priority queue) · 2 a tree where each parent beats its children: the top is the most important ·
// 3 a severity-10 patient goes at the end · 4 it swaps up with its parent to the top · 5 when the top leaves, the last one
// goes up and sinks to its place · 6 a million patients: 20 steps, always balanced · 7 stored in a plain array, no pointers ·
// 8 the OS scheduler and Dijkstra · 9 teaser + follow
"use strict";
window.EPISODE = 18; // خوارزموسفير #18
const fmt = (n) => Math.round(n).toLocaleString("en-US");
function pill(x, y, w, h, txt, bg, fg, a, o = {}) { if (a <= 0) return; fillRR(x - w / 2, y - h / 2, w, h, h / 2, bg, a, o.sh || 10); T(txt, x, y + (o.dy || 3), { size: o.size || 40, fam: o.fam, color: fg, a }); }
function popPill(t, t0, x, y, w, h, txt, bg, fg, a, o = {}) { const s = pop(t, t0, 0.45); if (s <= 0) return; withT(x, y, s, s, 0, () => pill(0, 0, w, h, txt, bg, fg, a * clamp(s * 2), o)); }
const SEV = (v) => (v >= 10 ? C.red : v >= 8 ? "#d99a1e" : v >= 5 ? C.teal2 : C.teal);
function node(x, y, v, a, o = {}) { if (a <= 0) return; const r = o.r || 44;
  if (o.glow) halo(x, y, r * 2.6, hexA(o.glowCol || SEV(v), 0.45), a * o.glow);
  circle(x, y, r, o.col || SEV(v), a, 8); if (o.ring) ring(x, y, r + 9, o.ring, 6, a); T(String(v), x, y + 2, { size: o.size || 40, fam: "mono", color: "#fff", a }); }
const edge = (p, q, col, lw, a) => seg(p[0], p[1], q[0], q[1], col, lw, a);

// ---------- hook: patients queue by arrival; the ambulance case arrives last and goes in first
const PQ = [["🧑", 3], ["👵", 5], ["🧒", 2]], QX = [780, 600, 420, 240];
function patient(x, y, e, v, a, s = 1, glow = 0) { if (a <= 0) return; withT(x, y, s, s, 0, () => {
  if (glow) halo(0, 0, 150, hexA(C.red, 0.4), a * glow);
  fillRR(-75, -85, 150, 170, 24, "#ffffff", a, 10); strokeRR(-75, -85, 150, 170, 24, v >= 8 ? C.red : C.line, 3, a);
  T(e, 0, -25, { size: 62, a }); circle(0, 50, 26, SEV(v), a); T(String(v), 0, 52, { size: 28, fam: "mono", color: "#fff", a }); }); }
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(1) - 0.25, 0.35); if (ha <= 0) return;
  const tA = Math.max(0.9, AT(0, "الأخطر", "الاخطر") - 0.1), tJ = Math.max(tA + 0.6, AT(0, "يدخل") - 0.1), tL = AT(0, "حتى") - 0.1, tQ = AT(0, "فكيف") - 0.1;
  fillRR(40, 560, 1000, 560, 30, "#ffffff", ha * 0.9, 18); T("🏥 الطوارئ", 110, 608, { size: 30, color: C.mut, align: "left", a: ha });
  T("🚪", 960, 700, { size: 90, a: ha }); seg(80, 805, 1000, 805, C.line, 3, ha);
  PQ.forEach(([e, v], i) => { const s = pop(t, 0.15 + i * 0.2, 0.45); patient(QX[i], 700, e, v, ha * clamp(s * 2), s); });
  T("⬅️ حسب الوصول", 600, 850, { size: 28, color: C.mut, a: ha * P(t, 0.8, 0.3) * (1 - P(t, tJ, 0.3)) });
  // the ambulance patient: pops in last, then jumps over everyone to the door
  const s = pop(t, tA, 0.45); if (s > 0) { const u = eio(P(t, tJ, 0.7)), x = lerp(QX[3], 950, u), y = 700 - Math.sin(u * Math.PI) * 170, sc = s * lerp(1, 0.75, u);
    if (t >= tL) { ctx.save(); ctx.setLineDash([10, 9]); strokeRR(QX[3] - 75, 615, 150, 170, 24, C.mut, 3, ha * 0.6); ctx.restore(); T("وصل آخر", QX[3], 700, { size: 28, color: C.mut, a: ha * P(t, tL, 0.3) }); }
    patient(x, y, "🚑", 9, ha * clamp(s * 2), sc, imp(t, tA, 0.8) + (u > 0 && u < 1 ? 0.6 : 0)); if (u >= 1) T("👑", 950, 590, { size: 44, a: ha }); }
  popPill(t, tJ + 0.5, 540, 925, 440, 70, "🚑 فات أول!", C.red, "#fff", ha, { size: 36 });
  popPill(t, tQ, 540, 1050, 640, 76, "⚡ فوراً… بدون ما يفتّش الكل؟", C.teal, "#fff", ha, { size: 34 });
  KR(t < tJ ? "thinking" : t < tQ ? "surprised" : "thinking", 905, 1800, 310, { a: ha });
};
// ---------- the name card
SCENES.answer = (t) => {
  const s0 = L0(1) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const tc = AT(1, "Heap") - 0.15, k = lerp(0.8, 1, back(P(t, tc, 0.45), 1.5)), q = clamp(P(t, tc, 0.2) * 2);
  withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-360, -125, 720, 250, 54, C.navy, q, 36);
    T("⛰️", -230, -12, { size: 84, a: q }); T("Heap", 60, -14, { size: 76, fam: "mono", color: "#fff", a: q });
    T("الكومة", 60, 66, { size: 40, color: "#9fe8e2", a: q * clamp(P(t, AT(1, "أي"), 0.3)) }); });
  sparkle(540, 780, tc + 0.05, { n: 34, r: 400 });
  popPill(t, AT(1, "طابور") - 0.1, 540, 1075, 520, 104, "👑 طابور أولويات", C.teal, "#fff", ex, { size: 42 });
};

// ---------- lines 2-5: the heap, inserting 10 (bubble up), removing the top (sink down)
const HP = [[540, 670], [320, 810], [760, 810], [210, 950], [430, 950], [650, 950], [870, 950]], HE = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
const HV = [9, 7, 8, 3, 5, 6, 10];
function heapTimes() { const tN = AT(3, "نضعه") - 0.1, tA1 = AT(4, "يبدل") - 0.1, tA2 = Math.max(tA1 + 1.0, AT(4, "حتى") - 0.3), tTop = Math.max(tA2 + 0.6, AT(4, "القمه", "القمة") - 0.1);
  const tX = AT(5, "يخرج") - 0.1, tU = AT(5, "يصعد") - 0.1, tD = Math.max(tU + 0.8, AT(5, "ينزل") - 0.1);
  return { tN, tA1, tA2, tTop, tX, tU, tD, moves: [[6, tA1, 6, 2], [2, tA1, 2, 6], [6, tA2, 2, 0], [0, tA2, 0, 2], [2, tU, 6, 0], [2, tD, 0, 2], [0, tD, 2, 0]] }; }
function hpos(id, t, mv) { let p = HP[id], arc = 0; for (const [i, t0, f, g] of mv) { if (i !== id || t < t0) continue; const u = eio(P(t, t0, 0.5)); if (u >= 1) { p = HP[g]; continue; }
    const side = f < g ? 1 : -1; p = [lerp(HP[f][0], HP[g][0], u) + side * Math.sin(u * Math.PI) * 40, lerp(HP[f][1], HP[g][1], u)]; arc = 1; break; } return p; }
SCENES.tree = (t) => {
  const a = P(t, L0(2) - 0.2, 0.3) * (1 - P(t, L0(6) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18);
  const H = heapTimes(), pt = (i) => L0(2) + (i === 0 ? 0.1 : i < 3 ? 0.45 + (i - 1) * 0.12 : 0.8 + (i - 3) * 0.1), tR = AT(2, "أهم", "اهم") - 0.1;
  HE.forEach(([p, c], j) => { if (c === 6 && (t < H.tN || t > H.tU + 0.4)) return; const pa = c === 6 ? P(t, H.tN, 0.3) * (1 - P(t, H.tU + 0.1, 0.3)) : P(t, pt(c) - 0.05, 0.25);
    const sw = H.moves.some(([, t0, f, g]) => ((f === p && g === c) || (f === c && g === p)) && t >= t0 - 0.25 && t < t0 + 0.7), fl = imp(t, tR + j * 0.15, 0.6);
    edge(HP[p], HP[c], sw ? C.gold : C.line, sw ? 9 : 5, a * pa); if (fl > 0) edge(HP[p], HP[c], C.gold, 8, a * pa * fl); });
  // swap markers
  H.moves.forEach(([id, t0, f, g]) => { if (id !== 0 && id !== 6 && !(id === 2 && f === 0)) return; const w = win(t, t0 - 0.2, t0 + 0.6, 0.12); if (w <= 0 || f === 6) return; const m = [(HP[f][0] + HP[g][0]) / 2 + 55, (HP[f][1] + HP[g][1]) / 2]; T("🔄", m[0], m[1], { size: 40, a: a * w }); });
  HV.forEach((v, id) => { const isNew = id === 6, s = isNew ? pop(t, H.tN, 0.5) : pop(t, pt(id), 0.45); if (s <= 0) return;
    let q = a * clamp(s * 2), p = hpos(id, t, H.moves);
    if (isNew && t >= H.tX) { const u = eio(P(t, H.tX, 0.6)); p = [lerp(HP[0][0], 960, u), lerp(HP[0][1], 600, u)]; q *= 1 - P(t, H.tX + 0.4, 0.25); }
    withT(p[0], p[1], s, s, 0, () => node(0, 0, v, q, { glow: isNew ? imp(t, H.tN, 0.9) + imp(t, H.tTop, 0.9) : 0 })); });
  if (t >= H.tN && t < H.tA1) T("🚨", HP[6][0] + 55, HP[6][1] - 60, { size: 44, a: a * P(t, H.tN, 0.3) });
  if (t >= H.tX) { const u = P(t, H.tX + 0.3, 0.3); T("🏥", 960, 610, { size: 60, a: a * u * (1 - P(t, H.tX + 1.6, 0.3)) }); }
  // the crown sits on whoever holds the top
  const cr = P(t, AT(2, "القمه", "القمة") - 0.1, 0.3) * (1 - win(t, H.tA2 - 0.1, H.tA2 + 0.55, 0.05)) * (1 - win(t, H.tX - 0.1, H.tD + 0.55, 0.05));
  if (cr > 0) T("👑", HP[0][0], HP[0][1] - 66, { size: 40, a: a * cr });
  popPill(t, H.tTop, 540, 1078, 340, 66, "⬆️ خطوتين بس ✓", C.teal, "#fff", a * (1 - P(t, L0(5) + 0.5, 0.3)), { size: 32 });
  popPill(t, H.tD + 0.6, 540, 1078, 380, 66, "⬇️ رجع الترتيب ✓", C.teal, "#fff", a, { size: 32 });
};
// ---------- line 6: a million patients, 20 steps up one path of a complete tree
const BD = 6, BX = (k, i) => 540 + (i + 0.5 - (1 << k) / 2) * (880 / (1 << k)), BY = (k) => 650 + k * 68, LEAF = 21;
SCENES.big = (t) => {
  const a = P(t, L0(6) - 0.2, 0.3) * (1 - P(t, L0(7) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18); T("👥 1,000,000 مريض", 110, 608, { size: 30, color: C.mut, align: "left", a });
  const t0 = L0(6) + 0.3, dur = Math.max(2.2, AT(6, "لأن", "لان") - t0 + 0.3), u = clamp((t - t0) / dur), d = BD - 1 - Math.min(BD - 1, Math.floor(u * BD));
  const pidx = (k) => LEAF >> (BD - 1 - k), onp = (k, i) => t >= t0 && k >= d && pidx(k) === i;
  for (let k = 1; k < BD; k++) for (let i = 0; i < 1 << k; i++) edge([BX(k - 1, i >> 1), BY(k - 1)], [BX(k, i), BY(k)], onp(k, i) && onp(k - 1, i >> 1) ? C.gold : C.line, onp(k, i) && onp(k - 1, i >> 1) ? 6 : 2.5, a);
  for (let k = 0; k < BD; k++) for (let i = 0; i < 1 << k; i++) circle(BX(k, i), BY(k), Math.max(6, 22 - 3.4 * k), onp(k, i) ? "#d99a1e" : C.teal2, a * (onp(k, i) ? 1 : 0.55));
  if (t >= t0 - 0.3) { const k = t >= t0 ? d : BD - 1, x = BX(k, pidx(k)), y = BY(k), s = pop(t, t0 - 0.3, 0.4); withT(x, y, s, s, 0, () => { circle(0, 0, 20, C.red, a, 10); ring(0, 0, 30, C.red, 4, a); }); }
  const c = t < t0 ? 0 : Math.min(20, 1 + Math.floor(19 * u));
  popPill(t, t0 - 0.1, 300, 1068, 340, 70, `⬆️ خطوة: ${c}`, C.navy, "#fff", a, { size: 34 });
  popPill(t, AT(6, "متوازنه", "متوازنة") - 0.2, 760, 1068, 380, 70, "⚖️ دايماً متوازنة", C.teal, "#fff", a, { size: 34 });
  if (c >= 20) T("👑", BX(0, 0), BY(0) - 46, { size: 40, a: a * P(t, t0 + dur, 0.3) });
};
// ---------- line 7: the same heap lives in a plain array
const SP = [[540, 640], [380, 730], [700, 730], [300, 820], [460, 820], [620, 820]], SV = [9, 7, 8, 3, 5, 6], CX = (i) => 865 - i * 135;
SCENES.array = (t) => {
  const a = P(t, L0(7) - 0.2, 0.3) * (1 - P(t, L0(8) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18);
  const tF = Math.max(L0(7) + 0.5, AT(7, "تحفظ") - 0.2), tB = AT(7, "بلا") - 0.1;
  [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]].forEach(([p, c]) => edge(SP[p], SP[c], C.line, 4, a * (1 - 0.7 * P(t, tF, 0.6))));
  for (let i = 0; i < 6; i++) { strokeRR(CX(i) - 58, 902, 116, 116, 18, C.line, 3, a); T(String(i), CX(i), 1050, { size: 26, fam: "mono", color: C.mut, a }); }
  T("📦", 960, 1050, { size: 34, a: a * P(t, tF, 0.3) });
  SV.forEach((v, i) => { const s = pop(t, L0(7) + 0.05 + i * 0.06, 0.4), u = eio(P(t, tF + i * 0.18, 0.45)), x = lerp(SP[i][0], CX(i), u), y = lerp(SP[i][1], 960, u) - Math.sin(u * Math.PI) * 60;
    if (u > 0) node(SP[i][0], SP[i][1], v, a * 0.25, { r: 30, size: 28 });
    withT(x, y, s, s, 0, () => { if (u >= 1) { fillRR(-52, -52, 104, 104, 16, SEV(v), a, 6); T(String(v), 0, 2, { size: 42, fam: "mono", color: "#fff", a }); } else node(0, 0, v, a * clamp(s * 2), { r: lerp(30, 46, u), size: 28 }); }); });
  // children of cell 1 are cells 3 and 4
  const k = P(t, tB, 0.5); if (k > 0) { const arc = (i, j, d) => { const pts = []; for (let s = 0; s <= 24; s++) { const u = s / 24 * k; pts.push([lerp(CX(i), CX(j), u), 902 - Math.sin(u * Math.PI) * d]); } for (let s = 1; s < pts.length; s++) seg(pts[s - 1][0], pts[s - 1][1], pts[s][0], pts[s][1], "#d99a1e", 5, a); };
    arc(1, 3, 90); arc(1, 4, 130); }
  popPill(t, tB + 0.4, 540, 1100, 400, 50, "children: 2i+1, 2i+2", C.card2, C.navy, a, { size: 26, fam: "mono" });
  popPill(t, tB + 0.9, 830, 640, 260, 60, "✓ بلا مؤشرات", C.teal, "#fff", a, { size: 30 });
};
// ---------- line 8: the OS picks the next program; Dijkstra picks the nearest node
const TK = [["🎵", "موسيقا", 3], ["⬇️", "تحميل", 5], ["📞", "مكالمة", 9]], GN = [[880, 990], [700, 920], [700, 1065], [500, 990], [300, 990]], GE = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [1, 2]];
SCENES.uses = (t) => {
  const s0 = L0(8) - 0.25, s1 = SCN.teaser.t0 - 0.15; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18); T("💻", 960, 612, { size: 40, a });
  const tS = AT(8, "يعمل") - 0.4, m = eio(P(t, tS, 0.6)), rows = [[640, 720], [720, 800], [800, 640]];
  TK.forEach(([e, n, v], i) => { const s = pop(t, L0(8) - 0.05 + i * 0.1, 0.4); if (s <= 0) return; const y = lerp(rows[i][0], rows[i][1], m), hot = i === 2 && m > 0;
    withT(540, y, s, s, 0, () => { const q = a * clamp(s * 2); fillRR(-280, -32, 560, 64, 18, hot ? C.tealSoft : "#f2f7fa", q); strokeRR(-280, -32, 560, 64, 18, hot ? C.teal : C.line, 3, q);
      T(e, 240, 2, { size: 34, a: q }); T(n, 120, 3, { size: 30, color: C.navy, a: q }); circle(-240, 0, 22, SEV(v), q); T(String(v), -240, 2, { size: 24, fam: "mono", color: "#fff", a: q }); }); });
  popPill(t, tS + 0.6, 150, 640, 120, 50, "⚙️ هلق", C.teal, "#fff", a, { size: 24 });
  // Dijkstra on a little map
  const tD = AT(8, "Dijkstra") - 0.15, ga = a * P(t, tD - 0.3, 0.3), path = [0, 1, 3, 4];
  if (ga > 0) { T("🗺️ Dijkstra", 110, 905, { size: 28, fam: "mono", color: C.mut, align: "left", a: ga });
    GE.forEach(([p, q]) => { const ip = path.indexOf(p), on = ip >= 0 && path[ip + 1] === q && t >= tD + 0.2 + ip * 0.35; edge(GN[p], GN[q], on ? "#d99a1e" : C.line, on ? 7 : 4, ga); });
    GN.forEach((g, i) => { const on = path.indexOf(i) >= 0 && t >= tD + 0.2 + Math.max(0, path.indexOf(i) - 1) * 0.35; circle(g[0], g[1], 22, on ? "#d99a1e" : C.teal2, ga, 6); });
    T("📍", GN[0][0] + 50, GN[0][1] - 20, { size: 34, a: ga }); T("🏁", GN[4][0] - 50, GN[4][1] - 20, { size: 34, a: ga }); }
};
// ---------- teaser: "?" -> «في الريل القادم» -> follow card
SCENES.teaser = (t) => {
  const XO = 1 - eio(P(t, -0.2 + AT(9, "تابع") - 0.25, 0.35));
  const s0 = SCN.teaser.t0; if (t < s0 - 0.1) return; const e = eo(P(t, s0, 0.5)); KR("wink", 540, 1720 + (1 - e) * 600, 700, { bob: 0.6 });
  const rv = AT(9, "Reel"), q = pop(t, s0 + 0.05, 0.45), wob = Math.sin(t * 9) * 0.06 * win(t, s0 + 0.4, rv, 0.15);
  for (let k = 0; k < 2; k++) { const u = ((t - s0) * 1.3 + k / 2) % 1; ring(540, 680 - 140 * (1 - XO), 130 + u * 110, hexA(C.teal, 0.5), 6 * (1 - u), (1 - u) * clamp(q) * XO); }
  withT(540, 680 - 140 * (1 - XO), q * XO, q * XO, wob, () => { circle(0, 0, 130, C.navy, clamp(q * 2), 30); T("؟", 0, 12, { size: 170, color: "#fff", a: clamp(q * 2) }); });
  const p = pop(t, rv + 0.1, 0.5); withT(540, 900 - 160 * (1 - XO), p * XO, p * XO, 0, () => T("في الريل القادم 👀", 0, 0, { size: 84, color: C.teal, a: clamp(p * 2) * XO }));
  followOutro(t, 9);
};
// ---------- host on the left
const HOSTX = 170, HOSTY = 1790, HOSTH = 380;
function hostPose(t) { const H = heapTimes();
  const seq = [[SCN.tree.t0 + 0.1, "walking"], [SCN.tree.t0 + 1.8, "presenting"], [L0(3), "surprised"], [H.tA1, "working"], [H.tTop, "celebrating"], [H.tTop + 1.3, "happy"], [L0(5), "presenting"], [L0(6), "hero"], [L0(7), "idea"], [L0(8), "presenting"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.tree.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "answer", "tree", "big", "array", "uses", "teaser", "khwarizmo"];

window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  const tA = Math.max(0.9, AT(0, "الأخطر", "الاخطر") - 0.1), tJ = Math.max(tA + 0.6, AT(0, "يدخل") - 0.1);
  ev(0.02, "hit"); for (let i = 0; i < 3; i++) ev(0.15 + i * 0.2, "pop", i); ev(tA, "no", 0); ev(tJ, "swish", 1); ev(tJ + 0.7, "found", 5); ev(tJ + 0.5, "pop", 3); ev(AT(0, "فكيف") - 0.1, "card");
  const tc = AT(1, "Heap") - 0.15; ev(tc - 0.05, "flip", 1); ev(tc + 0.05, "found", 9); ev(AT(1, "طابور") - 0.1, "pop");
  ev(L0(2) + 0.1, "drop", 1); ev(L0(2) + 0.45, "pop", 1); ev(L0(2) + 0.57, "pop", 2); for (let i = 0; i < 3; i++) ev(L0(2) + 0.8 + i * 0.1, "tick", i);
  { const tR = AT(2, "أهم", "اهم") - 0.1; for (let j = 0; j < 5; j++) ev(tR + j * 0.15, "tick", j + 3); ev(AT(2, "القمه", "القمة") - 0.1, "rise", 1); }
  { const H = heapTimes(); ev(H.tN, "drop", 2); ev(H.tN + 0.1, "no", 1); ev(H.tA1, "swish", 1); ev(H.tA1 + 0.45, "pop", 2); ev(H.tA2, "swish", 2); ev(H.tA2 + 0.45, "pop", 3); ev(H.tTop, "found", 5);
    ev(H.tX, "swish", 3); ev(H.tX + 0.3, "card"); ev(H.tU, "swish", 4); ev(H.tD, "swish", 5); ev(H.tD + 0.45, "pop", 4); ev(H.tD + 0.6, "found", 3); }
  { const t0 = L0(6) + 0.3; ev(t0 - 0.3, "pop", 1); for (let k = 0; k < 6; k++) ev(t0 + k * 0.45, "tick", k); ev(AT(6, "متوازنه", "متوازنة") - 0.2, "found", 4); }
  { const tF = Math.max(L0(7) + 0.5, AT(7, "تحفظ") - 0.2), tB = AT(7, "بلا") - 0.1; for (let i = 0; i < 6; i++) ev(tF + i * 0.18 + 0.4, "drop", i); ev(tB, "swish", 2); ev(tB + 0.4, "pop", 2); ev(tB + 0.9, "found", 6); }
  { const tS = AT(8, "يعمل") - 0.4; ev(L0(8) - 0.1, "card"); ev(tS, "swish", 1); ev(tS + 0.6, "pop", 3); const tD = AT(8, "Dijkstra") - 0.15; for (let j = 0; j < 3; j++) ev(tD + 0.2 + j * 0.35, "tick", j); ev(tD + 1.3, "found", 2); }
  ev(SCN.teaser.t0 + 0.05, "pop"); ev(AT(9, "Reel") + 0.1, "pop", 1); { const tf = AT(9, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(9, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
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
