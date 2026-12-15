// Dijkstra reel v4 (خوارزموسفير #6), rebuilt for clarity after "the scenes scatter the explanation".
// ONE map that never moves, two clearly separate routes from home (right) to the office (left):
//   bottom, 1 stop:  home -4- bridge -11- office  = 15
//   top,    2 stops: home -2- cafe -3- market -3- office = 8
// Lines: 0 hook (1 stop or 2: which is faster?) · 1 Dijkstra adds the numbers, it doesn't count stops · 2 the number can be minutes,
// km or a fare · 3 method: start at home, always go to the nearest place · 4 home: cafe 2, bridge 4 · 5 cafe (nearest): market 5 ·
// 6 bridge: office 15 (not final yet) · 7 market: office 8, 15 is struck out · 8 result: 2 stops in 8 beat 1 stop in 15 · 9 teaser.
// What is on screen at any time: the map, ONE time tag per place once it is known, ONE sum bubble for the road being added, and at
// most two chips in the strip. No pins, no parent arrows, no proof, no ∞, no overlay over the map.
"use strict";
window.EPISODE = 6; // خوارزموسفير #6
const N = {
  H: { x: 910, y: 860, ic: "🏠", lab: "البيت" },
  A: { x: 700, y: 600, ic: "☕", lab: "المقهى" },
  B: { x: 380, y: 600, ic: "🏪", lab: "السوق" },
  O: { x: 170, y: 860, ic: "🏢", lab: "المكتب" },
  X: { x: 540, y: 1060, ic: "🌉", lab: "الجسر" },
};
const ORDER = ["H", "A", "X", "B", "O"];
const EDGES = [["H", "A", 2], ["A", "B", 3], ["B", "O", 3], ["H", "X", 4], ["X", "O", 11]];
const TOP = ["H", "A", "B", "O"], BOT = ["H", "X", "O"], NR = 62, CX = 540, CY = 820;
const W8 = Object.fromEntries(EDGES.map(([u, v, w]) => [u + v, w]));
const ek = (u, v) => (W8[u + v] != null ? u + v : v + u);
const onRoute = (keys, k) => keys.some((x, i) => i < keys.length - 1 && ek(x, keys[i + 1]) === k);
let PL = null;
function plan() {
  // the place being visited (gold), in the order Dijkstra visits them: always the nearest unvisited one
  const cur = { H: [AT(3, "البيت") - 0.1, L0(5) - 0.1], A: [L0(5) - 0.1, L0(6) - 0.1], X: [L0(6) - 0.1, L0(7) - 0.1], B: [L0(7) - 0.1, L0(8) - 0.1], O: [L0(8) - 0.1, L0(8) + 0.5] };
  // the times written on the places: [time, place, value, from]; each lands on its spoken number
  const up = [[AT(3, "البيت") + 0.1, "H", 0, null],
    [AT(4, "دقيقتين") - 0.05, "A", 2, "H"], [AT(4, "أربع") - 0.05, "X", 4, "H"],
    [AT(5, "خمس") - 0.05, "B", 5, "A"],
    [AT(6, "خمس") - 0.05, "O", 15, "X"],
    [AT(7, "ثماني", "ثمان") - 0.05, "O", 8, "B"]];
  return { cur, up };
}
const distAt = (v, t) => { let d = null, prev = null, tu = -1, from = null; for (const u of PL.up) if (u[1] === v && t >= u[0]) { prev = d; d = u[2]; tu = u[0]; from = u[3]; } return { d, prev, tu, from }; };
const stateAt = (v, t) => { const c = PL.cur[v]; return t < c[0] ? "" : t < c[1] ? "cur" : "done"; };
const gA = (t) => 1 - P(t, SCN.teaser.t0 - 0.1, 0.35);
const hookOn = (t) => 1 - P(t, L0(1) - 0.2, 0.35);
const RES = () => L0(8) - 0.05;

function routeLine(keys, t, col, lw, a, frac = 1) {
  const pts = keys.map((k) => N[k]), L = pts.length - 1, f = clamp(frac) * L, kk = Math.min(L - 1, Math.floor(f)), u = f - kk;
  for (let i = 0; i <= kk; i++) { const p = pts[i], q = pts[i + 1], e2 = i < kk ? 1 : u; if (e2 > 0) seg(p.x, p.y, lerp(p.x, q.x, e2), lerp(p.y, q.y, e2), col, lw, a); }
  return [lerp(pts[kk].x, pts[kk + 1].x, u), lerp(pts[kk].y, pts[kk + 1].y, u)];
}
// ---------- roads
function roads(t, a) {
  if (a <= 0) return; const res = t >= RES();
  EDGES.forEach(([u, v]) => { const p = N[u], q = N[v], k = u + v; let col = C.line, lw = 12;
    // the road that is being added right now glows teal
    const fresh = PL.up.reduce((m, x) => (x[3] && ek(x[3], x[1]) === k ? Math.max(m, win(t, x[0] - 0.55, x[0] + 0.9, 0.15)) : m), 0);
    if (fresh > 0 && !res) { col = C.teal; lw = 12 + 5 * fresh; }
    if (res) { if (onRoute(TOP, k)) { col = hexA(C.teal, 0.3); lw = 14; } else col = hexA(C.red, 0.25); }
    seg(p.x, p.y, q.x, q.y, col, lw, a); });
  // hook: the two routes draw themselves, each with its stop numbers
  const ho = hookOn(t); if (ho > 0) {
    const t1 = AT(0, "بمحطة") - 0.35, t2 = AT(0, "بمحطتين") - 0.35;
    routeLine(BOT, t, C.navy, 16, a * ho, eio(P(t, t1, 0.6))); routeLine(TOP, t, C.teal2, 16, a * ho, eio(P(t, t2, 0.8)));
    stopBadge(t, N.X, "1", C.navy, t1 + 0.4, a * ho); stopBadge(t, N.A, "1", C.teal2, t2 + 0.35, a * ho); stopBadge(t, N.B, "2", C.teal2, t2 + 0.6, a * ho); }
  // result: the fast route draws itself and a car drives it
  if (res) { const rp = eio(P(t, RES() + 0.2, 1.4)); if (rp > 0) { const [cx, cy] = routeLine(TOP, t, C.teal, 18, a, rp); if (rp < 1) { halo(cx, cy, 60, "rgba(31,181,181,0.45)", a); T("🚗", cx, cy, { size: 56, a }); } } }
  // the numbers: white discs at the road midpoints; they appear on «الأرقام» and bump on every unit
  const wT = AT(1, "الأرقام") - 0.1, bump = ["دقائق", "كيلومترات", "أجرة"].reduce((m, w) => Math.max(m, imp(t, AT(2, w, "أجره") - 0.05, 0.45)), 0);
  EDGES.forEach(([u, v, w], i) => { const p = N[u], q = N[v], k = u + v, wp = pop(t, wT + i * 0.08, 0.4); if (wp <= 0) return;
    const fresh = PL.up.some((x) => x[3] && ek(x[3], x[1]) === k && t > x[0] - 0.55 && t < x[0] + 0.9);
    const col = res ? (onRoute(TOP, k) ? C.teal : C.red) : fresh ? C.teal : C.navy, s = wp * (1 + 0.18 * bump), al = a * clamp(wp * 2);
    withT((p.x + q.x) / 2, (p.y + q.y) / 2, s, s, 0, () => { circle(0, 0, 34, "#ffffff", al, 10); ring(0, 0, 34, col === C.navy ? C.line : col, 4, al); T(String(w), 0, 3, { size: 38, fam: "mono", color: col, a: al }); }); });
}
function stopBadge(t, n, txt, col, t0, a) { const p = pop(t, t0, 0.4); if (p <= 0) return;
  withT(n.x + 56, n.y - 56, p, p, 0, () => { circle(0, 0, 26, col, a * clamp(p * 2), 6); T(txt, 0, 3, { size: 30, fam: "mono", color: "#fff", a: a * clamp(p * 2) }); }); }
// ---------- places, each with its time tag once it is known
function place(k, t, a) {
  const n = N[k], st = stateAt(k, t), s = 1 + 0.12 * imp(t, PL.cur[k][0], 0.45); if (a <= 0) return;
  const fill = st === "cur" ? C.gold : st === "done" ? C.teal : "#ffffff";
  if (st === "cur") { const pu = (NOW * 1.4) % 1; ring(n.x, n.y, NR + 10 + pu * 40, hexA(C.gold, 0.6), 6 * (1 - pu), a * (1 - pu)); }
  withT(n.x, n.y, s, s, 0, () => { circle(0, 0, NR, fill, a, 18); ring(0, 0, NR, st ? fill : C.line, 5, a); T(n.ic, 0, 4, { size: 58, a }); });
  const top = n.y < 700, lx = top ? n.x + (n.x > CX ? 1 : -1) * 122 : n.x; T(n.lab, lx, top ? n.y + 4 : n.y + 100, { size: 36, color: C.navy, a });
  const { d, prev, tu } = distAt(k, t); if (d == null) return;
  const np = pop(t, tu, 0.45), yy = n.y - 106, fin = k === "O" && t >= RES(), w = fin ? 168 : 112;
  const bg = fin ? C.teal : st === "done" ? C.teal2 : st === "cur" ? C.gold : C.navy;
  withT(n.x, yy, 0.6 + 0.4 * np, 0.6 + 0.4 * np, 0, () => { fillRR(-w / 2, -34, w, 68, 34, bg, a * clamp(np * 2), 12); T(fin ? `${d} د ✓` : String(d), 0, 4, { size: 42, fam: fin ? "Cairo" : "mono", color: "#ffffff", a: a * clamp(np * 2) }); });
  // a better time replaces an old one: the old number is struck out beside the tag, then fades
  if (prev != null) { const pa = a * (1 - P(t, tu + 2.2, 0.5)), sx = n.x + (n.x < CX ? -1 : 1) * (56 + 52), sy = yy; if (pa > 0) {
    fillRR(sx - 44, sy - 30, 88, 60, 30, C.redSoft, pa, 0); T(String(prev), sx, sy + 3, { size: 38, fam: "mono", color: C.red, a: pa });
    seg(sx - 34, sy + 12, sx - 34 + 68 * eio(P(t, tu - 0.05, 0.3)), sy - 10, C.red, 6, pa); } }
}
// ---------- the sum for the road being added: «2 + 3 = 5», next to the road, on the side facing the middle of the map
function sums(t, a) {
  PL.up.forEach(([tu, v, d, from]) => { if (!from) return; const p = N[from], q = N[v];
    const u = P(t, tu - 0.5, 0.45); if (u > 0 && u < 1) { const x = lerp(p.x, q.x, eio(u)), y = lerp(p.y, q.y, eio(u)); halo(x, y, 40, "rgba(31,181,181,0.55)", a); circle(x, y, 12, C.teal, a); }
    const ba = a * P(t, tu - 0.45, 0.25) * (1 - P(t, tu + 1.6, 0.3)); if (ba <= 0) return; const bs = pop(t, tu - 0.45, 0.4);
    // perpendicular to the road, on the side facing the middle of the map, clear of the road's number disc
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, ex = q.x - p.x, ey = q.y - p.y, L = Math.hypot(ex, ey) || 1; let nx = -ey / L, ny = ex / L;
    if (nx * (CX - mx) + ny * (CY - my) < 0) { nx = -nx; ny = -ny; } const bx = mx + nx * 118, by = my + ny * 118;
    const dFrom = PL.up.filter((x) => x[1] === from && x[0] <= tu).pop()[2], s = `${dFrom} + ${W8[ek(from, v)]} = ${d}`;
    withT(bx, by, bs, bs, 0, () => { const w = measure(s, 38, 900, "mono") + 44; fillRR(-w / 2, -33, w, 66, 33, "#ffffff", ba, 14); strokeRR(-w / 2, -33, w, 66, 33, C.teal, 4, ba); T(s, 0, 3, { size: 38, fam: "mono", color: C.navy, a: ba }); }); });
}
// ---------- the strip under the map (y 1250): never more than two chips
const BY = 1250;
function chipAt(x, w, txt, bg, fg, s, a, o = {}) { if (s <= 0) return; withT(x, BY, s, s, 0, () => { fillRR(-w / 2, -46, w, 92, 46, bg, a * clamp(s * 2), o.sh ?? 12); if (o.stroke) strokeRR(-w / 2, -46, w, 92, 46, o.stroke, 4, a * clamp(s * 2)); T(txt, 0, 4, { size: o.size || 40, color: fg, a: a * clamp(s * 2), fam: o.fam }); if (o.strike) seg(-w / 2 + 34, 4, -w / 2 + 34 + (w - 68) * eio(o.strike), 4, C.red, 6, a * clamp(s * 2)); }); }
function strip(t, a) {
  if (a <= 0) return;
  // hook: «محطة وحدة» vs «محطتين», then a gold «؟» in the middle of the map
  const h1 = L0(1) - 0.25, e0 = 1 - P(t, h1, 0.25);
  chipAt(330, 270, "محطة وحدة", C.navy, "#fff", pop(t, AT(0, "بمحطة") - 0.15, 0.45) * e0, a);
  chipAt(760, 270, "محطتين", C.teal2, "#fff", pop(t, AT(0, "بمحطتين") - 0.15, 0.45) * e0, a);
  { const q = pop(t, AT(0, "أسرع") - 0.15, 0.45) * e0; if (q > 0) withT(CX, CY, q, q, Math.sin(t * 8) * 0.08, () => { circle(0, 0, 56, C.gold, a * clamp(q * 2), 14); T("؟", 0, 9, { size: 74, color: "#fff", a: a * clamp(q * 2) }); }); }
  // answer: «✗ عدد المحطات» struck, then «✓ مجموع الأرقام»
  { const e = 1 - P(t, L0(2) - 0.2, 0.25);
    chipAt(330, 360, "✗ عدد المحطات", C.redSoft, C.red, pop(t, AT(1, "تعد") - 0.1, 0.45) * e, a, { stroke: C.red, sh: 8, strike: P(t, AT(1, "المحطات") + 0.2, 0.35) });
    chipAt(760, 380, "✓ مجموع الأرقام", C.teal, "#fff", pop(t, AT(1, "تجمع") - 0.15, 0.45) * e, a, { sh: 14 }); }
  // the unit: one chip that flips to each unit as it is said
  { const us = [["⏱️ دقائق", "دقائق"], ["📏 كيلومترات", "كيلومترات"], ["💵 أجرة", "أجرة"]], e = 1 - P(t, L0(3) - 0.25, 0.25); let cur = -1;
    us.forEach(([, w], i) => { if (t >= AT(2, w, "أجره") - 0.15) cur = i; });
    if (cur >= 0 && e > 0) { const t0 = AT(2, us[cur][1], "أجره") - 0.15, fl = cur && t < t0 + 0.12 ? Math.max(0.05, Math.abs(Math.cos(Math.PI * clamp(P(t, t0 - 0.12, 0.24))))) : 1, s = (cur ? 1 : pop(t, t0, 0.45)) * e;
      withT(640, BY, s, s * fl, 0, () => { fillRR(-250, -46, 500, 92, 46, "#ffffff", a, 14); strokeRR(-250, -46, 500, 92, 46, C.teal, 4, a); T(us[cur][0], 0, 4, { size: 44, color: C.navy, a }); }); } }
  // the method and the run: one chip that says the rule, glowing every time a new place is chosen
  { const e = 1 - P(t, RES() - 0.2, 0.25), s = pop(t, AT(3, "وننتقل") - 0.1, 0.45) * e, g = [5, 6, 7].reduce((m, i) => Math.max(m, imp(t, L0(i) - 0.05, 0.8)), imp(t, AT(3, "أقرب"), 0.8));
    if (s > 0) { halo(640, BY, 300, "rgba(246,183,60,0.5)", a * g * s); chipAt(640, 520, "📍 دايماً لأقرب مكان", C.navy, "#fff", s * (1 + 0.07 * g), a, { sh: 14 }); } }
  // verdict: 2 stops = 8 min ✓ vs 1 stop = 15 min ✗
  { const e = 1 - P(t, SCN.teaser.t0 - 0.2, 0.25);
    chipAt(760, 380, "✓ محطتين = 8 د", C.teal, "#fff", pop(t, AT(8, "الأسرع") - 0.1, 0.45) * e, a, { sh: 14 });
    chipAt(330, 380, "محطة وحدة = 15 د", C.redSoft, C.red, pop(t, AT(8, "بدل") - 0.1, 0.45) * e, a, { stroke: C.red, sh: 8, strike: P(t, AT(8, "بدل") + 0.35, 0.35) }); }
}
SCENES.graph = (t) => {
  if (!PL) PL = plan(); const a = gA(t); if (a <= 0) return;
  roads(t, a); ORDER.forEach((k) => place(k, t, a)); sums(t, a);
  if (t >= RES() + 1.6 && t < SCN.teaser.t0) sparkle(N.O.x, N.O.y, RES() + 1.6, { n: 34, r: 300 });
  strip(t, a);
};
// ---------- teaser: "?" -> «في الريل القادم» -> follow card
const TL_ = 9;
SCENES.teaser = (t) => {
  const XO = 1 - eio(P(t, -0.2 + AT(TL_, "تابع") - 0.25, 0.35));
  const s0 = SCN.teaser.t0; if (t < s0 - 0.1) return; const e = eo(P(t, s0, 0.5)); KR("wink", 540, 1720 + (1 - e) * 600, 700, { bob: 0.6 });
  const rv = AT(TL_, "Reel"), q = pop(t, s0 + 0.05, 0.45), wob = Math.sin(t * 9) * 0.06 * win(t, s0 + 0.4, rv, 0.15);
  for (let k = 0; k < 2; k++) { const u = ((t - s0) * 1.3 + k / 2) % 1; ring(540, 680 - 140 * (1 - XO), 130 + u * 110, hexA(C.teal, 0.5), 6 * (1 - u), (1 - u) * clamp(q) * XO); }
  withT(540, 680 - 140 * (1 - XO), q * XO, q * XO, wob, () => { circle(0, 0, 130, C.navy, clamp(q * 2), 30); T("؟", 0, 12, { size: 170, color: "#fff", a: clamp(q * 2) }); });
  const p = pop(t, rv + 0.1, 0.5); withT(540, 900 - 160 * (1 - XO), p * XO, p * XO, 0, () => T("في الريل القادم 👀", 0, 0, { size: 84, color: C.teal, a: clamp(p * 2) * XO }));
  followOutro(t, TL_);
};
// ---------- host bottom-left, under the map, from the first frame
const HOSTX = 200, HOSTY = 1740, HOSTH = 420;
function hostPose(t) { const seq = [[0, "thinking"], [L0(1) - 0.1, "presenting"], [L0(3), "idea"], [L0(4), "studying"], [AT(6, "خمس") - 0.1, "surprised"], [L0(7), "studying"], [AT(7, "ثماني", "ثمان"), "idea"], [RES() + 1.6, "celebrating"], [RES() + 3.0, "happy"]];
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
  const t1 = AT(0, "بمحطة") - 0.35, t2 = AT(0, "بمحطتين") - 0.35;
  ev(t1, "swish", 1); ev(t1 + 0.4, "tick", 1); ev(AT(0, "بمحطة") - 0.15, "pop", 1);
  ev(t2, "swish", 2); ev(t2 + 0.35, "tick", 2); ev(t2 + 0.6, "tick", 3); ev(AT(0, "بمحطتين") - 0.15, "pop", 2); ev(AT(0, "أسرع") - 0.15, "pop", 3);
  ev(L0(1) - 0.2, "swish", 0); ev(AT(1, "تعد") - 0.1, "no"); ev(AT(1, "تجمع") - 0.15, "found", 4);
  EDGES.forEach((x, i) => ev(AT(1, "الأرقام") - 0.1 + i * 0.08, "tick", i % 7));
  ["دقائق", "كيلومترات", "أجرة"].forEach((w, i) => ev(AT(2, w, "أجره") - 0.15, i ? "flip" : "pop", 2 + i));
  ev(AT(3, "وننتقل") - 0.1, "card");
  PL.up.forEach(([tu, v, d, from], i) => { if (from) { ev(tu - 0.5, "swish", i % 4); ev(tu - 0.45, "card", i % 5); } ev(tu, "pop", 2 + (i % 4)); });
  ORDER.forEach((k) => ev(PL.cur[k][0], "drop"));
  ev(AT(7, "ثماني", "ثمان") + 0.05, "no"); ev(AT(7, "ثماني", "ثمان") + 0.4, "found", 6);
  ev(RES() + 0.2, "rise", 2); ev(AT(8, "الأسرع") - 0.1, "found", 4); ev(AT(8, "بدل") - 0.1, "no"); ev(RES() + 1.6, "found", 9);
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
