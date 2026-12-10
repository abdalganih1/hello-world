// DFS reel (خوارزموسفير #8). Hook: a maze trick over a century old (Trémaux, published by Lucas in 1882) that computers still use.
// Lines: 0 hook · 1 the name (DFS = search by depth, the opposite of BFS) · 2 setup (you at the entrance, the exit somewhere) · 3 rule:
// follow one path to its end · 4 at a dead end back up to the last junction · 5 the stack (last in, first out; BFS used a queue) ·
// 6 junction 1: right… dead end, back · 7 left… junction 2… the exit! · 8 found, not necessarily by the shortest route (BFS's job) ·
// 9 Sudoku solvers try and back up the same way · 10 teaser + follow
"use strict";
window.EPISODE = 8; // خوارزموسفير #8
// ---------- the maze (corridors on a navy block): entrance on top, three junctions, two dead ends, the exit on the right wall
const P_ = {
  S: [420, 575], J1: [420, 730], R1: [690, 730], D1: [690, 930], L1: [160, 730], J2: [160, 975], X: [160, 1250],
  M1: [300, 975], M2: [300, 1250], J3: [420, 1250], E: [745, 1250],
};
const CORR = [["S", "J1"], ["J1", "R1"], ["R1", "D1"], ["J1", "L1"], ["L1", "J2"], ["J2", "X"], ["J2", "M1"], ["M1", "M2"], ["M2", "J3"], ["J1", "J3"], ["J3", "E"]];
const MX0 = 70, MX1 = 770, MY0 = 530, MY1 = 1310, CW = 74;
// ---------- the walk: keyframes (point, arrival time, forward / back); built from the voice timing
let WK = null;
function walk() {
  const pts = [], add = (k, tt, back = false) => pts.push({ k, p: P_[k], t: tt, back });
  const t6 = L0(6) - 0.05, tD = AT(6, "مسدود") - 0.1, tB = AT(6, "نرجع") + 0.55, t7 = L0(7) - 0.05, tJ2 = AT(7, "مفترق") + 0.1, tE = AT(7, "المخرج") - 0.05;
  add("S", t6); add("J1", t6 + 0.55); add("R1", lerp(t6 + 0.55, tD, 270 / 470)); add("D1", tD);
  add("R1", lerp(tD + 0.15, tB, 200 / 470), true); add("J1", tB, true);
  add("L1", lerp(t7, tJ2, 260 / 505)); add("J2", tJ2);
  const seg2 = [["M1", 140], ["M2", 275], ["J3", 120], ["E", 325]], tot = 860; let acc = 0;
  seg2.forEach(([k, d]) => { acc += d; add(k, lerp(tJ2 + 0.25, tE, acc / tot)); });
  return pts;
}
// walker position + the thread (the current path from the entrance: backing up rolls it in)
function walkAt(t) {
  if (!WK) WK = walk(); let th = [P_.S], pos = P_.S;
  for (let i = 1; i < WK.length; i++) { const a = WK[i - 1], b = WK[i]; if (t <= a.t) break; const u = clamp((t - a.t) / (b.t - a.t)), q = [lerp(a.p[0], b.p[0], u), lerp(a.p[1], b.p[1], u)];
    if (!b.back) { if (u >= 1) th = [...th, b.p]; else th = [...th, q]; } else { if (u >= 1) th = th.slice(0, -1); else th = [...th.slice(0, -1), q]; } pos = q; if (u < 1) break; }
  return { th, pos };
}
const stackPush = () => [["J1", WK[1].t], ["J2", WK.find((w) => w.k === "J2").t], ["J3", WK.find((w) => w.k === "J3").t]];
const gA = (t) => P(t, L0(2) - 0.15, 0.3) * (1 - P(t, L0(9) - 0.25, 0.35));
function line(pts, col, lw, a, dash) { if (a <= 0 || pts.length < 2) return; A(a); ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function maze(t, a) {
  if (a <= 0) return; if (!WK) WK = walk(); const e = pop(t, L0(2) - 0.1, 0.5);
  withT(420, 920, e, e, 0, () => { fillRR(MX0 - 420, MY0 - 920, MX1 - MX0, MY1 - MY0, 36, C.navy, a * 0.95 * clamp(e * 2), 20); });
  CORR.forEach(([u, v], i) => { const p = P_[u], q = P_[v], d = eio(P(t, L0(2) + 0.1 + i * 0.06, 0.35)); if (d > 0) seg(p[0], p[1], lerp(p[0], q[0], d), lerp(p[1], q[1], d), "#eaf2f7", CW, a); });
  // the openings: entrance (top) and exit (right wall)
  seg(P_.S[0], MY0 - 4, P_.S[0], P_.S[1], "#eaf2f7", CW, a * e); seg(P_.J3[0], P_.E[1], MX1 + 4, P_.E[1], "#eaf2f7", CW, a * clamp(P(t, L0(2) + 0.7, 0.3)));
  // the dead end that was tried: faint red + ✗ (after backing up from it)
  const tD = WK.find((w) => w.k === "D1").t, dd = P(t, tD, 0.3) * (1 - P(t, L0(8) - 0.2, 0.3));
  if (dd > 0) { line([P_.J1, P_.R1, P_.D1], hexA(C.red, 0.35), CW - 22, a * dd); const k = pop(t, tD, 0.4); withT(P_.D1[0], P_.D1[1] + 12, k, k, 0, () => { T("🧱", 0, 0, { size: 60, a: a * clamp(k * 2) }); }); }
  // junction markers (rule line 4): gold rings with «؟», pushed on the stack later
  ["J1", "J2", "J3"].forEach((k, i) => { const m = pop(t, AT(4, "مفترق") - 0.1 + i * 0.15, 0.4) * (1 - P(t, L0(8) - 0.2, 0.3)); if (m <= 0) return; const p = P_[k]; ring(p[0], p[1], 46 * m, C.gold, 6, a * clamp(m * 2)); T(String(i + 1), p[0] + 44, p[1] - 44, { size: 30, fam: "mono", color: C.gold, a: a * clamp(m * 2) }); });
  // rule line 3: «to the end» — a pulse runs down the first corridor and on, an arrow at the end
  const r3 = win(t, L0(3) + 0.2, L0(4) - 0.1, 0.25); if (r3 > 0) { const u = ((t - L0(3)) * 0.9) % 1; const y = lerp(P_.S[1], P_.J1[1], eio(u)); halo(P_.S[0], y, 50, "rgba(246,183,60,0.6)", a * r3); T("⬇️", P_.S[0], y, { size: 46, a: a * r3 }); }
  // the shortest route (result line): the straight way down, dashed teal, «BFS»
  const sh = P(t, AT(8, "فأقصر") - 0.2, 0.6); if (sh > 0) { line([P_.S, P_.J1, P_.J3, P_.E].slice(0, 4), hexA(C.teal, 0.9), 14, a * sh, [24, 18]); const k = pop(t, AT(8, "فأقصر") + 0.2, 0.4); withT(P_.J1[0] + 170, (P_.J1[1] + P_.J3[1]) / 2, k, k, 0, () => { fillRR(-120, -36, 240, 72, 36, C.teal, a * clamp(k * 2), 10); T("🌊 الأقصر", 0, 3, { size: 34, color: "#fff", a: a * clamp(k * 2) }); }); }
  // the thread + the walker
  const { th, pos } = walkAt(t); line(th, C.gold, 12, a); circle(P_.S[0], P_.S[1], 10, C.gold, a);
  const found = WK[WK.length - 1].t, fk = pop(t, found, 0.45);
  // the exit: «؟» until found, then the door
  const xa = a * clamp(P(t, L0(2) + 0.7, 0.3)); if (xa > 0) { if (t < found) { const w = Math.sin(t * 5) * 0.08; withT(MX1 + 52, P_.E[1], 1, 1, w, () => { circle(0, 0, 40, "#ffffff", xa, 8); T("؟", 0, 6, { size: 52, color: C.mut, a: xa }); }); }
    else withT(MX1 + 52, P_.E[1], fk, fk, 0, () => { circle(0, 0, 46, C.teal, xa, 10); T("🚪", 0, 2, { size: 54, a: xa }); }); }
  if (t >= found) { sparkle(P_.E[0] + 40, P_.E[1], found + 0.05, { n: 34, r: 300 }); const r = imp(t, found + 0.05, 0.8); ring(P_.E[0] + 40, P_.E[1], 60 + 220 * (1 - r), hexA(C.gold, 0.7), 8 * r + 1, a * r); }
  const bob = Math.abs(Math.sin(t * 9)) * 6 * (WK.some((w, i) => i && t > WK[i - 1].t && t < w.t) ? 1 : 0); withT(pos[0], pos[1] - 6 - bob, 1, 1, 0, () => { circle(0, 0, 32, "#ffffff", a, 10); T("🚶", 0, 2, { size: 48, a }); });
  if (t < WK[0].t + 0.6) T("إنت", P_.S[0] + 70, P_.S[1] - 6, { size: 30, color: "#ffffff", a: a * (1 - P(t, WK[0].t, 0.5)) });
}
// ---------- the stack: a tall box to the right of the maze; items land on the top (bottom-up)
const SX = 905, SW = 190, SY0 = 760, SY1 = 1250, SH = 84;
function stack(t, a) {
  const sa = a * P(t, L0(5) - 0.35, 0.35) * (1 - P(t, L0(8) + 0.2, 0.3)); if (sa <= 0) return;
  fillRR(SX - SW / 2, SY0, SW, SY1 - SY0, 30, "#ffffff", sa * 0.95, 16); strokeRR(SX - SW / 2, SY0, SW, SY1 - SY0, 30, C.line, 3, sa); T("المكدّس 📚", SX, SY0 - 34, { size: 32, color: C.navy, a: sa });
  // the demo (line 5): plates 1, 2, 3 go in on «آخر … يدخل», and 3 (the last one) leaves first on «أول … يخرج»
  const d0 = AT(5, "آخر") - 0.15, dOut = AT(5, "يخرج") - 0.2, demoA = 1 - P(t, L0(6) - 0.3, 0.3);
  const items = [];
  if (demoA > 0) [0, 1, 2].forEach((i) => items.push({ lab: String(i + 1), tin: d0 + i * 0.28, tout: i === 2 ? dOut : 1e9, a: demoA, demo: 1 }));
  if (t > L0(6) - 0.3) stackPush().forEach(([k, tt], i) => items.push({ lab: `مفترق ${i + 1}`, tin: tt, tout: 1e9, a: 1 }));
  let lvl = 0; items.forEach((it) => { const pin = eio(P(t, it.tin, 0.35)), out = eio(P(t, it.tout, 0.4)); if (pin <= 0 || out >= 1) return;
    const y = SY1 - 20 - SH / 2 - lvl * (SH + 8) - (1 - pin) * 140 - out * 220, ia = sa * it.a * pin * (1 - out); lvl += pin * (1 - out);
    fillRR(SX - SW / 2 + 16, y - SH / 2, SW - 32, SH, 22, it.demo ? hexA(C.teal2, 0.15) : "#fff6e0", ia, 6); strokeRR(SX - SW / 2 + 16, y - SH / 2, SW - 32, SH, 22, it.demo ? C.teal2 : C.gold, 4, ia);
    T(it.lab, SX, y + 3, { size: it.demo ? 44 : 30, fam: it.demo ? "mono" : "Cairo", color: C.navy, a: ia }); });
  const tp = win(t, dOut - 0.3, L0(6) - 0.3, 0.2); if (tp > 0) T("⬆ أول طالع", SX, SY0 + 40, { size: 28, color: C.red, a: sa * tp });
}
// ---------- the strip under the maze: the rule, the dead end, the stack vs the queue, the result
const BY = 1415;
function chip(t, t0, t1, w, bg, s, col, sz = 42, border) { const k = pop(t, t0, 0.45) * (1 - P(t, t1, 0.25)); if (k <= 0) return; withT(620, BY, k, k, 0, () => { fillRR(-w / 2, -46, w, 92, 46, bg, clamp(k * 2), 12); if (border) strokeRR(-w / 2, -46, w, 92, 46, border, 4, clamp(k * 2)); T(s, 0, 4, { size: sz, color: col, a: clamp(k * 2) }); }); }
function strip(t, a) { if (a <= 0) return;
  chip(t, AT(3, "امش") - 0.1, L0(4) - 0.15, 520, C.navy, "⬇️ لآخر الطريق", "#fff");
  chip(t, AT(4, "ارجع") - 0.1, L0(5) - 0.15, 520, C.navy, "🧱 ↩️ لآخر مفترق", "#fff");
  chip(t, AT(5, "عكس") - 0.15, L0(6) - 0.15, 560, "#ffffff", "عكس طابور BFS 🌊", C.navy, 40, C.line);
  chip(t, L0(8) + 0.05, AT(8, "فأقصر") - 0.25, 560, C.tealSoft, "✓ لقينا المخرج", C.teal, 42, C.teal);
  chip(t, AT(8, "فأقصر") - 0.1, L0(9) - 0.2, 560, "#ffffff", "مو بالضرورة الأقصر", C.red, 40, C.line); }
SCENES.graph = (t) => { const a = gA(t); if (a <= 0) return; maze(t, a); stack(t, a); strip(t, a); };
// ---------- Sudoku (line 9): one box; a cell tries a digit, a clash sends it back, the previous cell changes, then both fit
SCENES.sudoku = (t) => {
  const s0 = L0(9) - 0.25, s1 = L0(10) - 0.2; if (t < s0 || t > s1 + 0.3) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.3)), e = pop(t, s0 + 0.05, 0.5);
  const G = [[5, 3, 0], [6, 0, 0], [0, 9, 8]], X0 = 540 - 225, Y0 = 640, CS = 150;
  withT(540, Y0 + 225, e, e, 0, () => { fillRR(-240, -240, 480, 480, 30, "#ffffff", a * clamp(e * 2), 20); });
  const ts = AT(9, "يجرب") - 0.2, tb = AT(9, "ويرجع") - 0.1;
  // the try sequence: [time, cell, digit, ok]
  const g = Math.max(0.9, tb - ts), seq = [[ts, "a", 1, 1], [ts + g * 0.35, "b", 1, 0], [ts + g * 0.7, "b", 2, 0], [ts + g, "a", 2, 1], [ts + g + 0.5, "b", 1, 1]];
  const val = { a: null, b: null }, bad = { a: 0, b: 0 }, at = { a: -1, b: -1 }; seq.forEach(([tt, c, d, ok]) => { if (t >= tt) { val[c] = d; bad[c] = !ok; at[c] = tt; } });
  if (t >= ts + g && t < ts + g + 0.5) val.b = null; // cell b is cleared while a changes
  withT(540, Y0 + 225, e, e, 0, () => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = -225 + c * CS, y = -225 + r * CS, v = G[r][c];
      const cell = r === 0 && c === 2 ? "a" : r === 1 && c === 1 ? "b" : null; strokeRR(x + 6, y + 6, CS - 12, CS - 12, 18, C.line, 3, a);
      if (v) T(String(v), x + CS / 2, y + CS / 2 + 6, { size: 76, fam: "mono", color: C.navy, a });
      else if (cell && val[cell] != null) { const k = pop(t, at[cell], 0.35), col = bad[cell] ? C.red : C.teal; fillRR(x + 10, y + 10, CS - 20, CS - 20, 16, bad[cell] ? C.redSoft : "#e9f7f6", a, 4); withT(x + CS / 2, y + CS / 2 + 6, k, k, 0, () => T(String(val[cell]), 0, 0, { size: 76, fam: "mono", color: col, a })); }
      else if (cell) fillRR(x + 10, y + 10, CS - 20, CS - 20, 16, hexA(C.gold, 0.15 + 0.1 * Math.sin(t * 6)), a, 0); } });
  // the back-up arrow on «ويرجع»
  const bk = win(t, tb - 0.15, tb + 0.9, 0.15); if (bk > 0) { arrow(540, Y0 + 300, 690, Y0 + 150, C.red, 8, a * bk, 24); T("↩️", 735, Y0 + 255, { size: 64, a: a * bk }); }
  const ok = pop(t, tb + 0.55, 0.45); if (ok > 0) withT(540, Y0 + 560, ok, ok, 0, () => { fillRR(-200, -46, 400, 92, 46, C.teal, a * clamp(ok * 2), 12); T("✓ جرّب… وارجع", 0, 4, { size: 42, color: "#fff", a: a * clamp(ok * 2) }); });
};
// ---------- hook: a real maze (carved by a DFS), solved on screen by a DFS: the thread goes deep, dead ends turn red, it backs up
const HG = 9, HC = 84, HX0 = 540 - (HG * HC) / 2, HY0 = 560;
let HM = null;
function hookMaze() { const W = [], seen = []; for (let i = 0; i < HG * HG; i++) { W.push({ r: 1, b: 1 }); seen.push(0); } const st = [0]; seen[0] = 1; let s = 11;
  const nb = (i) => { const x = i % HG, y = Math.floor(i / HG), o = []; if (x < HG - 1) o.push(i + 1); if (y < HG - 1) o.push(i + HG); if (x > 0) o.push(i - 1); if (y > 0) o.push(i - HG); return o; };
  const open = (i, j) => { const [p, q] = i < j ? [i, j] : [j, i]; if (q - p === 1) W[p].r = 0; else W[p].b = 0; };
  while (st.length) { const c = st[st.length - 1], n = nb(c).filter((j) => !seen[j]); if (!n.length) { st.pop(); continue; } const j = n[Math.floor(rnd(s++) * n.length)]; open(c, j); seen[j] = 1; st.push(j); }
  const linked = (i, j) => { const [p, q] = i < j ? [i, j] : [j, i]; return q - p === 1 ? !W[p].r && Math.floor(p / HG) === Math.floor(q / HG) : !W[p].b; };
  // solve with DFS (order: down, right, left, up); record every move, including the backing up
  const goal = HG * HG - 1, vis = new Array(HG * HG).fill(0), path = [0], moves = [{ c: 0, back: 0 }]; vis[0] = 1;
  const order = (i) => [i + HG, i + 1, i - 1, i - HG].filter((j) => j >= 0 && j < HG * HG && Math.abs((j % HG) - (i % HG)) <= 1);
  while (path.length && path[path.length - 1] !== goal) { const c = path[path.length - 1], n = order(c).find((j) => !vis[j] && linked(c, j)); if (n == null) { path.pop(); if (path.length) moves.push({ c: path[path.length - 1], back: 1, from: c }); continue; } vis[n] = 1; path.push(n); moves.push({ c: n, back: 0 }); }
  return { W, moves }; }
const hc = (i) => [HX0 + (i % HG) * HC + HC / 2, HY0 + Math.floor(i / HG) * HC + HC / 2];
SCENES.hook = (t) => {
  const e = SCN.answer.t1; if (t > e + 0.3) return; const ma = 1 - P(t, L0(1) - 0.25, 0.35); if (!HM) HM = hookMaze();
  if (ma > 0) {
    const pe = pop(t, 0.02, 0.4); fillRR(HX0 - 24, HY0 - 24, HG * HC + 48, HG * HC + 48, 30, "#ffffff", ma * 0.95 * clamp(pe * 2), 22);
    // progress of the solve: starts on «حيلة», ends with the line
    const t0 = AT(0, "حيلة", "حيله") - 0.2, u = P(t, t0, Math.max(1, L1(0) - 0.3 - t0)), m = Math.floor(u * (HM.moves.length - 1));
    const dead = new Set(), path = [0]; for (let i = 1; i <= m; i++) { const mv = HM.moves[i]; if (mv.back) { dead.add(mv.from); path.pop(); } else path.push(mv.c); }
    dead.forEach((c) => { const [x, y] = hc(c); fillRR(x - HC / 2 + 6, y - HC / 2 + 6, HC - 12, HC - 12, 10, hexA(C.red, 0.18), ma); });
    // walls
    A(ma); ctx.save(); ctx.strokeStyle = C.navy; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath();
    ctx.moveTo(HX0 + HC, HY0); ctx.lineTo(HX0 + HG * HC, HY0); ctx.moveTo(HX0, HY0); ctx.lineTo(HX0, HY0 + HG * HC); ctx.lineTo(HX0 + (HG - 1) * HC, HY0 + HG * HC); ctx.moveTo(HX0 + HG * HC, HY0); ctx.lineTo(HX0 + HG * HC, HY0 + HG * HC);
    HM.W.forEach((w, i) => { const x = HX0 + (i % HG) * HC, y = HY0 + Math.floor(i / HG) * HC; if (w.r && i % HG < HG - 1) { ctx.moveTo(x + HC, y); ctx.lineTo(x + HC, y + HC); } if (w.b && Math.floor(i / HG) < HG - 1) { ctx.moveTo(x, y + HC); ctx.lineTo(x + HC, y + HC); } }); ctx.stroke(); ctx.restore();
    // the thread
    if (m > 0) line(path.map(hc), C.gold, 12, ma);
    const cur = hc(path[path.length - 1]), done = u >= 1; withT(cur[0], cur[1], 1, 1, 0, () => { circle(0, 0, 30, done ? C.teal : "#ffffff", ma, 8); T(done ? "🎉" : "🚶", 0, 2, { size: 40, a: ma }); });
    T("🚪", HX0 + (HG - 0.5) * HC, HY0 + HG * HC + 30, { size: 44, a: ma });
    const ch = pop(t, AT(0, "مئة", "مائة") - 0.1, 0.45); if (ch > 0) withT(470, HY0 + HG * HC + 110, ch, ch, 0, () => { fillRR(-230, -40, 460, 80, 40, C.navy, ma * clamp(ch * 2), 12); T("🧶 Trémaux · 1882", 0, 3, { size: 36, fam: "mono", color: "#fff", a: ma * clamp(ch * 2) }); });
    KR(t < AT(0, "حيلة", "حيله") ? "surprised" : "thinking", 900, 1800, 340, { a: ma });
  }
  // the name card: DFS · Depth-First Search, an arrow diving down
  if (t > L0(1) - 0.2) { const k = lerp(0.8, 1, back(P(t, AT(1, "DFS") - 0.1, 0.45), 1.5)), ex = 1 - P(t, e - 0.05, 0.3), q = clamp(P(t, AT(1, "DFS") - 0.15, 0.2) * 2);
    withT(540, 760, k * ex, k * ex, 0, () => { fillRR(-320, -110, 640, 220, 50, C.navy, q, 36); T("DFS", 0, -18, { size: 110, color: "#ffffff", fam: "mono", a: q }); T("Depth-First Search", 0, 62, { size: 34, color: "#9fe8e2", fam: "mono", a: q }); });
    sparkle(540, 760, AT(1, "DFS") + 0.05, { n: 34, r: 420 });
    const dv = P(t, AT(1, "بالعمق") - 0.2, 0.9); if (dv > 0 && dv < 1) { const y = lerp(900, 1250, eio(dv)); halo(540, y, 60, "rgba(31,181,181,0.5)", ex * (1 - dv)); T("⬇️", 540, y, { size: 60, a: ex * (1 - dv) }); }
    const p = pop(t, AT(1, "عكس") - 0.1, 0.45); withT(540, 1040, p * ex, p * ex, 0, () => { fillRR(-260, -54, 520, 108, 54, C.teal, clamp(p * 2), 16); T("بالعمق ⬇️ مو بالعرض", 0, 4, { size: 46, color: "#ffffff", a: clamp(p * 2) }); }); }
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
// ---------- host on the left, under the maze
const HOSTX = 170, HOSTY = 1780, HOSTH = 400;
function hostPose(t) { if (!WK) WK = walk(); const tD = WK.find((w) => w.k === "D1").t, found = WK[WK.length - 1].t;
  const seq = [[SCN.setup.t0 + 0.1, "walking"], [SCN.setup.t0 + 1.8, "front"], [L0(3), "presenting"], [L0(5), "thinking"], [L0(6), "studying"], [tD, "sad"], [L0(7), "studying"], [found, "celebrating"], [found + 1.4, "happy"], [AT(8, "فأقصر") - 0.2, "idea"], [L0(9), "hero"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.setup.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "graph", "sudoku", "teaser", "khwarizmo"];

window.collectSfx = () => {
  if (!WK) WK = walk(); if (!HM) HM = hookMaze(); const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); const t0 = AT(0, "حيلة", "حيله") - 0.2, du = Math.max(1, L1(0) - 0.3 - t0); for (let i = 0; i < 14; i++) ev(t0 + (i / 14) * du, "tick", i % 7); ev(t0 + du, "found", 9); ev(AT(0, "مئة", "مائة") - 0.1, "pop", 1);
  ev(AT(1, "DFS") - 0.15, "flip", 1); ev(AT(1, "DFS") + 0.05, "found", 9); ev(AT(1, "بالعمق") - 0.2, "swish", 2); ev(AT(1, "عكس") - 0.1, "pop");
  CORR.forEach((c, i) => ev(L0(2) + 0.1 + i * 0.06, "tick", i % 7)); ev(L0(2) + 0.7, "pop", 2);
  ev(AT(3, "امش") - 0.1, "pop", 1); ["J1", "J2", "J3"].forEach((k, i) => ev(AT(4, "مفترق") - 0.1 + i * 0.15, "card", i)); ev(AT(4, "ارجع") - 0.1, "pop", 2);
  ev(L0(5) - 0.35, "card"); [0, 1, 2].forEach((i) => ev(AT(5, "آخر") - 0.15 + i * 0.28, "pop", i)); ev(AT(5, "يخرج") - 0.2, "swish", 1); ev(AT(5, "عكس") - 0.15, "pop", 3);
  WK.forEach((w, i) => { if (i) ev(w.t - 0.05, w.back ? "swish" : "tick", i % 7); }); stackPush().forEach(([k, tt], i) => ev(tt, "card", i));
  ev(WK.find((w) => w.k === "D1").t, "no", 1); ev(WK[WK.length - 1].t, "found", 9); ev(WK[WK.length - 1].t + 0.05, "rise", 2);
  ev(L0(8) + 0.05, "pop", 1); ev(AT(8, "فأقصر") - 0.2, "swish", 3); ev(AT(8, "فأقصر") + 0.2, "pop", 2);
  { const ts = AT(9, "يجرب") - 0.2, tb = AT(9, "ويرجع") - 0.1; ev(ts, "pop", 1); ev(ts + 0.45, "no", 1); ev(ts + 0.85, "no", 2); ev(tb - 0.15, "swish", 2); ev(tb, "pop", 2); ev(tb + 0.5, "pop", 3); ev(tb + 0.55, "found", 4); }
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
