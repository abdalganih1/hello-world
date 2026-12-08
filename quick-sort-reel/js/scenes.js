// Quick Sort reel (5th, خوارزموسفير #5). Hook: the fatal mistake.
// Lines: 0 hook (one of the fastest sorts… collapses on a sorted list) · 1 name + the pivot · 2 setup (8 numbers, the last one = 4 is the pivot)
// 3 where does it go? count the smaller ones (3) -> its slot is the 4th · 4 partition (smaller left, larger right) · 5 the pivot is in its final place
// 6 repeat on each side · 7 name: n log n, in place · 8-11 the trap (sorted input: the pivot is always the largest, one fewer per round,
// half a trillion, n²) · 12 fix: random pivot · 13 teaser + follow
"use strict";
window.EPISODE = 5; // خوارزموسفير #5
const TS = 92, SP = 110, RY = 820;
const ix = (i) => 540 + (i - 3.5) * SP;
// the partition plan (Lomuto, pivot = last element, relative order kept on each side)
const S0 = [5, 2, 7, 1, 8, 3, 6, 4];
let PLAN = null;
function plan() {
  const a3 = AT(4, "الأصغر"), b3 = AT(4, "والأكبر"), r0 = AT(6, "نكرر") - 0.1, st = Math.max(0.55, (AT(6, "حتى") + 0.6 - r0) / 4);
  const steps = [
    { t0: a3 - 0.15, from: S0, to: [2, 1, 3, 4, 5, 7, 8, 6], lo: 0, hi: 7, pivot: 4, del: { 2: 0, 1: 0.12, 3: 0.24, 5: b3 - a3, 7: b3 - a3 + 0.12, 8: b3 - a3 + 0.24, 6: b3 - a3 + 0.36, 4: b3 - a3 + 0.75 }, dur: 0.55, lock: [4], lockT: AT(5, "مكانه") - 0.1 },
    { t0: r0, from: [2, 1, 3, 4, 5, 7, 8, 6], to: [2, 1, 3, 4, 5, 7, 8, 6], lo: 0, hi: 2, pivot: 3, dur: 0.35, lock: [3] },
    { t0: r0 + st, from: [2, 1, 3, 4, 5, 7, 8, 6], to: [1, 2, 3, 4, 5, 7, 8, 6], lo: 0, hi: 1, pivot: 1, dur: 0.4, lock: [1, 2] },
    { t0: r0 + 2 * st, from: [1, 2, 3, 4, 5, 7, 8, 6], to: [1, 2, 3, 4, 5, 6, 7, 8], lo: 4, hi: 7, pivot: 6, dur: 0.45, lock: [6, 5] },
    { t0: r0 + 3 * st, from: [1, 2, 3, 4, 5, 6, 7, 8], to: [1, 2, 3, 4, 5, 6, 7, 8], lo: 6, hi: 7, pivot: 8, dur: 0.35, lock: [8, 7] },
  ];
  steps.forEach((s, i) => { if (s.lockT == null) s.lockT = s.t0 + s.dur + 0.15 + (s.del ? Math.max(...Object.values(s.del)) : 0); s.end = steps[i + 1] ? steps[i + 1].t0 : s.lockT + 0.5; });
  return { steps, done: steps[4].lockT + 0.15 };
}
function posAt(v, t) {
  let x = ix(S0.indexOf(v)), y = RY, moving = false;
  for (const s of PLAN.steps) { if (t < s.t0) break; const d = s.del ? s.del[v] || 0 : 0, u = P(t, s.t0 + d, s.dur), e = eio(u); const i0 = s.from.indexOf(v), i1 = s.to.indexOf(v);
    x = lerp(ix(i0), ix(i1), e); y = RY; if (u > 0 && u < 1 && i0 !== i1) { moving = true; y += v === s.pivot ? -Math.sin(u * Math.PI) * (110 + 28 * Math.abs(i1 - i0)) : (v < s.pivot ? 1 : -1) * Math.sin(u * Math.PI) * 110; } }
  return { x, y, moving };
}
const stepAt = (t) => { let k = -1; PLAN.steps.forEach((s, i) => { if (t >= s.t0 - 0.05) k = i; }); return k; };
const lockedAt = (v, t) => PLAN.steps.some((s) => s.lock.includes(v) && t >= s.lockT);
function tile(v, x, y, o = {}) {
  const { a = 1, state = "", s = 1, size = TS } = o, fill = state === "done" ? C.teal : state === "lock" || state === "count" ? C.tealSoft : state === "pivot" ? C.gold : state === "bad" ? C.redSoft : "#ffffff";
  const ink = state === "done" || state === "pivot" ? "#ffffff" : state === "bad" ? C.red : C.navy, edge = state === "lock" || state === "count" ? hexA(C.teal, 0.8) : state === "bad" ? C.red : state ? fill : C.line;
  withT(x, y, s, s, 0, () => { fillRR(-size / 2, -size / 2, size, size, size * 0.24, fill, a, 14); strokeRR(-size / 2, -size / 2, size, size, size * 0.24, edge, 3, a); T(String(v), 0, size * 0.045, { size: size * 0.56, fam: "mono", color: ink, a }); });
}
const pin = (x, y, a, col = C.gold) => { poly([[x - 18, y - 22], [x + 18, y - 22], [x, y]], null, 0, a, true, col); T("🎯", x, y - 62, { size: 46, a }); };

// ---- hook: a speed gauge at full -> crashes to the snail on «تنهار»; a sorted row is what breaks it
function gauge(t, a, crash) {
  if (a <= 0) return; const cx = 540, cy = 980, R = 300;
  A(a); ctx.lineCap = "round"; for (let i = 0; i < 40; i++) { const a0 = Math.PI + (i / 40) * Math.PI, a1 = a0 + Math.PI / 40 * 0.7; ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.strokeStyle = i < 14 ? hexA(C.red, 0.85) : i < 26 ? hexA(C.gold, 0.9) : hexA(C.teal, 0.95); ctx.lineWidth = 34; ctx.stroke(); }
  T("🐢", cx - R + 30, cy + 70, { size: 70, a }); T("⚡", cx + R - 30, cy + 70, { size: 70, a });
  const shake = crash > 0 && crash < 1 ? Math.sin(NOW * 60) * 10 * (1 - crash) : 0, ang = lerp(-0.18, -Math.PI + 0.22, eio(crash)) + Math.sin(NOW * 7) * 0.02 * (1 - crash);
  withT(cx + shake, cy, 1, 1, ang, () => { poly([[0, -14], [R - 40, 0], [0, 14]], null, 0, a, true, crash > 0.5 ? C.red : C.navy); }); circle(cx + shake, cy, 30, C.navy, a, 10);
  if (crash > 0.3) { for (let k = 0; k < 3; k++) seg(cx - 140 + k * 40, cy - 200 + k * 30, cx - 110 + k * 40, cy - 150 + k * 30, C.red, 6, a * (crash > 0.5 ? 1 : 0)); }
}
SCENES.hook = (t) => {
  const e = SCN.answer.t1; if (t > e + 0.3) return; const ga = 1 - P(t, L0(1) - 0.2, 0.35), crash = P(t, AT(0, "تنهار") - 0.05, 0.6);
  gauge(t, ga, crash); for (let i = 0; i < 8; i++) tile(i + 1, 540 + (i - 3.5) * 92, 1230, { a: ga, size: 76, state: crash > 0.4 ? "bad" : "" });
  if (crash > 0.4) { const p = pop(t, AT(0, "تنهار") + 0.2, 0.4); withT(540, 1330, p * ga, p * ga, -0.04, () => { fillRR(-170, -40, 340, 80, 40, C.redSoft, clamp(p * 2) * ga, 10); T("مرتبة أصلًا!", 0, 3, { size: 40, color: C.red, a: clamp(p * 2) * ga }); }); }
  if (ga > 0) KR(crash > 0.45 ? "sad" : "surprised", 870, 1770, 400, { a: ga, sx: 1 + 0.06 * imp(t, AT(0, "تنهار") + 0.2, 0.4) });
  // the name card + the pivot chip
  if (t > L0(1) - 0.2) { const k = lerp(0.8, 1, back(P(t, AT(1, "Quick") - 0.1, 0.45), 1.5)), ex = 1 - P(t, e - 0.05, 0.3), q = clamp(P(t, AT(1, "Quick") - 0.15, 0.2) * 2);
    withT(540, 760, k * ex, k * ex, 0, () => { fillRR(-300, -90, 600, 180, 46, C.navy, q, 36); T("Quick Sort", 0, 6, { size: 82, color: "#ffffff", fam: "mono", a: q }); });
    const r = imp(t, AT(1, "Quick") + 0.05, 0.7); ring(540, 760, 160 + 260 * (1 - r), hexA(C.teal, 0.6), 10 * r + 1, r); sparkle(540, 760, AT(1, "Quick") + 0.05, { n: 34, r: 420 });
    const p = pop(t, AT(1, "المحور") - 0.05, 0.45); withT(540, 1010, p * ex, p * ex, 0, () => { fillRR(-170, -54, 340, 108, 54, C.gold, clamp(p * 2), 16); T("🎯 المحور", 0, 4, { size: 50, color: "#ffffff", a: clamp(p * 2) }); }); }
};

// ---- the algorithm on 8 numbers
// line 3 timing: the smaller numbers (2, 1, 3, in row order) are counted up to «ثلاثة»; slot 4 is marked on «مكانه»; all of it fades once the pivot lands
function whereAt(t) {
  const c0 = AT(3, "الأصغر", "نحسب") - 0.05, c1 = AT(3, "ثلاثة"), d = (c1 - c0) / 3, ts = AT(3, "مكانه", "إذن") - 0.05, end = PLAN.steps[0].lockT + 0.3;
  return { cnt: { 2: c0, 1: c0 + d, 3: c0 + 2 * d }, ts, slot: P(t, ts, 0.3), a: P(t, c0 - 0.2, 0.3) * (1 - P(t, end, 0.35)), dim: P(t, c0, 0.3) * (1 - P(t, PLAN.steps[0].t0, 0.3)), lab: P(t, c0 - 0.2, 0.3) * (1 - P(t, PLAN.steps[0].t0 + 0.15, 0.3)) };
}
SCENES.tiles = (t) => {
  if (!PLAN) PLAN = plan(); const s0 = SCN.setup.t0, s1 = SCN.name.t0; if (t < s0 - 0.1 || t > s1 + 0.3) return; const out = 1 - P(t, s1 - 0.05, 0.3), k = stepAt(t), done = t >= PLAN.done;
  const pv = AT(2, "آخر", "نختار") - 0.05;
  // the active sub-list: a bracket under it, the pivot marked above
  if (k >= 0 && !done) { const s = PLAN.steps[k], fa = out * P(t, s.t0 - 0.05, 0.2) * (1 - P(t, s.end - 0.1, 0.15)), x0 = ix(s.lo) - TS / 2 - 12, x1 = ix(s.hi) + TS / 2 + 12;
    strokeRR(x0, RY - TS / 2 - 14, x1 - x0, TS + 28, 30, hexA(C.teal, 0.55), 4, fa); }
  // the first partition: the two sides labelled under the row
  if (k === 0) { const s = PLAN.steps[0], la = out * P(t, s.t0 + 0.3, 0.3) * (1 - P(t, s.end - 0.2, 0.2)); T("← الأصغر", ix(1), RY + 130, { size: 40, color: C.teal2, a: la * P(t, AT(4, "الأصغر"), 0.3) }); T("الأكبر →", ix(5.5), RY + 130, { size: 40, color: C.red, a: la * P(t, AT(4, "والأكبر"), 0.3) }); }
  // line 3: where does the pivot go? count the smaller numbers (1, 2, 3), then mark its slot (the 4th) and draw its path there
  const W = whereAt(t), wa = out * W.a;
  if (wa > 0) {
    for (let i = 0; i < 8; i++) { const hot = i === 3 && W.slot > 0, sc = 1 + 0.35 * pop(t, W.ts, 0.4) * (hot ? 1 : 0) - (hot ? 0.35 : 0);
      T(String(i + 1), ix(i), RY + 92, { size: hot ? 40 * sc : 30, fam: "mono", color: hot ? C.gold : C.mut, a: out * W.lab * (hot ? 1 : 0.7) }); }
    if (W.slot > 0) { const g = clamp(W.slot * 2), u = eio(P(t, W.ts + 0.15, 0.7)); A(wa * g); ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 40;
      rr(ix(3) - TS / 2 - 16, RY - TS / 2 - 16, TS + 32, TS + 32, 34); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]);
      // the path: an arc from the pivot (slot 8) over the row, landing on slot 4
      if (u > 0 && W.lab > 0) { const x0 = ix(7) - 12, y0 = RY - 150, x1 = ix(3), y1 = RY - TS / 2 - 26, cx = (x0 + x1) / 2, cy = RY - 330; A(wa * g); ctx.setLineDash([18, 12]); ctx.beginPath();
        let px = x0, py = y0, qx = x0, qy = y0; ctx.moveTo(x0, y0); for (let k = 1; k <= 40; k++) { const v = (k / 40) * u, w = 1 - v; qx = px; qy = py; px = w * w * x0 + 2 * w * v * cx + v * v * x1; py = w * w * y0 + 2 * w * v * cy + v * v * y1; ctx.lineTo(px, py); }
        A(out * W.lab * g); ctx.strokeStyle = C.gold; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.stroke(); ctx.setLineDash([]); const an = Math.atan2(py - qy, px - qx);
        poly([[px + Math.cos(an) * 8, py + Math.sin(an) * 8], [px - Math.cos(an - 0.5) * 30, py - Math.sin(an - 0.5) * 30], [px - Math.cos(an + 0.5) * 30, py - Math.sin(an + 0.5) * 30]], null, 0, out * W.lab * g, true, C.gold); }
      const c = pop(t, W.ts + 0.35, 0.45); withT(ix(3), RY + 170, c, c, 0, () => { fillRR(-150, -40, 300, 80, 40, C.gold, out * W.lab * clamp(c * 2), 10); T("📍 مكان المحور", 0, 3, { size: 36, color: "#ffffff", a: out * W.lab * clamp(c * 2) }); }); }
  }
  for (let v = 1; v <= 8; v++) {
    const enter = eo(P(t, s0 + 0.2 + S0.indexOf(v) * 0.05, 0.45)), q = posAt(v, t); let state = "";
    if (t >= pv && k < 0 && v === 4) state = "pivot";
    if (k >= 0) { const s = PLAN.steps[k]; if (v === s.pivot && t < s.lockT) state = "pivot"; }
    const cn = W.cnt[v]; if (cn != null && t >= cn && k < 0) state = "count";
    if (lockedAt(v, t)) state = "lock";
    if (done) state = "done";
    const bob = done ? Math.max(0, Math.sin((t - PLAN.done) * 7 - v * 0.6)) * 22 * (1 - P(t, PLAN.done + 1.4, 0.4)) : 0, lk = imp(t, PLAN.steps.find((s) => s.lock.includes(v))?.lockT ?? 1e9, 0.4);
    const dimL = v > 4 ? 1 - 0.55 * W.dim : 1;
    tile(v, q.x, q.y - bob + (1 - enter) * -500, { a: out * enter * dimL, state, s: 1 + 0.14 * lk });
    if (cn != null && W.dim > 0 && t >= cn) { const b = pop(t, cn, 0.4), n = [2, 1, 3].indexOf(v) + 1, ba = out * W.dim * clamp(b * 2); withT(q.x + 40, q.y - 42, b, b, 0, () => { circle(0, 0, 24, C.teal, ba, 6); T(String(n), 0, 2, { size: 28, fam: "mono", color: "#fff", a: ba }); }); }
    if (state === "pivot") pin(q.x, q.y - TS / 2 - 18, out * clamp(pop(t, k < 0 ? pv : PLAN.steps[k].t0, 0.35) * 2));
    if (state === "lock" && !done) T("🔒", q.x + 34, q.y - 44, { size: 28, a: out * 0.9 });
  }
  PLAN.steps.forEach((s) => { const r = imp(t, s.lockT, 0.6); if (r > 0) s.lock.forEach((v) => { const q = posAt(v, t); ring(q.x, q.y, 50 + 40 * (1 - r), hexA(C.teal, 0.8), 5 * r, out * r); }); });
  if (done) sparkle(540, RY, PLAN.done, { n: 40, r: 440 });
};
// ---- name: n log n on average + no extra memory (vs Merge Sort)
SCENES.name = (t) => {
  const s0 = SCN.name.t0, s1 = SCN.name.t1; if (t < s0 - 0.1 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1 - 0.05, 0.3));
  const k = pop(t, AT(7, "Quick") - 0.1, 0.45); withT(540, 680, k, k, 0, () => { fillRR(-300, -86, 600, 172, 46, C.navy, a * clamp(k * 2), 36); T("Quick Sort", 0, 6, { size: 80, color: "#ffffff", fam: "mono", a: a * clamp(k * 2) }); });
  const b = pop(t, AT(7, "Big") - 0.1, 0.45); withT(540, 880, b, b, 0, () => T("O(n log n)", 0, 0, { size: 96, color: C.teal, fam: "mono", a: a * clamp(b * 2) }));
  const m = eo(P(t, AT(7, "وبلا") - 0.1, 0.5)); if (m > 0) { T("RAM", 540, 1010, { size: 40, fam: "mono", color: C.mut, a: a * m });
    [["Merge Sort", 1, C.mut], ["Quick Sort", 0.06, C.teal]].forEach(([n, f, col], i) => { const y = 1080 + i * 90; T(n, 930, y, { size: 40, fam: "mono", color: C.navy, a: a * m, align: "right" }); fillRR(150, y - 20, 420, 40, 20, C.line, a * m); fillRR(150, y - 20, Math.max(40, 420 * f * m), 40, 20, col, a * m); }); }
};
// ---- the trap: a sorted list; the pivot is always the largest; one fewer per round (a staircase = n²/2)
SCENES.trap = (t) => {
  const s0 = SCN.trap.t0, s1 = SCN.trap.t1; if (t < s0 - 0.1 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1 - 0.05, 0.3));
  const st = AT(9, "فلا") - 0.4, dim = 1 - 0.92 * P(t, AT(10, "نصف") - 0.3, 0.3), SZ = 66, G = 74, y0 = 660;
  for (let r = 0; r < 8; r++) { const tr = r === 0 ? s0 + 0.1 : st + r * 0.38; if (t < tr) break; const n = 8 - r, e = eo(P(t, tr, 0.3));
    for (let i = 0; i < n; i++) { const piv = i === n - 1, lock = t > tr + 0.3 && piv; tile(i + 1, 540 + (i - 3.5) * G, y0 + r * 80 + (1 - e) * -40, { a: a * e * dim, size: SZ, state: r === 0 && t < st ? "lock" : piv ? (lock ? "done" : "pivot") : "" }); }
    if (r >= 1) T("−1", 540 + (n - 0.2 - 3.5) * G + 70, y0 + r * 80, { size: 30, fam: "mono", color: C.red, a: a * e * dim }); }
  if (t > st) T(`${Math.min(8, Math.floor((t - st) / 0.38) + 1)} جولات`, 540, y0 + 8 * 80 + 10, { size: 40, color: C.red, a: a * dim * P(t, st + 0.3, 0.3) });
  // a million: half a trillion comparisons, like Bubble Sort
  const nb = P(t, AT(10, "نصف") - 0.2, 0.3) * (1 - P(t, L0(11) - 0.15, 0.3));
  if (nb > 0) { const u = eio(P(t, AT(10, "نصف"), 0.8)); T("1,000,000", 540, 760, { size: 70, fam: "mono", color: C.navy, a: a * nb }); T("↓", 540, 850, { size: 60, color: C.mut, a: a * nb });
    T(Math.round(lerp(0, 5e11, u)).toLocaleString("en-US"), 540, 950, { size: 66, fam: "mono", color: C.red, a: a * nb });
    const p = pop(t, AT(10, "مثل") - 0.05, 0.45); withT(540, 1080, p, p, -0.03, () => { fillRR(-230, -46, 460, 92, 46, C.redSoft, a * nb * clamp(p * 2), 10); T("🐢 = Bubble Sort", 0, 3, { size: 44, fam: "mono", color: C.red, a: a * nb * clamp(p * 2) }); }); }
  const r4 = P(t, L0(11) - 0.05, 0.3); if (r4 > 0) { const k = pop(t, AT(11, "Big") - 0.1, 0.45), sh = imp(t, AT(11, "Big") + 0.1, 0.5) * Math.sin(t * 60) * 12;
    withT(540 + sh, 800, k, k, 0, () => T("O(n²)", 0, 0, { size: 150, color: C.red, fam: "mono", a: a * r4 * clamp(k * 2) }));
    withT(540, 990, 1, 1, 0, () => { fillRR(-250, -40, 500, 80, 40, C.tealSoft, a * r4 * P(t, AT(11, "Big") + 0.6, 0.3), 8); const ma = a * r4 * P(t, AT(11, "Big") + 0.6, 0.3); T("المتوسط:", 140, 3, { size: 38, color: C.teal, a: ma }); T("O(n log n)", -78, 3, { size: 38, fam: "mono", color: C.teal, a: ma }); }); }
    // before the O(n²) lands: a warning chip on «أسوأ»
    const wc = pop(t, AT(11, "أسوأ") - 0.05, 0.45) * (1 - P(t, AT(11, "Big") - 0.2, 0.2)); if (wc > 0) withT(540, 820, wc, wc, -0.03, () => { fillRR(-210, -56, 420, 112, 56, C.redSoft, a * clamp(wc * 2), 12); T("⚠️ أسوأ حالة", 0, 4, { size: 54, color: C.red, a: a * clamp(wc * 2) }); });
};
// ---- the fix: a random pivot (a die rolls, picks 5) -> two balanced halves
SCENES.fix = (t) => {
  const s0 = SCN.fix.t0, s1 = SCN.fix.t1; if (t < s0 - 0.1 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1 - 0.05, 0.3));
  const roll = P(t, AT(12, "اختر") - 0.1, 0.9), pick = roll >= 1, sp = 1 - eo(roll);
  withT(540, 640 - Math.sin(roll * Math.PI) * 60, 1, 1, sp * 12 + roll * 6.283, () => T("🎲", 0, 0, { size: 120, a }));
  for (let i = 0; i < 8; i++) { const v = i + 1, sh = pick ? (v < 5 ? -40 : v > 5 ? 40 : 0) * eio(P(t, AT(12, "اختر") + 1.0, 0.5)) : 0, flick = !pick && Math.floor(t * 12) % 8 === i;
    tile(v, ix(i) + sh, RY, { a, state: v === 5 && pick ? "pivot" : flick ? "lock" : "" }); if (v === 5 && pick) pin(ix(i), RY - TS / 2 - 18, a * clamp(pop(t, AT(12, "اختر") + 0.9, 0.35) * 2)); }
  if (pick) { const p = P(t, AT(12, "اختر") + 1.3, 0.4); strokeRR(ix(0) - 40 - TS / 2 - 12, RY - TS / 2 - 14, ix(3) - ix(0) + TS + 24, TS + 28, 30, hexA(C.teal, 0.6), 4, a * p); strokeRR(ix(5) + 40 - TS / 2 - 12, RY - TS / 2 - 14, ix(7) - ix(5) + TS + 24, TS + 28, 30, hexA(C.teal, 0.6), 4, a * p);
    const c = pop(t, AT(12, "اختر") + 1.6, 0.45); withT(540, RY + 150, c, c, 0, () => { fillRR(-200, -44, 400, 88, 44, C.tealSoft, a * clamp(c * 2), 10); T("نصفان متوازنان ✓", 0, 3, { size: 42, color: C.teal, a: a * clamp(c * 2) }); }); }
};
// ---- teaser: "?" -> «في الريل القادم» -> follow card
SCENES.teaser = (t) => {
  const XO = 1 - eio(P(t, -0.2 + AT(13, "تابع") - 0.25, 0.35));
  const s0 = SCN.teaser.t0; if (t < s0 - 0.1) return; const e = eo(P(t, s0, 0.5)); KR("wink", 540, 1720 + (1 - e) * 600, 700, { bob: 0.6 });
  const rv = AT(13, "Reel"), q = pop(t, s0 + 0.05, 0.45), wob = Math.sin(t * 9) * 0.06 * win(t, s0 + 0.4, rv, 0.15);
  for (let k = 0; k < 2; k++) { const u = ((t - s0) * 1.3 + k / 2) % 1; ring(540, 680 - 140 * (1 - XO), 130 + u * 110, hexA(C.teal, 0.5), 6 * (1 - u), (1 - u) * clamp(q) * XO); }
  withT(540, 680 - 140 * (1 - XO), q * XO, q * XO, wob, () => { circle(0, 0, 130, C.navy, clamp(q * 2), 30); T("؟", 0, 12, { size: 170, color: "#fff", a: clamp(q * 2) }); });
  const p = pop(t, rv + 0.1, 0.5); withT(540, 900 - 160 * (1 - XO), p * XO, p * XO, 0, () => T("في الريل القادم 👀", 0, 0, { size: 84, color: C.teal, a: clamp(p * 2) * XO }));
  followOutro(t, 13);
};
// ---- host on the left: walks in, watches, jumps when sorted; surprised by the trap, sad at n², an idea for the fix
const HOSTX = 220, HOSTY = 1730, HOSTH = 450;
function hostPose(t) { const d = PLAN ? PLAN.done : 1e9; const seq = [[SCN.setup.t0 + 0.1, "walking"], [SCN.setup.t0 + 1.9, "front"], [d - 0.05, "celebrating"], [d + 1.3, "front"], [L0(7) + 0.2, "hero"], [L0(8) + 0.2, "surprised"], [AT(10, "نصف") - 0.2, "sad"], [L0(12), "idea"]]; let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.setup.t0 + 0.1, t1 = SCN.fix.t1 - 0.1; if (t < t0 || t > t1 + 0.45 || !PLAN) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const d = PLAN.done, ju = P(t, d - 0.05, 0.62), exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  const hide = SCN.trap && t > L0(10) - 0.3 && t < L0(12) - 0.2 ? 1 - 0.75 * win(t, L0(10) - 0.3, L0(12) - 0.2, 0.3) : 1;
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { a: hide, sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "tiles", "name", "trap", "fix", "teaser", "khwarizmo"];

window.collectSfx = () => {
  PLAN = PLAN || plan(); const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); ev(AT(0, "تنهار") - 0.05, "no"); ev(AT(1, "Quick") - 0.15, "flip", 1); ev(AT(1, "Quick") + 0.05, "found", 9); ev(AT(1, "المحور") - 0.05, "pop");
  for (let i = 0; i < 8; i++) ev(SCN.setup.t0 + 0.2 + i * 0.05, "card", i); ev(AT(2, "آخر", "نختار") - 0.05, "pop", 1);
  { const W = whereAt(0); Object.values(W.cnt).forEach((c, j) => ev(c, "tick", 2 + j * 2)); ev(W.ts, "pop", 3); ev(W.ts + 0.2, "swish", 1); }
  PLAN.steps.forEach((s, i) => { ev(s.t0, "swish", i); if (s.del) Object.values(s.del).forEach((d, j) => ev(s.t0 + d + s.dur * 0.5, "tick", j % 7)); ev(s.lockT, "pop", 2 + i); });
  ev(PLAN.done, "found", 4);
  ev(AT(7, "Quick") - 0.1, "pop"); ev(AT(7, "Big") - 0.1, "pop", 1); ev(AT(7, "وبلا") - 0.1, "rise");
  ev(L0(8), "swish", 3); for (let r = 1; r < 8; r++) ev(AT(9, "فلا") - 0.4 + r * 0.38, "tick", r % 7); ev(AT(10, "نصف"), "rise"); ev(AT(10, "مثل") - 0.05, "no"); ev(AT(11, "أسوأ") - 0.05, "no"); ev(AT(11, "Big") - 0.1, "hit");
  ev(AT(12, "اختر") - 0.1, "swish", 2); ev(AT(12, "اختر") + 0.9, "found", 9); ev(AT(12, "اختر") + 1.6, "pop", 3);
  ev(SCN.teaser.t0 + 0.05, "pop"); ev(AT(13, "Reel") + 0.1, "pop", 1); { const tf = AT(13, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(13, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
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
