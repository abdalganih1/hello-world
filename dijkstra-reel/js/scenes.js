// Dijkstra reel v2 (خوارزموسفير #6). The owner found v1 too shallow: it never made clear that the best route is the one with the
// least total COST, not the fewest stops. Lines: 0 hook (2 stops or 4: which is faster?) · 1 the name + the idea (least cost, not
// fewest stops) · 2 cost = the number on a road (minutes, km, a fare) · 3 the 2-stop route: 6 + 9 = 15 · 4 labels: home 0, the rest ∞
// · 5 the loop: fix the cheapest unfixed place, update its neighbours if a road is cheaper · 6..9 the run (fix home, cafe, station,
// market) · 10 why a fixed place is final (any other route passes a pricier place; costs are never negative) · 11 result: 4 stops in
// 10 min beat 2 stops in 15 · 12 teaser + follow
"use strict";
window.EPISODE = 6; // خوارزموسفير #6
// ---------- the graph: home (right) -> office (left); the bottom line is the 2-stop route (6 + 9 = 15), the zigzag the 4-stop one (10)
const N = {
  A: { x: 880, y: 1000, ic: "🏠", lab: "البيت" },
  B: { x: 715, y: 650, ic: "☕", lab: "المقهى" },
  C: { x: 545, y: 1000, ic: "⛽", lab: "المحطة" },
  D: { x: 360, y: 650, ic: "🏪", lab: "السوق" },
  E: { x: 195, y: 1000, ic: "🏢", lab: "المكتب" },
};
const ORDER = ["A", "B", "C", "D", "E"];
const EDGES = [["A", "B", 2], ["A", "C", 6], ["B", "C", 3], ["B", "D", 7], ["C", "D", 2], ["C", "E", 9], ["D", "E", 3]];
const BEST = ["AB", "BC", "CD", "DE"], TRAP = ["AC", "CE"], NR = 62;
const W8 = Object.fromEntries(EDGES.map(([u, v, w]) => [u + v, w]));
const ek = (u, v) => (W8[u + v] != null ? u + v : v + u);
let PL = null;
function plan() {
  const tE = L1(9) - 0.15;
  const cur = { A: [L0(6) - 0.1, L1(6) + 0.05], B: [L0(7) - 0.1, L1(7) + 0.05], C: [L0(8) - 0.1, L1(8) + 0.05], D: [L0(9) - 0.1, tE], E: [tE, tE + 0.5] };
  // distance updates: [time, node, value, from, sum bubble from]
  const up = [[AT(4, "صفر") - 0.05, "A", 0, null],
    [AT(6, "باثنتين") - 0.05, "B", 2, "A"], [AT(6, "بست") - 0.05, "C", 6, "A"],
    [AT(7, "خمس") - 0.1, "C", 5, "B", AT(7, "باثنتين") - 0.1], [AT(7, "بتسع") - 0.05, "D", 9, "B"],
    [AT(8, "بسبع") - 0.1, "D", 7, "C"], [AT(8, "بأربع") - 0.05, "E", 14, "C"],
    [AT(9, "بعشر") - 0.1, "E", 10, "D"]];
  return { cur, up };
}
const distAt = (v, t) => { let d = null, prev = null, tu = -1, from = null; for (const u of PL.up) if (u[1] === v && t >= u[0]) { prev = d; d = u[2]; tu = u[0]; from = u[3]; } return { d, prev, tu, from }; };
const stateAt = (v, t) => { const c = PL.cur[v]; return t < c[0] ? "" : t < c[1] ? "cur" : "done"; };
const gA = (t) => 1 - P(t, SCN.teaser.t0 - 0.1, 0.35);
const gDim = (t) => 1 - 0.9 * win(t, L0(1) - 0.25, L0(2) - 0.15, 0.3);   // the graph steps back for the name card
const hookOn = (t) => 1 - P(t, L0(1) - 0.3, 0.3);
function node(k, t, a) {
  const n = N[k], st = stateAt(k, t), s = 1 + 0.12 * imp(t, PL.cur[k][0], 0.45); if (a <= 0) return;
  const fill = st === "cur" ? C.gold : st === "done" ? C.teal : "#ffffff";
  if (st === "cur") { const pu = (NOW * 1.4) % 1; ring(n.x, n.y, NR + 10 + pu * 40, hexA(C.gold, 0.6), 6 * (1 - pu), a * (1 - pu)); }
  withT(n.x, n.y, s, s, 0, () => { circle(0, 0, NR, fill, a, 18); ring(0, 0, NR, st ? fill : C.line, 5, a); T(n.ic, 0, 4, { size: 58, a }); });
  // fixed = pinned: a navy pin badge
  if (st === "done") { const c = pop(t, PL.cur[k][1], 0.4); withT(n.x + 46, n.y - 46, c, c, 0, () => { circle(0, 0, 24, C.navy, a * clamp(c * 2)); T("📌", 0, 2, { size: 24, a: a * clamp(c * 2) }); }); }
  const top = n.y < 800, lx = top ? n.x + (n.x > 540 ? 1 : -1) * 120 : n.x; T(n.lab, lx, top ? n.y + 4 : n.y + 100, { size: 34, color: C.navy, a });
  // the cost tag above the place: ∞ until known; an update strikes the old value out
  const ta = a * P(t, AT(4, "كلفة", "كلفه") - 0.2, 0.3) * (k === "A" || t < L0(11) ? 1 : 1); if (ta <= 0) return;
  const { d, prev, tu } = distAt(k, t), np = pop(t, tu, 0.45), yy = n.y - 104, best = k === "E" && t >= L0(11), w = best ? 150 : 104;
  const inf = imp(t, AT(4, "نهايه", "نهاية") - 0.05, 0.5) * (d == null ? 1 : 0), sc = 1 + 0.15 * inf;
  withT(n.x, yy, sc, sc, 0, () => { fillRR(-w / 2, -32, w, 64, 32, d == null ? "#ffffff" : best ? C.teal : st === "done" ? C.teal2 : C.navy, ta, 12); if (d == null) strokeRR(-w / 2, -32, w, 64, 32, C.line, 3, ta); });
  if (d == null) T("∞", n.x, yy + 4, { size: 40, fam: "mono", color: C.mut, a: ta });
  else { withT(n.x, yy, 0.6 + 0.4 * np, 0.6 + 0.4 * np, 0, () => T(best ? `${d} د ✓` : String(d), 0, 4, { size: 40, fam: best ? "Cairo" : "mono", color: "#ffffff", a: ta * clamp(np * 2) }));
    if (prev != null) { const pa = ta * (1 - P(t, tu + 1.1, 0.4)), sx = n.x + w / 2 + 40, sy = yy - 4; if (pa > 0) { T(String(prev), sx, sy, { size: 34, fam: "mono", color: C.red, a: pa }); seg(sx - 24, sy + 4, sx - 24 + 48 * eio(P(t, tu - 0.15, 0.3)), sy - 4, C.red, 5, pa); } } }
}
// the number badges along a route in the hook: «1, 2» on the 2-stop line, «1..4» on the zigzag
function stopBadges(t, keys, col, t0, side, a) {
  keys.forEach((k, i) => { const p = pop(t, t0 + i * 0.12, 0.4); if (p <= 0) return; const n = N[k];
    withT(n.x + side * 52, n.y - 52, p, p, 0, () => { circle(0, 0, 24, col, a * clamp(p * 2), 6); T(String(i + 1), 0, 3, { size: 28, fam: "mono", color: "#fff", a: a * clamp(p * 2) }); }); });
}
function routeLine(keys, t, col, lw, a, frac = 1) { const pts = keys.map((k) => N[k]), L = pts.length - 1, f = clamp(frac) * L, kk = Math.min(L - 1, Math.floor(f)), u = f - kk;
  for (let i = 0; i <= kk; i++) { const p = pts[i], q = pts[i + 1], e2 = i < kk ? 1 : u; if (e2 > 0) seg(p.x, p.y, lerp(p.x, q.x, e2), lerp(p.y, q.y, e2), col, lw, a); }
  return [lerp(pts[kk].x, pts[kk + 1].x, u), lerp(pts[kk].y, pts[kk + 1].y, u)]; }
function dashed(p, q, col, lw, a) { if (a <= 0) return; ctx.save(); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -NOW * 60; seg(p.x, p.y, q.x, q.y, col, lw, a); ctx.restore(); }
function edges(t, a) {
  if (a <= 0) return; const res = t >= L0(11) - 0.05;
  EDGES.forEach(([u, v]) => { const p = N[u], q = N[v], k = u + v, trap = TRAP.includes(k), tw = win(t, L0(3) - 0.1, L0(4) - 0.1, 0.25), best = BEST.includes(k);
    let col = C.line, lw = 12; if (trap && tw > 0) { col = hexA(C.red, 0.4 + 0.5 * tw); lw = 12 + 6 * tw; } if (res && best) { col = hexA(C.teal, 0.3); lw = 14; } if (res && trap) col = hexA(C.red, 0.2);
    // a road that just carried an update glows teal for a moment
    const fresh = PL.up.reduce((m, x) => (x[3] && ek(x[3], x[1]) === k ? Math.max(m, win(t, (x[4] ?? x[0] - 0.45) - 0.1, x[0] + 0.7, 0.15)) : m), 0); if (fresh > 0 && !res) { col = C.teal; lw = 12 + 4 * fresh; }
    seg(p.x, p.y, q.x, q.y, col, lw, a); });
  // hook: the two routes, each with its stop count
  const ho = hookOn(t); if (ho > 0) {
    const t2 = AT(0, "بمحطتين") - 0.35, t4 = AT(0, "بأربع") - 0.35;
    routeLine(["A", "C", "E"], t, C.navy, 16, a * ho, eio(P(t, t2, 0.6))); routeLine(["A", "B", "C", "D", "E"], t, C.teal2, 16, a * ho, eio(P(t, t4, 0.9)));
    stopBadges(t, ["C", "E"], C.navy, t2 + 0.3, -1, a * ho); stopBadges(t, ["B", "C", "D", "E"], C.teal2, t4 + 0.3, 1, a * ho); }
  // why: the other way into the station, through the market (already 7): dashed red
  const wy = win(t, AT(10, "أغلى", "اغلى") - 0.35, L0(11) - 0.1, 0.25); if (wy > 0) dashed(N.D, N.C, C.red, 12, a * wy);
  // result: trace back from the office along the remembered arrows, then the best route draws itself and a car drives it
  if (res) { const bt = P(t, L0(11) + 0.05, 0.7); if (bt > 0 && bt < 1) { const [x, y] = routeLine(["E", "D", "C", "B", "A"], t, hexA(C.gold, 0.9), 8, a, eio(bt)); halo(x, y, 46, "rgba(246,183,60,0.6)", a); circle(x, y, 12, C.gold, a); }
    const rp = eio(P(t, L0(11) + 0.8, 1.4)); if (rp > 0) { const [cx, cy] = routeLine(["A", "B", "C", "D", "E"], t, C.teal, 16, a, rp); if (rp < 1) { halo(cx, cy, 60, "rgba(31,181,181,0.45)", a); T("🚗", cx, cy, { size: 54, a }); } } }
  // weights: white discs at the midpoints, they appear on «الرقم» and bump on every unit
  const wT = AT(2, "الرقم") - 0.1, bump = ["دقائق", "كيلومترات", "أجره"].reduce((m, w) => Math.max(m, imp(t, AT(2, w, "أجرة") - 0.05, 0.45)), 0);
  EDGES.forEach(([u, v, w], i) => { const p = N[u], q = N[v], k = u + v, wp = pop(t, wT + i * 0.07, 0.4); if (wp <= 0) return; const s = wp * (1 + 0.18 * bump);
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, hot = (TRAP.includes(k) && win(t, L0(3) - 0.1, L0(4) - 0.1, 0.25) > 0) || (t >= L0(11) && BEST.includes(k)), why = k === "CD" && t >= L0(10) && t < L0(11);
    const col = hot ? (t >= L0(11) ? C.teal : C.red) : why ? C.red : C.navy;
    withT(mx, my, s, s, 0, () => { circle(0, 0, 32, "#ffffff", a * clamp(wp * 2), 10); ring(0, 0, 32, hot || why ? col : C.line, 4, a * clamp(wp * 2)); T(String(w), 0, 3, { size: 34, fam: "mono", color: col, a: a * clamp(wp * 2) }); }); });
  // where each place came from: a small arrowhead on the road from its best neighbour (that is how the route is read back at the end)
  ORDER.forEach((k) => { const { from, tu } = distAt(k, t); if (!from) return; const p = N[from], q = N[k], f = 0.66, x = lerp(p.x, q.x, f), y = lerp(p.y, q.y, f), an = Math.atan2(q.y - p.y, q.x - p.x), g = eo(P(t, tu, 0.35));
    const col = t >= L0(11) ? C.teal : C.navy; withT(x, y, g, g, an, () => { poly([[-16, -15], [12, 0], [-16, 15]], col, 4, a * g, true, col); }); });
  // pulses travelling along a road toward the place they update, with the sum written over the road
  PL.up.forEach(([tu, v, d, from, tb]) => { if (!from) return; const u = P(t, tu - 0.45, 0.45), p = N[from], q = N[v];
    if (u > 0 && u < 1) { const x = lerp(p.x, q.x, eio(u)), y = lerp(p.y, q.y, eio(u)); halo(x, y, 40, "rgba(31,181,181,0.55)", a); circle(x, y, 12, C.teal, a); }
    const b0 = tb ?? tu - 0.5, ba = a * P(t, b0, 0.25) * (1 - P(t, tu + 1.2, 0.3)); if (ba <= 0) return; const bs = pop(t, b0, 0.4);
    const bx = (p.x + q.x) / 2, by = (p.y + q.y) / 2 - 78;
    const dFrom = PL.up.filter((x) => x[1] === from && x[0] <= tu).pop()[2], s = `${dFrom} + ${W8[ek(from, v)]} = ${d}`;
    withT(bx, by, bs, bs, 0, () => { const w = measure(s, 34, 900, "mono") + 40; fillRR(-w / 2, -30, w, 60, 30, "#ffffff", ba, 12); strokeRR(-w / 2, -30, w, 60, 30, C.teal, 3, ba); T(s, 0, 3, { size: 34, fam: "mono", color: C.navy, a: ba }); }); });
}
// ---------- the strip under the graph (y 1225): the stop counts, the units, the trap sum, the ∞ note, the two-step loop, why, the verdict
const BY = 1225;
function chip(x, w, txt, bg, fg, a, o = {}) { if (a <= 0) return; fillRR(x - w / 2, BY - 46, w, 92, 46, bg, a, o.sh ?? 12); if (o.stroke) strokeRR(x - w / 2, BY - 46, w, 92, 46, o.stroke, 4, a); T(txt, x, BY + 4, { size: o.size || 40, color: fg, a, fam: o.fam }); }
function popChip(t, t0, t1, x, w, txt, bg, fg, a, o = {}) { const s = pop(t, t0, 0.45) * (1 - P(t, t1, 0.25)); if (s <= 0) return; withT(x, BY, s, s, 0, () => withT(-x, -BY, 1, 1, 0, () => chip(x, w, txt, bg, fg, a * clamp(s * 2), o))); }
function strip(t, a) {
  if (a <= 0) return;
  // hook: «محطتين» vs «4 محطات», a gold «؟» between them on «أسرع»
  const h1 = L0(1) - 0.3; popChip(t, AT(0, "بمحطتين") - 0.2, h1, 790, 250, "محطتين", C.navy, "#fff", a); popChip(t, AT(0, "بأربع") - 0.2, h1, 330, 250, "4 محطات", C.teal2, "#fff", a);
  { const q = pop(t, AT(0, "أسرع") - 0.15, 0.45) * (1 - P(t, h1, 0.25)); if (q > 0) withT(560, BY, q, q, Math.sin(t * 8) * 0.08, () => { circle(0, 0, 50, C.gold, a * clamp(q * 2), 14); T("؟", 0, 8, { size: 66, color: "#fff", a: a * clamp(q * 2) }); }); }
  // answer: least cost ✓ / fewest stops ✗ (under the name card)
  { const e = 1 - P(t, L0(2) - 0.2, 0.25), c1 = pop(t, AT(1, "كلفه", "كلفة") - 0.15, 0.45), c2 = pop(t, AT(1, "لا") - 0.1, 0.45);
    if (c1 > 0 && e > 0) withT(725, 1010, c1 * e, c1 * e, 0, () => { fillRR(-190, -46, 380, 92, 46, C.teal, a * clamp(c1 * 2), 14); T("✓ الأقل كلفة", 0, 4, { size: 42, color: "#fff", a: a * clamp(c1 * 2) }); });
    if (c2 > 0 && e > 0) withT(345, 1010, c2 * e, c2 * e, 0, () => { fillRR(-190, -46, 380, 92, 46, C.redSoft, a * clamp(c2 * 2), 10); strokeRR(-190, -46, 380, 92, 46, C.red, 3, a * clamp(c2 * 2)); T("✗ الأقل محطات", 0, 4, { size: 40, color: C.red, a: a * clamp(c2 * 2) }); seg(-150, 4, -150 + 300 * eio(P(t, AT(1, "لا") + 0.15, 0.35)), 4, C.red, 6, a * clamp(c2 * 2)); }); }
  // cost: one chip that flips to each unit as it is said
  { const us = [["⏱️ دقائق", "دقائق"], ["📏 كيلومترات", "كيلومترات"], ["💵 أجرة", "أجره"]], e = 1 - P(t, L0(3) - 0.25, 0.25); let cur = -1;
    us.forEach(([, w], i) => { if (t >= AT(2, w, "أجرة") - 0.15) cur = i; });
    if (cur >= 0 && e > 0) { const t0 = AT(2, us[cur][1], "أجرة") - 0.15, f = cur ? Math.abs(Math.cos(Math.PI * clamp(P(t, t0 - 0.12, 0.24)) / 1)) : 1, s = (cur ? 1 : pop(t, t0, 0.45)) * e;
      withT(560, BY, s, s * (cur && t < t0 + 0.12 ? Math.max(0.05, f) : 1), 0, () => { fillRR(-250, -46, 500, 92, 46, "#ffffff", a, 14); strokeRR(-250, -46, 500, 92, 46, C.teal, 4, a); T(us[cur][0], 0, 4, { size: 44, color: C.navy, a }); }); } }
  // trap: 6 + 9 = 15 built as it is said
  { const t6 = AT(3, "سته", "ستة") - 0.1, t9 = AT(3, "تسعة", "تسعه") - 0.1, t15 = AT(3, "خمس") - 0.1, s = pop(t, t6, 0.45) * (1 - P(t, L0(4) - 0.2, 0.25));
    if (s > 0) withT(560, BY, s, s, 0, () => { fillRR(-280, -48, 560, 96, 48, C.redSoft, a * clamp(s * 2), 10);
      T("6", -40, 4, { size: 48, fam: "mono", color: C.red, a: a * clamp(s * 2) }); T("+ 9", 50, 4, { size: 48, fam: "mono", color: C.red, a: a * P(t, t9, 0.25) });
      T("= 15", 170, 4, { size: 48, fam: "mono", color: C.red, a: a * P(t, t15, 0.25) }); T("دقيقة", -185, 4, { size: 40, color: C.red, a: a * P(t, t15 + 0.2, 0.25) }); }); }
  // labels: what ∞ means
  popChip(t, AT(4, "نهايه", "نهاية") - 0.1, L0(5) - 0.25, 560, 560, "∞ = لسّا ما وصلنالو", "#ffffff", C.navy, a, { stroke: C.line, size: 40 });
  // the loop: ① fix the cheapest ② update the neighbours; it stays through the run and lights up on every use
  { const e = 1 - P(t, L0(10) - 0.25, 0.25), s1 = pop(t, AT(5, "نثبت") - 0.1, 0.45) * e, s2 = pop(t, AT(5, "ونحدث") - 0.1, 0.45) * e;
    const g1 = [6, 7, 8, 9].reduce((m, i) => Math.max(m, imp(t, L0(i) - 0.05, 0.7)), imp(t, AT(5, "نثبت"), 0.7)), g2 = PL.up.reduce((m, x) => (x[3] ? Math.max(m, imp(t, x[0], 0.7)) : m), imp(t, AT(5, "ونحدث"), 0.7));
    if (s1 > 0) withT(745, BY, s1 * (1 + 0.08 * g1), s1 * (1 + 0.08 * g1), 0, () => { halo(0, 0, 260, "rgba(246,183,60,0.5)", a * g1); fillRR(-200, -46, 400, 92, 46, C.navy, a * clamp(s1 * 2), 14); T("① ثبّت الأرخص 📌", 0, 4, { size: 38, color: "#fff", a: a * clamp(s1 * 2) }); });
    if (s2 > 0) withT(335, BY, s2 * (1 + 0.08 * g2), s2 * (1 + 0.08 * g2), 0, () => { halo(0, 0, 260, "rgba(31,181,181,0.5)", a * g2); fillRR(-200, -46, 400, 92, 46, C.teal, a * clamp(s2 * 2), 14); T("② حدّث الجيران ✏️", 0, 4, { size: 38, color: "#fff", a: a * clamp(s2 * 2) }); }); }
  // why: a pinned place is final, because any other way in passes a pricier place
  { const tw = AT(10, "أغلى", "اغلى") - 0.2, tn = AT(10, "والكلفه", "والكلفة") - 0.15, e = 1 - P(t, L0(11) - 0.25, 0.25);
    const s1 = pop(t, L0(10) + 0.05, 0.45) * (1 - P(t, tn - 0.2, 0.2)) * e; if (s1 > 0) withT(560, BY, s1, s1, 0, () => { fillRR(-330, -46, 660, 92, 46, "#ffffff", a * clamp(s1 * 2), 12); strokeRR(-330, -46, 660, 92, 46, C.line, 3, a * clamp(s1 * 2));
      T(t < tw ? "📌 المحطة = 5 … أكيد؟" : "طريق تاني: \u20667 + 2 = 9 > 5\u2069 ✗", 0, 4, { size: 40, color: t < tw ? C.navy : C.red, fam: t < tw ? "Cairo" : "Cairo", a: a * clamp(s1 * 2) }); });
    popChip(t, tn, L0(11) - 0.25, 560, 560, "✓ الكلفة ما بتكون سالبة", C.tealSoft, C.teal2, a, { stroke: C.teal }); }
  // verdict: 4 stops = 10 min ✓ vs 2 stops = 15 min ✗
  { const e = 1 - P(t, SCN.teaser.t0 - 0.2, 0.25), v1 = pop(t, AT(11, "أربع") - 0.1, 0.45) * e, v2 = pop(t, AT(11, "أسرع") - 0.1, 0.45) * e;
    if (v1 > 0) withT(745, BY, v1, v1, 0, () => { fillRR(-205, -46, 410, 92, 46, C.teal, a * clamp(v1 * 2), 14); T("✓ 4 محطات = 10 د", 0, 4, { size: 38, color: "#fff", a: a * clamp(v1 * 2) }); });
    if (v2 > 0) withT(330, BY, v2, v2, 0, () => { fillRR(-195, -46, 390, 92, 46, C.redSoft, a * clamp(v2 * 2), 10); strokeRR(-195, -46, 390, 92, 46, C.red, 3, a * clamp(v2 * 2)); T("محطتين = 15 د", 0, 4, { size: 38, color: C.red, a: a * clamp(v2 * 2) });
      seg(-160, 4, -160 + 320 * eio(P(t, AT(11, "أسرع") + 0.2, 0.35)), 4, C.red, 6, a * clamp(v2 * 2)); }); }
}
// ---------- the name card (line 1), over the dimmed graph
function nameCard(t) {
  const tn = AT(1, "ديكسترا") - 0.1; if (t < tn - 0.2 || t > L0(2) + 0.2) return; const k = lerp(0.8, 1, back(P(t, tn, 0.45), 1.5)), ex = 1 - P(t, L0(2) - 0.2, 0.3), q = clamp(P(t, tn - 0.05, 0.2) * 2);
  withT(540, 790, k * ex, k * ex, 0, () => { fillRR(-300, -90, 600, 180, 46, C.navy, q * ex, 36); T("Dijkstra", 0, 6, { size: 86, color: "#ffffff", fam: "mono", a: q * ex }); });
  const r = imp(t, tn + 0.15, 0.7); ring(540, 790, 160 + 260 * (1 - r), hexA(C.teal, 0.6), 10 * r + 1, r * ex); sparkle(540, 790, tn + 0.15, { n: 34, r: 420 });
}
SCENES.graph = (t) => {
  if (!PL) PL = plan(); const a = gA(t); if (a <= 0) return; const g = a * gDim(t);
  edges(t, g); ORDER.forEach((k) => node(k, t, g));
  // why: the station rings gold (is its 5 final?)
  { const w = win(t, L0(10), L0(11) - 0.1, 0.25); if (w > 0) { const pu = (NOW * 1.2) % 1; ring(N.C.x, N.C.y, NR + 12 + pu * 46, hexA(C.gold, 0.8), 7 * (1 - pu), g * w * (1 - pu)); } }
  // result: count the stops along the best route as the car passes them
  if (t >= L0(11)) ["B", "C", "D", "E"].forEach((k, i) => { const c = pop(t, L0(11) + 0.8 + (i + 1) * 0.35 - 0.1, 0.4) * (1 - P(t, SCN.teaser.t0 - 0.2, 0.25)); if (c <= 0) return;
    withT(N[k].x - 54, N[k].y + 50, c, c, 0, () => { circle(0, 0, 24, C.teal, g * clamp(c * 2), 6); T(String(i + 1), 0, 3, { size: 28, fam: "mono", color: "#fff", a: g * clamp(c * 2) }); }); });
  if (t >= L0(11) + 2.2 && t < SCN.teaser.t0) sparkle(N.E.x, N.E.y, L0(11) + 2.2, { n: 34, r: 300 });
  strip(t, a); nameCard(t);
};
// ---------- teaser: "?" -> «في الريل القادم» -> follow card
const TL_ = 12;
SCENES.teaser = (t) => {
  const XO = 1 - eio(P(t, -0.2 + AT(TL_, "تابع") - 0.25, 0.35));
  const s0 = SCN.teaser.t0; if (t < s0 - 0.1) return; const e = eo(P(t, s0, 0.5)); KR("wink", 540, 1720 + (1 - e) * 600, 700, { bob: 0.6 });
  const rv = AT(TL_, "Reel"), q = pop(t, s0 + 0.05, 0.45), wob = Math.sin(t * 9) * 0.06 * win(t, s0 + 0.4, rv, 0.15);
  for (let k = 0; k < 2; k++) { const u = ((t - s0) * 1.3 + k / 2) % 1; ring(540, 680 - 140 * (1 - XO), 130 + u * 110, hexA(C.teal, 0.5), 6 * (1 - u), (1 - u) * clamp(q) * XO); }
  withT(540, 680 - 140 * (1 - XO), q * XO, q * XO, wob, () => { circle(0, 0, 130, C.navy, clamp(q * 2), 30); T("؟", 0, 12, { size: 170, color: "#fff", a: clamp(q * 2) }); });
  const p = pop(t, rv + 0.1, 0.5); withT(540, 900 - 160 * (1 - XO), p * XO, p * XO, 0, () => T("في الريل القادم 👀", 0, 0, { size: 84, color: C.teal, a: clamp(p * 2) * XO }));
  followOutro(t, TL_);
};
// ---------- host bottom-left, under the graph, from the first frame
const HOSTX = 200, HOSTY = 1740, HOSTH = 420;
function hostPose(t) { const seq = [[0, "thinking"], [AT(1, "ديكسترا") - 0.2, "presenting"], [L0(3), "thinking"], [L0(5), "working"], [L0(6), "studying"], [L0(10), "idea"], [L0(11) + 1.6, "celebrating"], [L0(11) + 3.0, "happy"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t1 = SCN.teaser.t0 - 0.1; if (t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = since > 0 ? P(t, since, 0.3) : 1; let sx = 1, sy = 1; if (sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)); let y = HOSTY + exit * 900;
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, HOSTX, y, pose === "celebrating" ? HOSTH * 0.97 : HOSTH, { sx, sy, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["graph", "teaser", "khwarizmo"];

window.collectSfx = () => {
  PL = PL || plan(); const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); ev(0.05, "pop");
  ev(AT(0, "بمحطتين") - 0.35, "swish", 1); ev(AT(0, "بمحطتين") - 0.05, "tick", 1); ev(AT(0, "بمحطتين") + 0.07, "tick", 2);
  ev(AT(0, "بأربع") - 0.35, "swish", 2); for (let i = 0; i < 4; i++) ev(AT(0, "بأربع") - 0.05 + i * 0.12, "tick", 3 + i); ev(AT(0, "أسرع") - 0.15, "pop", 2);
  ev(L0(1) - 0.25, "swish", 0); ev(AT(1, "ديكسترا") - 0.15, "flip", 1); ev(AT(1, "ديكسترا") + 0.05, "found", 9); ev(AT(1, "كلفه", "كلفة") - 0.15, "pop", 1); ev(AT(1, "لا") - 0.1, "no");
  ev(L0(2) - 0.2, "swish", 3); EDGES.forEach((x, i) => ev(AT(2, "الرقم") - 0.1 + i * 0.07, "tick", i % 7)); ["دقائق", "كيلومترات", "أجره"].forEach((w, i) => ev(AT(2, w, "أجرة") - 0.15, i ? "flip" : "pop", 2 + i));
  ev(L0(3) - 0.1, "swish", 1); ev(AT(3, "سته", "ستة") - 0.1, "pop", 1); ev(AT(3, "تسعة", "تسعه") - 0.1, "tick", 2); ev(AT(3, "خمس") - 0.1, "no");
  ORDER.forEach((k, i) => ev(AT(4, "كلفة", "كلفه") - 0.2 + i * 0.06, "card", i)); ev(AT(4, "صفر") - 0.05, "pop", 3); ev(AT(4, "نهايه", "نهاية") - 0.1, "pop", 1);
  ev(AT(5, "نثبت") - 0.1, "drop"); ev(AT(5, "ونحدث") - 0.1, "pop", 2);
  PL.up.forEach(([tu, v, d, from, tb], i) => { if (from) { ev(tu - 0.45, "swish", i % 4); if (tb != null || true) ev((tb ?? tu - 0.5), "card", i % 5); } ev(tu, "pop", 2 + (i % 4)); });
  ORDER.forEach((k) => { ev(PL.cur[k][0], "drop"); ev(PL.cur[k][1], "tick", 4); });
  ev(L0(10) - 0.05, "swish", 2); ev(AT(10, "أغلى", "اغلى") - 0.2, "no"); ev(AT(10, "والكلفه", "والكلفة") - 0.15, "found", 3);
  ev(L0(11) + 0.05, "rise", 2); ev(AT(11, "أربع") - 0.1, "found", 4); ev(AT(11, "أسرع") - 0.1, "no"); for (let i = 0; i < 4; i++) ev(L0(11) + 0.8 + (i + 1) * 0.35 - 0.1, "tick", 3 + i); ev(L0(11) + 2.2, "found", 9);
  ev(SCN.teaser.t0 + 0.05, "pop"); ev(AT(TL_, "Reel") + 0.1, "pop", 1); { const tf = AT(TL_, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(TL_, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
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
