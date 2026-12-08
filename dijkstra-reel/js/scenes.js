// Dijkstra reel (خوارزموسفير #6). Hook: a map app finds the shortest route instantly, without trying every route.
// Lines: 0 hook · 1 the name (designed in 20 minutes) · 2 setup (home -> office, minutes on every road) · 3 the trap (the direct-looking
// route: 15 min) · 4 the rule (always go to the nearest place not visited yet) · 5 step 1 from home (2, 6) · 6 step 2: 5 instead of 6
// · 7 repeat: 7 instead of 9, 10 instead of 14 · 8 result: 10 min, 4 stops · 9 it never tries every route · 10 teaser + follow
"use strict";
window.EPISODE = 6; // خوارزموسفير #6
// ---------- the graph: home (right) -> office (left); the bottom line is the route that looks direct (6 + 9 = 15)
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
const ek = (u, v) => (EDGES.some((e) => e[0] + e[1] === u + v) ? u + v : v + u);
let PL = null;
function plan() {
  const vA = [L0(5) - 0.1, L1(5) + 0.05], vB = [L0(6) - 0.05, L1(6) + 0.05], tD = AT(7, "ثم") - 0.25, vC = [L0(7) - 0.05, tD], vD = [tD, L1(7) + 0.05], vE = [L0(8) - 0.05, L0(8) + 1.6];
  // distance updates: [time, node, value, from]
  const up = [[AT(4, "اذهب") - 0.1, "A", 0, null],
    [AT(5, "دقيقتان") - 0.05, "B", 2, "A"], [AT(5, "وست") - 0.05, "C", 6, "A"],
    [AT(6, "خمس") - 0.1, "C", 5, "B"], [AT(6, "بدل") + 0.25, "D", 9, "B"],
    [AT(7, "سبع") - 0.1, "D", 7, "C"], [AT(7, "سبع") + 0.55, "E", 14, "C"],
    [AT(7, "عشر") - 0.1, "E", 10, "D"]];
  return { cur: { A: vA, B: vB, C: vC, D: vD, E: vE }, up };
}
const distAt = (v, t) => { let d = null, prev = null, tu = -1; for (const u of PL.up) if (u[1] === v && t >= u[0]) { prev = d; d = u[2]; tu = u[0]; } return { d, prev, tu }; };
const stateAt = (v, t) => { const c = PL.cur[v]; return t < c[0] ? "" : t < c[1] ? "cur" : "done"; };
const gA = (t) => P(t, L0(2) - 0.15, 0.3) * (1 - P(t, SCN.teaser.t0 - 0.1, 0.35));
function node(k, t, a) {
  const n = N[k], st = stateAt(k, t), e = pop(t, L0(2) + 0.1 + ORDER.indexOf(k) * 0.12, 0.45), s = e * (1 + 0.12 * imp(t, PL.cur[k][0], 0.45));
  if (a <= 0 || e <= 0) return; const ea = a * clamp(e * 2), fill = st === "cur" ? C.gold : st === "done" ? C.teal : "#ffffff", ink = st ? "#ffffff" : C.navy;
  if (st === "cur") { const pu = (NOW * 1.4) % 1; ring(n.x, n.y, NR + 10 + pu * 40, hexA(C.gold, 0.6), 6 * (1 - pu), ea * (1 - pu)); }
  withT(n.x, n.y, s, s, 0, () => { circle(0, 0, NR, fill, ea, 18); ring(0, 0, NR, st ? fill : C.line, 5, ea); T(n.ic, 0, 4, { size: 58, a: ea }); });
  if (st === "done" && k !== "E") { const c = pop(t, PL.cur[k][1], 0.4); withT(n.x + 46, n.y - 46, c, c, 0, () => { circle(0, 0, 20, C.navy, ea * clamp(c * 2)); T("✓", 0, 2, { size: 24, color: "#fff", a: ea * clamp(c * 2) }); }); }
  const top = n.y < 800, lx = top ? n.x + (n.x > 540 ? 1 : -1) * 120 : n.x; T(n.lab, lx, top ? n.y + 4 : n.y + 100, { size: 34, color: C.navy, a: ea });
  // the distance tag above the node: ∞ until a time is known; an update strikes the old value out
  const ta = ea * P(t, AT(4, "اذهب") - 0.4, 0.3); if (ta <= 0) return; const { d, prev, tu } = distAt(k, t), np = pop(t, tu, 0.45), yy = n.y - 104;
  const best = k === "E" && t >= L0(8), w = best ? 150 : 104;
  fillRR(n.x - w / 2, yy - 32, w, 64, 32, d == null ? "#ffffff" : best ? C.teal : C.navy, ta, 12); strokeRR(n.x - w / 2, yy - 32, w, 64, 32, d == null ? C.line : "rgba(0,0,0,0)", 3, ta);
  if (d == null) T("∞", n.x, yy + 4, { size: 40, fam: "mono", color: C.mut, a: ta });
  else { withT(n.x, yy, 0.6 + 0.4 * np, 0.6 + 0.4 * np, 0, () => T(best ? `${d} د ✓` : String(d), 0, 4, { size: 40, fam: best ? "Cairo" : "mono", color: "#ffffff", a: ta * clamp(np * 2) }));
    if (prev != null) { const pa = ta * (1 - P(t, tu + 0.9, 0.4)), sx = n.x + w / 2 + 40, sy = yy - 4; if (pa > 0) { T(String(prev), sx, sy, { size: 34, fam: "mono", color: C.red, a: pa }); seg(sx - 24, sy + 4, sx - 24 + 48 * eio(P(t, tu - 0.15, 0.3)), sy - 4, C.red, 5, pa); } } }
}
function edges(t, a) {
  if (a <= 0) return; const res = t >= L0(8) - 0.05, rp = eio(P(t, L0(8) + 0.2, 1.4));
  EDGES.forEach(([u, v, w], i) => { const p = N[u], q = N[v], k = u + v, dr = eio(P(t, L0(2) + 0.35 + i * 0.08, 0.45)); if (dr <= 0) return;
    const trap = TRAP.includes(k), tw = win(t, L0(3) - 0.1, L0(4) - 0.1, 0.25), best = BEST.includes(k);
    let col = C.line, lw = 12; if (trap && tw > 0) { col = hexA(C.red, 0.4 + 0.5 * tw); lw = 12 + 6 * tw; } if (res && best) { col = hexA(C.teal, 0.35); lw = 14; } if (res && trap) col = hexA(C.red, 0.18);
    // a road that just carried an update glows teal for a moment
    const fresh = PL.up.reduce((m, x) => (x[3] && ek(x[3], x[1]) === k ? Math.max(m, win(t, x[0] - 0.45, x[0] + 0.6, 0.15)) : m), 0); if (fresh > 0 && !res) { col = C.teal; lw = 12 + 4 * fresh; }
    seg(p.x, p.y, lerp(p.x, q.x, dr), lerp(p.y, q.y, dr), col, lw, a); });
  // the best route draws itself in thick teal, a car drives it
  if (res) { const pts = ["A", "B", "C", "D", "E"].map((k) => N[k]), L = BEST.length, f = rp * L, kk = Math.min(L - 1, Math.floor(f)), u = f - kk;
    for (let i = 0; i <= kk; i++) { const p = pts[i], q = pts[i + 1], e2 = i < kk ? 1 : u; seg(p.x, p.y, lerp(p.x, q.x, e2), lerp(p.y, q.y, e2), C.teal, 16, a); }
    const cx = lerp(pts[kk].x, pts[kk + 1].x, u), cy = lerp(pts[kk].y, pts[kk + 1].y, u); if (rp < 1) { halo(cx, cy, 60, "rgba(31,181,181,0.45)", a); T("🚗", cx, cy, { size: 54, a }); } }
  // weights: white discs at the midpoints
  EDGES.forEach(([u, v, w], i) => { const p = N[u], q = N[v], k = u + v, wp = pop(t, AT(2, "وعلى", "دقائقه") - 0.1 + i * 0.07, 0.4); if (wp <= 0) return;
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, hot = (TRAP.includes(k) && win(t, L0(3) - 0.1, L0(4) - 0.1, 0.25) > 0) || (t >= L0(8) && BEST.includes(k));
    withT(mx, my, wp, wp, 0, () => { circle(0, 0, 32, "#ffffff", a * clamp(wp * 2), 10); ring(0, 0, 32, hot ? (t >= L0(8) ? C.teal : C.red) : C.line, 4, a * clamp(wp * 2)); T(String(w), 0, 3, { size: 34, fam: "mono", color: hot ? (t >= L0(8) ? C.teal : C.red) : C.navy, a: a * clamp(wp * 2) }); }); });
  // pulses travelling along a road toward the node they update
  PL.up.forEach(([tu, v, d, from]) => { if (!from) return; const u = P(t, tu - 0.45, 0.45); if (u <= 0 || u >= 1) return; const p = N[from], q = N[v], x = lerp(p.x, q.x, eio(u)), y = lerp(p.y, q.y, eio(u));
    halo(x, y, 40, "rgba(31,181,181,0.55)", a); circle(x, y, 12, C.teal, a); });
}
// the strip under the graph: the trap sum, then the rule, then the result
const BY = 1225;
function strip(t, a) {
  if (a <= 0) return;
  const s1 = pop(t, AT(3, "خمس") - 0.1, 0.45) * (1 - P(t, L0(4) - 0.2, 0.25)); if (s1 > 0) withT(560, BY, s1, s1, 0, () => { fillRR(-260, -48, 520, 96, 48, C.redSoft, a * clamp(s1 * 2), 10); T("\u20666 + 9 = 15\u2069", 90, 4, { size: 46, fam: "mono", color: C.red, a: a * clamp(s1 * 2) }); T("دقيقة", -150, 4, { size: 40, color: C.red, a: a * clamp(s1 * 2) }); const q = pop(t, AT(3, "أقصر") - 0.1, 0.4); T("🤔", -235, 2, { size: 44, a: a * clamp(q * 2) }); });
  const s2 = pop(t, AT(4, "اذهب") - 0.15, 0.45) * (1 - P(t, AT(8, "عشر") - 0.2, 0.25)); if (s2 > 0) withT(570, BY, s2, s2, 0, () => { fillRR(-330, -48, 660, 96, 48, C.navy, a * clamp(s2 * 2), 16); T("📍 الأقرب الذي لم تزره", 0, 4, { size: 42, color: "#ffffff", a: a * clamp(s2 * 2) }); });
  const s3 = pop(t, AT(8, "عشر") - 0.1, 0.45) * (1 - P(t, L0(9) - 0.2, 0.25)); if (s3 > 0) withT(570, BY, s3, s3, 0, () => { fillRR(-300, -48, 600, 96, 48, C.tealSoft, a * clamp(s3 * 2), 12); strokeRR(-300, -48, 600, 96, 48, C.teal, 4, a * clamp(s3 * 2));
    T("10 د ✓", 120, 4, { size: 46, color: C.teal, a: a * clamp(s3 * 2) }); const b = P(t, AT(8, "بدل") - 0.1, 0.3); T("15 د", -110, 4, { size: 42, color: C.red, a: a * clamp(s3 * 2) * b }); seg(-165, 6, -165 + 110 * eio(P(t, AT(8, "بدل"), 0.3)), 2, C.red, 6, a * b); });
  const s4 = pop(t, L0(9) + 0.05, 0.45) * (1 - P(t, SCN.teaser.t0 - 0.2, 0.25)); if (s4 > 0) withT(570, BY, s4, s4, 0, () => { fillRR(-300, -48, 600, 96, 48, "#ffffff", a * clamp(s4 * 2), 12); strokeRR(-300, -48, 600, 96, 48, C.line, 3, a * clamp(s4 * 2));
    T("5 أماكن = 5 زيارات", 0, 4, { size: 42, color: C.navy, a: a * clamp(s4 * 2) }); });
}
SCENES.graph = (t) => {
  if (!PL) PL = plan(); const a = gA(t); if (a <= 0) return;
  edges(t, a); ORDER.forEach((k) => node(k, t, a));
  // «every place once»: a ✓ 1× ripples over the five places
  if (t > L0(9)) ORDER.forEach((k, i) => { const tt = AT(9, "تزور") + i * 0.18, r = imp(t, tt, 0.6); if (r > 0) ring(N[k].x, N[k].y, NR + 10 + 40 * (1 - r), hexA(C.teal, 0.8), 6 * r, a * r); const c = pop(t, tt, 0.4); if (c > 0) withT(N[k].x - 46, N[k].y - 46, c, c, 0, () => { circle(0, 0, 22, C.gold, a * clamp(c * 2)); T("1×", 0, 2, { size: 22, fam: "mono", color: "#fff", a: a * clamp(c * 2) }); }); });
  if (t >= L0(8) + 1.6 && t < L0(9)) sparkle(N.E.x, N.E.y, L0(8) + 1.6, { n: 34, r: 300 });
  strip(t, a);
};
// ---------- hook: a city map; routes flicker (so many ways), one locks in an instant; then the name card
const GX = (i) => 150 + i * 130, GY = (j) => 620 + j * 130;
function route(i) { const m = []; let l = 6, u = 4, s = i * 7 + 3; while (l + u > 0) { const pick = u === 0 || (l > 0 && rnd(s++) < l / (l + u)); m.push(pick ? "L" : "U"); pick ? l-- : u--; } const pts = [[6, 4]]; m.forEach((d) => { const [x, y] = pts[pts.length - 1]; pts.push(d === "L" ? [x - 1, y] : [x, y - 1]); }); return pts.map(([x, y]) => [GX(x), GY(y)]); }
function poly2(pts, col, lw, a, frac = 1) { if (a <= 0) return; A(a); ctx.beginPath(); const n = (pts.length - 1) * frac; ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - (i - 1)); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); } ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke(); }
SCENES.hook = (t) => {
  const e = SCN.answer.t1; if (t > e + 0.3) return; const ma = 1 - P(t, L0(1) - 0.25, 0.35);
  if (ma > 0) {
    fillRR(90, 560, 900, 640, 40, "#ffffff", ma * 0.9, 22);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) fillRR(GX(i) + 16, GY(j) + 16, 98, 98, 14, "#eef4f8", ma);
    const lock = AT(0, "لحظه", "لحظة") - 0.1, lk = P(t, lock, 0.5), many = win(t, AT(0, "كل") - 0.2, L1(0) + 0.2, 0.2);
    // flicker: a new route every 1/12 s until the lock; then, on «كل الطرق», all of them at once (faint)
    if (lk < 1) { const k = Math.floor(t * 12); for (let b = 0; b < 3; b++) poly2(route(k - b), hexA(C.teal2, 0.55 - b * 0.17), 8, ma * (1 - lk)); }
    if (many > 0) for (let i = 0; i < 40; i++) poly2(route(i + 100), hexA(C.red, 0.18), 5, ma * many);
    if (lk > 0) { const r = route(3); poly2(r, "rgba(31,181,181,0.25)", 26, ma * lk); poly2(r, C.teal, 12, ma, eio(lk)); }
    T("🏠", GX(6), GY(4) - 6, { size: 60, a: ma }); T("🏢", GX(0), GY(0) - 6, { size: 60, a: ma });
    const n = Math.round(lerp(0, 1e6, eio(P(t, 0.1, Math.max(0.5, lock - 0.1))))); withT(540, 1270, 1, 1, 0, () => { fillRR(-250, -42, 500, 84, 42, C.navy, ma * 0.95, 14); T(n.toLocaleString("en-US") + "+", 60, 4, { size: 38, fam: "mono", color: "#ffffff", a: ma }); T("طريق", -150, 4, { size: 38, color: "#ffffff", a: ma }); });
    KR(t < lock + 0.4 ? "surprised" : "thinking", 880, 1780, 380, { a: ma, sx: 1 + 0.06 * imp(t, lock, 0.4) });
  }
  // the name card + «20 minutes»
  if (t > L0(1) - 0.2) { const k = lerp(0.8, 1, back(P(t, AT(1, "دايكسترا") - 0.1, 0.45), 1.5)), ex = 1 - P(t, e - 0.05, 0.3), q = clamp(P(t, AT(1, "دايكسترا") - 0.15, 0.2) * 2);
    withT(540, 760, k * ex, k * ex, 0, () => { fillRR(-300, -90, 600, 180, 46, C.navy, q, 36); T("Dijkstra", 0, 6, { size: 86, color: "#ffffff", fam: "mono", a: q }); });
    const r = imp(t, AT(1, "دايكسترا") + 0.05, 0.7); ring(540, 760, 160 + 260 * (1 - r), hexA(C.teal, 0.6), 10 * r + 1, r); sparkle(540, 760, AT(1, "دايكسترا") + 0.05, { n: 34, r: 420 });
    const p = pop(t, AT(1, "عشرين") - 0.1, 0.45); withT(540, 1010, p * ex, p * ex, 0, () => { fillRR(-200, -54, 400, 108, 54, C.gold, clamp(p * 2), 16); T("☕ 20 دقيقة", 0, 4, { size: 50, color: "#ffffff", a: clamp(p * 2) }); }); }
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
// ---------- host on the left, under the graph: walks in, thinks at the trap, presents the rule, celebrates the result
const HOSTX = 200, HOSTY = 1740, HOSTH = 420;
function hostPose(t) { const seq = [[SCN.setup.t0 + 0.1, "walking"], [SCN.setup.t0 + 1.8, "front"], [L0(3), "thinking"], [L0(4), "presenting"], [L0(5), "studying"], [L0(8) + 1.4, "celebrating"], [L0(8) + 2.8, "happy"], [L0(9), "hero"]]; let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.setup.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "graph", "teaser", "khwarizmo"];

window.collectSfx = () => {
  PL = PL || plan(); const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); for (let i = 1; i < 8; i++) ev(i * 0.5, "tick", i % 7); const lock = AT(0, "لحظه", "لحظة") - 0.1; ev(lock, "found", 9); ev(AT(0, "كل") - 0.2, "rise");
  ev(AT(1, "دايكسترا") - 0.15, "flip", 1); ev(AT(1, "دايكسترا") + 0.05, "found", 9); ev(AT(1, "عشرين") - 0.1, "pop");
  ORDER.forEach((k, i) => ev(L0(2) + 0.1 + i * 0.12, "card", i)); EDGES.forEach((x, i) => ev(AT(2, "وعلى", "دقائقه") - 0.1 + i * 0.07, "tick", i % 7));
  ev(L0(3) - 0.1, "swish", 1); ev(AT(3, "خمس") - 0.1, "pop", 1); ev(AT(3, "أقصر") - 0.1, "no");
  ev(AT(4, "اذهب") - 0.15, "pop", 2);
  PL.up.forEach(([tu, v, d, from], i) => { if (from) ev(tu - 0.45, "swish", i % 4); ev(tu, "pop", 2 + (i % 4)); });
  ORDER.forEach((k) => ev(PL.cur[k][0], "tick", 3));
  ev(AT(8, "عشر") - 0.1, "found", 4); ev(L0(8) + 0.2, "rise", 2); ev(L0(8) + 1.6, "found", 9);
  ORDER.forEach((k, i) => ev(AT(9, "تزور") + i * 0.18, "tick", i % 7)); ev(L0(9) + 0.05, "pop");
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
