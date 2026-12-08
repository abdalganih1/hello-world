// BFS reel (خوارزموسفير #7). Hook: any two Facebook users are ~3.5 steps apart on average (Facebook research, 2016: 3.57).
// Lines: 0 hook · 1 the name (BFS = search by breadth) · 2 setup (you -> Sara, fewest friends) · 3 the trap (follow one friend to the
// end: 4 steps) · 4 the rule (nearest first, layer by layer) · 5 the queue (first in, first checked) · 6 layer 1: your three friends,
// no Sara · 7 layer 2: friends of friends… Sara! · 8 result: 2 steps instead of 4, the first hit is the shortest · 9 LinkedIn's
// 1st / 2nd / 3rd degree = BFS layers · 10 teaser + follow
"use strict";
window.EPISODE = 7; // خوارزموسفير #7
// ---------- the graph: you on top, three friends, their friends; Sara is on layer 2, and a long chain reaches her through Layla (layer 3)
const N = {
  Y: { x: 540, y: 610, ic: "🙋", lab: "إنت", lv: 0, labR: 1 },
  A: { x: 220, y: 850, ic: "👨", lab: "أحمد", lv: 1, labR: 1 },
  B: { x: 540, y: 850, ic: "👩", lab: "ريم", lv: 1, labR: 1 },
  C: { x: 860, y: 850, ic: "🧔", lab: "خالد", lv: 1 },
  A1: { x: 140, y: 1085, ic: "👦", lab: "عمر", lv: 2 },
  A2: { x: 330, y: 1085, ic: "👧", lab: "نور", lv: 2 },
  S: { x: 540, y: 1085, ic: "👩‍🦱", lab: "سارة", lv: 2 },
  C1: { x: 750, y: 1085, ic: "🧑", lab: "مازن", lv: 2 },
  C2: { x: 940, y: 1085, ic: "👩‍🦳", lab: "هبة", lv: 2 },
  L: { x: 400, y: 1320, ic: "👱‍♀️", lab: "ليلى", lv: 3, labR: 1 },
};
const ORDER = ["Y", "A", "B", "C", "A1", "A2", "S", "C1", "C2", "L"];
const EDGES = [["Y", "A"], ["Y", "B"], ["Y", "C"], ["A", "A1"], ["A", "A2"], ["B", "S"], ["C", "C1"], ["C", "C2"], ["A1", "L"], ["L", "S"]];
const DFS = ["Y", "A", "A1", "L", "S"], BEST = ["Y", "B", "S"], NR = 60;
const onPath = (path, u, v) => { for (let i = 0; i < path.length - 1; i++) if ((path[i] === u && path[i + 1] === v) || (path[i] === v && path[i + 1] === u)) return i; return -1; };
// ---------- the BFS run: who enters the queue when, and when they leave it (dequeued = being checked)
let PL = null;
function plan() {
  const f0 = AT(6, "أصدقاؤك") - 0.1, a1 = AT(7, "أصدقاء") + 0.05, bOut = AT(7, "أصدقائك") + 0.15, sIn = AT(7, "وهذه") - 0.05;
  const q = [
    { k: "Y", tin: AT(5, "طابورا", "طابوراً") - 0.05, tout: L0(6) - 0.1 },
    { k: "A", tin: f0, tout: L0(7) - 0.1 }, { k: "B", tin: f0 + 0.3, tout: bOut }, { k: "C", tin: f0 + 0.6, tout: 1e9 },
    { k: "A1", tin: a1, tout: 1e9 }, { k: "A2", tin: a1 + 0.3, tout: 1e9 }, { k: "S", tin: sIn, tout: 1e9 },
  ];
  const by = {}; q.forEach((x, i) => { by[x.k] = x; x.done = q.slice(i + 1).find((y) => y.tout < 1e8 && y.tout > x.tout)?.tout ?? x.tout + 0.9; });
  return { q, by, found: sIn };
}
// "" unseen · "q" waiting in the queue · "cur" being checked · "done" checked · "found" Sara
function stateAt(k, t) { const x = PL.by[k]; if (!x || t < x.tin) return ""; if (k === "S") return "found"; if (t < x.tout) return "q"; if (t < x.done) return "cur"; return "done"; }
const gA = (t) => P(t, L0(2) - 0.15, 0.3) * (1 - P(t, SCN.teaser.t0 - 0.1, 0.35));
function node(k, t, a) {
  const n = N[k], e = pop(t, L0(2) + 0.1 + ORDER.indexOf(k) * 0.09, 0.45); if (a <= 0 || e <= 0) return;
  const st = stateAt(k, t), x0 = PL.by[k], hit = x0 ? Math.max(imp(t, x0.tin, 0.45), imp(t, x0.tout, 0.45)) : 0, s = e * (1 + 0.14 * hit), ea = a * clamp(e * 2);
  const res = t >= L0(8) - 0.05, onBest = res && BEST.includes(k);
  let fill = "#ffffff", rc = C.line; if (k === "Y") { fill = C.navy; rc = C.navy; } else if (st === "q") { fill = "#fff6e0"; rc = C.gold; } else if (st === "cur") { fill = C.gold; rc = C.gold; } else if (st === "done") { fill = C.teal; rc = C.teal; } else if (st === "found") { fill = C.gold; rc = C.gold; }
  if (onBest && k !== "Y") { fill = k === "S" ? C.gold : C.teal; rc = fill; }
  // the target ring around Sara from the setup on
  if (k === "S") { const tg = P(t, AT(2, "ساره", "سارة") - 0.1, 0.3); if (tg > 0) { const pu = (NOW * 1.1) % 1; ring(n.x, n.y, NR + 14 + pu * 34, hexA(C.red, 0.55), 5 * (1 - pu), ea * tg * (1 - pu)); ring(n.x, n.y, NR + 12, hexA(C.red, 0.7), 4, ea * tg); } }
  if (st === "cur") { const pu = (NOW * 1.4) % 1; ring(n.x, n.y, NR + 10 + pu * 40, hexA(C.gold, 0.6), 6 * (1 - pu), ea * (1 - pu)); }
  withT(n.x, n.y, s, s, 0, () => { circle(0, 0, NR, fill, ea, 16); ring(0, 0, NR, rc, 5, ea); T(n.ic, 0, 4, { size: 54, a: ea }); });
  if (n.labR) T(n.lab, n.x + 110, n.y + 4, { size: 32, color: C.navy, a: ea }); else T(n.lab, n.x, n.y + NR + 34, { size: 32, color: k === "S" ? C.red : C.navy, a: ea });
  // layer 1 checked: «مو سارة ✗» marks
  if (n.lv === 1) { const c = pop(t, AT(6, "ليست") - 0.1 + (n.x - 220) / 320 * 0.15, 0.4) * (1 - P(t, L0(8) - 0.2, 0.3)); if (c > 0) withT(n.x + 40, n.y - 42, c, c, 0, () => { circle(0, 0, 20, C.red, ea * clamp(c * 2)); T("✗", 0, 2, { size: 24, color: "#fff", a: ea * clamp(c * 2) }); }); }
  // LinkedIn-style degree tags: «1st · 2nd · 3rd»
  if (n.lv > 0) { const d = pop(t, AT(9, "الدرجه", "الدرجة") - 0.5 + n.lv * 0.25, 0.4); if (d > 0) withT(n.x - 44, n.y - 50, d, d, 0, () => { const s2 = ["", "1st", "2nd", "3rd"][n.lv]; fillRR(-38, -20, 76, 40, 20, C.navy, ea * clamp(d * 2), 6); T(s2, 0, 2, { size: 24, fam: "mono", color: "#fff", a: ea * clamp(d * 2) }); }); }
}
function edges(t, a) {
  if (a <= 0) return; const res = t >= L0(8) - 0.05, rp = eio(P(t, L0(8) + 0.1, 0.9));
  const dStep = (i) => lerp(L0(3) + 0.35, AT(3, "أربع") - 0.15, (i + 1) / 4), trapA = 1 - P(t, L0(4) - 0.1, 0.4);
  EDGES.forEach(([u, v], i) => { const p = N[u], q = N[v], dr = eio(P(t, L0(2) + 0.35 + i * 0.07, 0.45)); if (dr <= 0) return;
    let col = C.line, lw = 10; const di = onPath(DFS, u, v);
    if (di >= 0 && t < L0(4) + 0.3) { const k = P(t, dStep(di) - 0.35, 0.35) * trapA; if (k > 0) { col = hexA(C.red, 0.3 + 0.6 * k); lw = 10 + 6 * k; } }
    // a friend being discovered: the edge from the one being checked glows teal
    const x = PL.by[v] || PL.by[u]; if (x && !res) { const g = win(t, x.tin - 0.35, x.tin + 0.55, 0.15); if (g > 0 && (stateAt(u, x.tin + 0.01) !== "" && stateAt(v, x.tin + 0.01) !== "")) { col = C.teal; lw = 10 + 4 * g; } }
    if (res && di >= 0) { col = hexA(C.red, 0.22); lw = 8; }
    seg(p.x, p.y, lerp(p.x, q.x, dr), lerp(p.y, q.y, dr), col, lw, a); });
  // the trap: a red pulse follows one friend to the end, counting the steps
  if (t > L0(3) && t < L0(4) + 0.3) for (let i = 0; i < 4; i++) { const u = P(t, dStep(i) - 0.35, 0.35); if (u <= 0) continue; const p = N[DFS[i]], q = N[DFS[i + 1]];
    if (u < 1) { const x = lerp(p.x, q.x, eio(u)), y = lerp(p.y, q.y, eio(u)); halo(x, y, 40, "rgba(232,86,108,0.5)", a * trapA); circle(x, y, 12, C.red, a * trapA); }
    const c = pop(t, dStep(i), 0.35); const mx = lerp(p.x, q.x, 0.42), my = lerp(p.y, q.y, 0.42); withT(mx, my, c, c, 0, () => { circle(0, 0, 24, C.red, a * trapA * clamp(c * 2)); T(String(i + 1), 0, 2, { size: 28, fam: "mono", color: "#fff", a: a * trapA * clamp(c * 2) }); }); }
  // the result: the shortest route draws itself in thick teal, a «2» on each half
  if (res) { const L = BEST.length - 1, f = rp * L, kk = Math.min(L - 1, Math.floor(f)), u = f - kk;
    for (let i = 0; i <= kk; i++) { const p = N[BEST[i]], q = N[BEST[i + 1]], e2 = i < kk ? 1 : u; seg(p.x, p.y, lerp(p.x, q.x, e2), lerp(p.y, q.y, e2), C.teal, 16, a); }
    for (let i = 0; i < L; i++) { const p = N[BEST[i]], q = N[BEST[i + 1]], c = pop(t, L0(8) + 0.2 + i * 0.45, 0.4); if (c > 0) withT((p.x + q.x) / 2 + 40, (p.y + q.y) / 2, c, c, 0, () => { circle(0, 0, 24, C.teal, a * clamp(c * 2)); T(String(i + 1), 0, 2, { size: 28, fam: "mono", color: "#fff", a: a * clamp(c * 2) }); }); } }
  // discoveries: a pulse travels from the one being checked to the friend entering the queue
  PL.q.forEach((x) => { const par = { A: "Y", B: "Y", C: "Y", A1: "A", A2: "A", S: "B" }[x.k]; if (!par) return; const u = P(t, x.tin - 0.4, 0.4); if (u <= 0 || u >= 1) return;
    const p = N[par], q = N[x.k], X = lerp(p.x, q.x, eio(u)), Y = lerp(p.y, q.y, eio(u)); halo(X, Y, 40, "rgba(31,181,181,0.55)", a); circle(X, Y, 12, C.teal, a); });
}
// ---------- the layer bands (rule line): «طبقة طبقة» sweeps down; layer 1 / layer 2 bands while they are checked
function bands(t, a) { if (a <= 0) return;
  [[1, 850], [2, 1085], [3, 1320]].forEach(([lv, y]) => { const sweep = win(t, AT(4, "طبقة", "طبقه") - 0.3 + (lv - 1) * 0.35, AT(4, "طبقة", "طبقه") + 0.5 + (lv - 1) * 0.35, 0.2);
    const run = lv === 1 ? win(t, L0(6) - 0.1, L0(7) - 0.1, 0.25) : lv === 2 ? win(t, L0(7) - 0.1, L0(8) - 0.2, 0.25) : 0, k = Math.max(sweep, run); if (k <= 0) return;
    fillRR(40, y - 100, 1000, 200, 40, hexA(lv === 1 ? C.teal : lv === 2 ? C.gold : C.navy, 0.1), a * k); }); }
// ---------- the queue panel (lines 5-7): front on the right; dequeued friends rise out, new ones slide in at the back
const QY = 1505, QX = 900, QS = 104;
function queue(t, a) {
  const qa = a * P(t, AT(5, "طابورا", "طابوراً") - 0.4, 0.35) * (1 - P(t, L0(8) - 0.2, 0.3)); if (qa <= 0) return;
  fillRR(360, QY - 78, 620, 156, 40, "#ffffff", qa * 0.95, 16); strokeRR(360, QY - 78, 620, 156, 40, C.line, 3, qa);
  T("الطابور", 940, QY - 50, { size: 30, color: C.mut, a: qa, align: "right" }); T("← يدخل", 400, QY - 50, { size: 28, color: C.mut, a: qa, align: "left" });
  T("⬆ يُفحص", 952, QY + 58, { size: 26, color: C.gold, a: qa * 0.9, align: "right" });
  let idx = 0; PL.q.forEach((x) => { const pin = eio(P(t, x.tin, 0.3)), out = eio(P(t, x.tout, 0.35)); if (pin <= 0 || out >= 1) { if (out >= 1) return; return; }
    const X = QX - idx * QS, Y = QY + 6 - out * 70, s = (0.6 + 0.4 * pin) * (1 - 0.3 * out); idx += pin * (1 - out);
    withT(X - (1 - pin) * 40, Y, s, s, 0, () => { const ia = qa * pin * (1 - out); circle(0, 0, 40, x.k === "S" ? C.gold : "#fff6e0", ia, 8); ring(0, 0, 40, C.gold, 4, ia); T(N[x.k].ic, 0, 3, { size: 44, a: ia }); }); });
}
// ---------- the strip under the graph: the trap count, the rule, the result
const BY = 1505;
function strip(t, a) {
  if (a <= 0) return;
  const s1 = pop(t, AT(3, "أربع") - 0.1, 0.45) * (1 - P(t, L0(4) - 0.2, 0.25)); if (s1 > 0) withT(640, BY, s1, s1, 0, () => { fillRR(-250, -48, 500, 96, 48, C.redSoft, a * clamp(s1 * 2), 10); T("4 خطوات 😩", 0, 4, { size: 46, color: C.red, a: a * clamp(s1 * 2) }); });
  const s2 = pop(t, AT(4, "الأقرب") - 0.15, 0.45) * (1 - P(t, L0(5) - 0.1, 0.25)); if (s2 > 0) withT(640, BY, s2, s2, 0, () => { fillRR(-270, -48, 540, 96, 48, C.navy, a * clamp(s2 * 2), 16); T("🌊 الأقرب أولًا", 0, 4, { size: 44, color: "#ffffff", a: a * clamp(s2 * 2) }); });
  const s3 = pop(t, L0(8) + 0.1, 0.45) * (1 - P(t, L0(9) - 0.2, 0.25)); if (s3 > 0) withT(640, BY, s3, s3, 0, () => { fillRR(-270, -48, 540, 96, 48, C.tealSoft, a * clamp(s3 * 2), 12); strokeRR(-270, -48, 540, 96, 48, C.teal, 4, a * clamp(s3 * 2));
    T("خطوتين ✓", 110, 4, { size: 44, color: C.teal, a: a * clamp(s3 * 2) }); const b = P(t, AT(8, "بدل") - 0.1, 0.3); T("4 خطوات", -150, 4, { size: 38, color: C.red, a: a * clamp(s3 * 2) * b }); seg(-225, 8, -225 + 150 * eio(P(t, AT(8, "بدل"), 0.3)), 0, C.red, 6, a * b); });
  const s4 = pop(t, AT(9, "LinkedIn") - 0.1, 0.45) * (1 - P(t, SCN.teaser.t0 - 0.2, 0.25)); if (s4 > 0) withT(640, BY, s4, s4, 0, () => { fillRR(-270, -48, 540, 96, 48, "#ffffff", a * clamp(s4 * 2), 12); strokeRR(-270, -48, 540, 96, 48, C.line, 3, a * clamp(s4 * 2));
    T("🔗 الدرجات = طبقات BFS", 0, 4, { size: 38, color: C.navy, a: a * clamp(s4 * 2) }); });
}
SCENES.graph = (t) => {
  if (!PL) PL = plan(); const a = gA(t); if (a <= 0) return;
  bands(t, a); edges(t, a); ORDER.forEach((k) => node(k, t, a));
  if (t >= PL.found) { sparkle(N.S.x, N.S.y, PL.found + 0.05, { n: 34, r: 300 }); const r = imp(t, PL.found + 0.05, 0.8); ring(N.S.x, N.S.y, NR + 20 + 200 * (1 - r), hexA(C.gold, 0.7), 8 * r + 1, a * r);
    const c = pop(t, PL.found + 0.1, 0.45) * (1 - P(t, L0(8) - 0.2, 0.3)); if (c > 0) withT(N.S.x + 120, N.S.y - 80, c, c, 0, () => { fillRR(-90, -32, 180, 64, 32, C.gold, a * clamp(c * 2), 10); T("🎯 لقيناها", 0, 3, { size: 30, color: "#fff", a: a * clamp(c * 2) }); }); }
  queue(t, a); strip(t, a);
};
// ---------- hook: a social network blooms around you, ring after ring; the average distance counts up to 3.57
const HC = [540, 880], RINGS = [[150, 6], [285, 12], [415, 18]];
let HN = null;
function hookNet() { const pts = [{ x: HC[0], y: HC[1], r: 0, p: -1 }]; RINGS.forEach(([R, n], ri) => { const off = rnd(ri + 3) * 6.28; for (let i = 0; i < n; i++) { const ang = off + (i / n) * 6.2832 + (rnd(ri * 50 + i) - 0.5) * 0.25, rr2 = R + (rnd(ri * 90 + i) - 0.5) * 40;
  const x = HC[0] + Math.cos(ang) * rr2, y = HC[1] + Math.sin(ang) * rr2 * 0.98; let best = 0, bd = 1e9; pts.forEach((q, j) => { if (q.r !== ri) return; const d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < bd) { bd = d; best = j; } }); pts.push({ x, y, r: ri + 1, p: best, i }); } }); return pts; }
SCENES.hook = (t) => {
  const e = SCN.answer.t1; if (t > e + 0.3) return; const ma = 1 - P(t, L0(1) - 0.25, 0.35); if (!HN) HN = hookNet();
  if (ma > 0) {
    const tgt = HN.length - 4, rt = (r) => 0.15 + r * 0.55;
    HN.forEach((q, j) => { if (q.p < 0) return; const p = HN[q.p], d = eio(P(t, rt(q.r) - 0.25 + (q.i || 0) * 0.015, 0.35)); if (d <= 0) return;
      const onT = (() => { let k = tgt; while (k > 0) { if (k === j) return true; k = HN[k].p; } return false; })(), lit = onT ? P(t, AT(0, "شخص") - 0.2, 0.4) : 0;
      seg(p.x, p.y, lerp(p.x, q.x, d), lerp(p.y, q.y, d), lit > 0 ? hexA(C.gold, 0.5 + 0.5 * lit) : hexA(C.teal2, 0.35), 4 + 4 * lit, ma); });
    // the wave front rings (that is BFS, before we name it)
    RINGS.forEach(([R], ri) => { const u = P(t, rt(ri + 1) - 0.4, 0.8); if (u > 0 && u < 1) ring(HC[0], HC[1], R * eo(u), hexA(C.teal, 0.5), 6 * (1 - u), ma * (1 - u)); });
    HN.forEach((q, j) => { const e2 = pop(t, q.r === 0 ? 0.05 : rt(q.r) + (q.i || 0) * 0.015, 0.35); if (e2 <= 0) return; const big = j === 0 ? 1 : j === tgt ? 0.75 : 0.42;
      withT(q.x, q.y, e2 * big, e2 * big, 0, () => { circle(0, 0, 50, j === 0 ? C.navy : j === tgt ? C.gold : "#ffffff", ma, 8); ring(0, 0, 50, j === 0 ? C.navy : j === tgt ? C.gold : hexA(C.teal2, 0.6), 5, ma); T(j === 0 ? "🙋" : j === tgt ? "🎯" : "🙂", 0, 3, { size: 50, a: ma }); }); });
    // the average distance counts up to 3.57
    const tc = AT(0, "ونصف"), v = lerp(0, 3.57, eio(P(t, 0.6, Math.max(0.6, tc - 0.5)))); withT(470, 1390, 1, 1, 0, () => { const p = pop(t, 0.5, 0.45); fillRR(-250, -60, 500, 120, 44, C.navy, ma * 0.95 * clamp(p * 2), 14);
      T(v.toFixed(2), 120, -4, { size: 66, fam: "mono", color: "#ffffff", a: ma * clamp(p * 2) }); T("خطوة بالمتوسط", -95, -14, { size: 32, color: "#ffffff", a: ma * clamp(p * 2) }); T("Facebook · 2016", -95, 28, { size: 24, fam: "mono", color: "#9fb3cc", a: ma * clamp(p * 2) }); });
    KR(t < tc + 0.3 ? "surprised" : "thinking", 900, 1790, 360, { a: ma, sx: 1 + 0.06 * imp(t, tc, 0.4) });
  }
  // the name card: BFS · Breadth-First Search, waves spreading out from it
  if (t > L0(1) - 0.2) { const k = lerp(0.8, 1, back(P(t, AT(1, "BFS") - 0.1, 0.45), 1.5)), ex = 1 - P(t, e - 0.05, 0.3), q = clamp(P(t, AT(1, "BFS") - 0.15, 0.2) * 2);
    for (let i = 0; i < 3; i++) { const u = ((t - AT(1, "BFS")) * 0.8 + i / 3) % 1; if (t > AT(1, "BFS")) ring(540, 780, 200 + u * 300, hexA(C.teal, 0.45), 8 * (1 - u), q * ex * (1 - u)); }
    withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-320, -110, 640, 220, 50, C.navy, q, 36); T("BFS", 0, -18, { size: 110, color: "#ffffff", fam: "mono", a: q }); T("Breadth-First Search", 0, 62, { size: 34, color: "#9fe8e2", fam: "mono", a: q }); });
    sparkle(540, 780, AT(1, "BFS") + 0.05, { n: 34, r: 420 });
    const p = pop(t, AT(1, "بالعرض") - 0.1, 0.45); withT(540, 1050, p * ex, p * ex, 0, () => { fillRR(-260, -54, 520, 108, 54, C.teal, clamp(p * 2), 16); T("بالعرض ↔ مو بالعمق", 0, 4, { size: 46, color: "#ffffff", a: clamp(p * 2) }); }); }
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
// ---------- host on the left, under the graph: walks in, thinks at the trap, presents the rule and the queue, studies the run, celebrates Sara
const HOSTX = 170, HOSTY = 1780, HOSTH = 400;
function hostPose(t) { const seq = [[SCN.setup.t0 + 0.1, "walking"], [SCN.setup.t0 + 1.8, "front"], [L0(3), "thinking"], [L0(4), "presenting"], [L0(6), "studying"], [PL.found, "celebrating"], [PL.found + 1.4, "happy"], [L0(9), "hero"]]; let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  if (!PL) PL = plan(); const t0 = SCN.setup.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "graph", "teaser", "khwarizmo"];

window.collectSfx = () => {
  PL = PL || plan(); const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); RINGS.forEach((r, i) => ev(0.15 + (i + 1) * 0.55 - 0.1, "rise", i)); for (let i = 1; i < 8; i++) ev(0.6 + i * 0.45, "tick", i % 7); ev(AT(0, "ونصف"), "found", 9); ev(AT(0, "شخص") - 0.2, "pop", 1);
  ev(AT(1, "BFS") - 0.15, "flip", 1); ev(AT(1, "BFS") + 0.05, "found", 9); ev(AT(1, "بالعرض") - 0.1, "pop");
  ORDER.forEach((k, i) => ev(L0(2) + 0.1 + i * 0.09, "card", i % 4)); ev(AT(2, "ساره", "سارة") - 0.1, "pop", 2);
  ev(L0(3) - 0.1, "swish", 1); for (let i = 0; i < 4; i++) ev(lerp(L0(3) + 0.35, AT(3, "أربع") - 0.15, (i + 1) / 4), "tick", i + 2); ev(AT(3, "أربع") - 0.1, "no");
  ev(AT(4, "الأقرب") - 0.15, "pop", 2); [0, 1, 2].forEach((i) => ev(AT(4, "طبقة", "طبقه") - 0.3 + i * 0.35, "swish", i));
  ev(AT(5, "طابورا", "طابوراً") - 0.4, "card");
  PL.q.forEach((x, i) => { ev(x.tin - 0.4, "swish", i % 4); ev(x.tin, "pop", 2 + (i % 4)); if (x.tout < 1e8) ev(x.tout, "tick", 3); });
  ev(AT(6, "ليست") - 0.1, "no", 1); ev(PL.found + 0.05, "found", 9); ev(PL.found + 0.1, "rise", 2);
  ev(L0(8) + 0.1, "found", 4); ev(L0(8) + 0.2, "pop", 1); ev(L0(8) + 0.65, "pop", 2);
  [1, 2, 3].forEach((lv) => ev(AT(9, "الدرجه", "الدرجة") - 0.5 + lv * 0.25, "tick", lv)); ev(AT(9, "LinkedIn") - 0.1, "pop");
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
