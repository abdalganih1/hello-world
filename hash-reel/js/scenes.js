// Hash Table reel (خوارزموسفير #9). Hook: among a billion names the computer finds yours in one step, without searching.
// Lines: 0 hook · 1 one by one = a billion comparisons · 2 the secret: a hash table · 3 a cabinet of 10 numbered drawers ·
// 4 a hash function turns the name's letters into a drawer number · 5 Sara -> 7, Ahmad -> 3 · 6 finding Sara: same sum, open 7 ·
// 7 one step for 10 names or a billion · 8 two names, one number: a collision · 9 keep both in a small chain in that drawer ·
// 10 dict in Python, Map in JavaScript · 11 teaser + follow
"use strict";
window.EPISODE = 9; // خوارزموسفير #9
const NAMES = ["سارة", "أحمد", "ريم", "خالد", "نور", "عمر", "ليلى", "مازن", "هبة", "يوسف", "لينا", "كريم", "دانة", "سامي", "جود", "رامي", "تالا", "زيد", "ميار", "باسل", "رهف", "وسيم", "غنى", "فادي"];
const fmt = (n) => Math.round(n).toLocaleString("en-US");
// a number (mono) and an Arabic word side by side, centred at x (RTL: the number on the right)
function numLabel(num, lab, x, y, o = {}) { const { ns = 54, ls = 40, nc = C.navy, lc = C.navy, a = 1 } = o, nw = measure(num, ns, 900, "mono"), lw = measure(lab, ls), g = 18, tot = nw + g + lw;
  T(num, x + tot / 2 - nw / 2, y + 2, { size: ns, fam: "mono", color: nc, a }); T(lab, x - tot / 2 + lw / 2, y, { size: ls, color: lc, a }); }
function pill(x, y, w, h, s, o = {}) { const { bg = "#ffffff", bd = C.line, col = C.navy, size = 36, a = 1, sh = 6, lw = 3, fam = "Cairo" } = o; if (a <= 0) return;
  fillRR(x - w / 2, y - h / 2, w, h, h / 2, bg, a, sh); if (bd) strokeRR(x - w / 2, y - h / 2, w, h, h / 2, bd, lw, a); T(s, x, y + 3, { size, color: col, a, fam }); }

// ---------- hook: a feed of names racing past, it stops, one beam drops straight onto «اسمك»; then a red cursor checks them one by one
const GX = [850, 540, 230], GP = 96, GY0 = 588, GTOP = 540, GBOT = 1300, GOF = GP * 20;
const gName = (k, c) => NAMES[(k * 7 + c * 11 + ((k * k) % 5)) % NAMES.length];
const tHit = () => AT(0, "بخطوة") - 0.05;
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(2) - 0.25, 0.35); if (ha <= 0) return;
  const tF = tHit() - 0.15, off = GOF * eo(clamp(t / tF)) + (1 - clamp(t / tF)) * 0, scan = t > L0(1) - 0.1;
  const s0 = L0(1) + 0.15, sd = Math.max(1, L1(1) - 0.25 - s0), su = P(t, s0, sd), s = 21 * Math.pow(su, 1.6);
  const pe = pop(t, -0.3, 0.35);
  ctx.save(); rr(40, GTOP, 1000, GBOT - GTOP, 0); ctx.clip();
  for (let k = Math.floor(off / GP) - 1; k < Math.floor(off / GP) + 10; k++) for (let c = 0; c < 3; c++) {
    const y = GY0 + k * GP - off, x = GX[c], ea = ha * clamp((y - GTOP + 10) / 90) * clamp((GBOT - y + 10) / 90) * clamp(pe * 2); if (ea <= 0) continue;
    const mine = k === 23 && c === 1 && !scan, hk = pop(t, tHit(), 0.45);
    const n = (k - 20) * 3 + (2 - c), done = scan && k >= 20 && k <= 26 && n < Math.floor(s), cur = scan && k >= 20 && k <= 26 && n === Math.floor(s) && su < 1;
    if (mine && t >= tHit()) { withT(x, y, lerp(0.9, 1.12, hk), lerp(0.9, 1.12, hk), 0, () => pill(0, 0, 270, 76, "اسمك ✨", { bg: C.teal, bd: null, col: "#fff", size: 40, a: ea, sh: 18 })); continue; }
    pill(x, y, 270, 76, gName(k, c), { a: ea * (done ? 0.45 : 1), col: done ? C.mut : C.navy, bd: cur ? C.red : done ? hexA(C.red, 0.35) : C.line, lw: cur ? 5 : 3, bg: cur ? C.redSoft : "#ffffff" });
    if (done) T("✗", x - 105, y + 2, { size: 34, color: C.red, a: ea * 0.8 });
    if (cur) T("🔍", x + 118, y - 30, { size: 40, a: ea });
  }
  ctx.restore();
  // the beam: straight down from the top onto the name (no searching)
  const bu = eio(P(t, tHit() - 0.2, 0.2)), bo = 1 - P(t, tHit() + 0.9, 0.4); const yT = GY0 + 23 * GP - GOF - 38;
  if (bu > 0 && bo > 0 && t < L0(1)) { const g = ctx.createLinearGradient(0, GTOP - 30, 0, yT); g.addColorStop(0, hexA(C.teal, 0)); g.addColorStop(1, hexA(C.teal, 0.9)); A(ha * bo); ctx.fillStyle = g; ctx.fillRect(540 - 9, GTOP - 30, 18, (yT - GTOP + 30) * bu); halo(540, yT, 120, "rgba(31,181,181,0.45)", ha * bo * bu); }
  if (t >= tHit() && t < L0(1)) { sparkle(540, yT + 38, tHit(), { n: 30, r: 300 }); const r = imp(t, tHit(), 0.7); ring(540, yT + 38, 60 + 240 * (1 - r), hexA(C.teal, 0.6), 8 * r + 1, ha * r); }
  // the counter under the feed: a billion names, then comparisons climbing
  const cy = 1385, cp = pop(t, -0.3, 0.4); withT(540, cy, cp, cp, 0, () => { fillRR(-330, -52, 660, 104, 52, scan ? C.redSoft : "#ffffff", ha * clamp(cp * 2), 14); strokeRR(-330, -52, 660, 104, 52, scan ? hexA(C.red, 0.5) : C.line, 3, ha * clamp(cp * 2));
    if (!scan) numLabel(fmt(Math.pow(10, 3 + 6 * eo(P(t, 0.05, 1.0)))), "اسم 👥", 0, 0, { a: ha });
    else numLabel(fmt(Math.max(1, Math.pow(10, 9 * Math.pow(su, 1.3)))), "مقارنة 😩", 0, 0, { nc: C.red, lc: C.red, a: ha }); });
  KR(t < tHit() ? "surprised" : t < L0(1) ? "happy" : "sad", 905, 1800, 330, { a: ha });
};
// ---------- the name: «#» + Hash Table typed in, and how it works in one chip: name -> number -> drawer
SCENES.answer = (t) => {
  const s0 = L0(2) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const tc = AT(2, "جدول") - 0.1, k = lerp(0.8, 1, back(P(t, tc, 0.45), 1.5)), q = clamp(P(t, tc, 0.2) * 2);
  withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-350, -125, 700, 250, 54, C.navy, q, 36);
    const hs = pop(t, tc + 0.1, 0.5); withT(-235, 0, hs, hs, (1 - hs) * -1.2, () => T("#", 0, 8, { size: 170, fam: "mono", color: C.teal, a: q }));
    const ty = AT(2, "Hash") - 0.15, s = "Hash Table", n = Math.floor(s.length * P(t, ty, 0.55)); if (n > 0) T(s.slice(0, n), 60, -6, { size: 74, fam: "mono", color: "#fff", a: q });
    if (t > ty && n < s.length) { const cw = measure(s.slice(0, n), 74, 900, "mono"); fillRR(60 + cw / 2 + 8, -40, 10, 66, 3, C.teal, q * (Math.sin(t * 20) > 0 ? 1 : 0.3)); }
    T("جدول التجزئة", 60, 74, { size: 36, color: "#9fe8e2", a: q * clamp(P(t, tc + 0.3, 0.3)) }); });
  sparkle(540, 780, tc + 0.05, { n: 34, r: 420 });
  for (let i = 0; i < 8; i++) { const u = ((t - s0) * 0.35 + rnd(i * 9)) % 1, x = 120 + rnd(i * 3 + 2) * 840, y = 1260 - u * 260; T("#", x, y, { size: 40 + 30 * rnd(i), fam: "mono", color: C.teal, a: ex * 0.25 * Math.sin(u * Math.PI) * clamp(P(t, tc, 0.3)) }); }
  const p = pop(t, AT(2, "Table") + 0.1, 0.45); withT(540, 1075, p * ex, p * ex, 0, () => { fillRR(-300, -54, 600, 108, 54, C.teal, clamp(p * 2), 16); T("اسم ← رقم ← درج 🗄️", 0, 4, { size: 46, color: "#fff", a: clamp(p * 2) }); });
};

// ---------- the cabinet (10 numbered drawers) + the hash machine above it
const MCX = 540, MCY = 610, OUTY = 742, INX = 885;
const DW = 400, DH = 100;
const dBox = (d) => { const x0 = d < 5 ? 550 : 130, y0 = 815 + (d % 5) * 112; return { x0, y0, cx: x0 + DW / 2, cy: y0 + DH / 2, tx: x0 + (DW - 64) / 2 }; };
const tA = (t) => P(t, L0(3) - 0.2, 0.3) * (1 - P(t, L0(10) - 0.3, 0.35));
// the runs through the machine: name in, digits spin, a number out, the name flies to its drawer
let RUNS = null;
function runs() {
  const r1L = AT(4, "حروف") - 0.15, r1Land = AT(4, "الدرج") - 0.05;
  const r2In = AT(5, "وأحمد") - 0.5, r2Land = AT(5, "ثلاثه") - 0.35;
  const r3In = AT(6, "نحسب") - 0.1, r3Land = AT(6, "نفسه") + 0.1;
  const r4In = L0(8) + 0.35, r4Land = AT(8, "الرقم") - 0.1;
  return [
    { name: "سارة", show: L0(4) + 0.25, tIn: r1L, letters: 1, tSpin: r1L + 0.5, tLand: r1Land, d: 7, tFly: AT(5, "الدرج") - 0.25, tArr: AT(5, "سبعه") + 0.05 },
    { name: "أحمد", show: r2In - 0.45, tIn: r2In, tSpin: r2In + 0.25, tLand: r2Land, d: 3, tFly: r2Land + 0.12, tArr: AT(5, "ثلاثه") + 0.25 },
    { name: "🔎 سارة", show: L0(6) + 0.25, tIn: r3In, tSpin: r3In + 0.25, tLand: r3Land, d: 7, look: 1 },
    { name: "خالد", show: L0(8) - 0.1, tIn: r4In, tSpin: r4In + 0.25, tLand: r4Land, d: 7, tFly: r4Land + 0.15, tArr: AT(8, "الرقم") + 0.5, clash: 1 },
  ];
}
const R = () => RUNS || (RUNS = runs());
const tOpen = () => AT(6, "مباشره", "مباشرة") - 0.25, tBeam = () => AT(6, "ونفتح") - 0.1, tChain = () => AT(9, "نضعهما") - 0.1;
function machine(t, a) {
  const e = pop(t, L0(4) - 0.15, 0.5); if (e <= 0) return; const ea = a * clamp(e * 2), rs = R();
  let spin = false, dig = null, land = -9; rs.forEach((r) => { if (t >= r.tSpin && t < r.tLand) spin = true; if (t >= r.tLand) { dig = r.d; land = r.tLand; } if (t >= r.tSpin && t < r.tLand) dig = null; });
  withT(MCX, MCY, e, e, 0, () => { fillRR(-210, -75, 420, 150, 40, C.navy, ea, 24);
    T("Hash", 0, -44, { size: 30, fam: "mono", color: "#9fe8e2", a: ea });
    const gr = (spin ? t * 7 : t * 0.6); withT(-145, 12, 1, 1, gr, () => T("⚙️", 0, 0, { size: 62, a: ea })); withT(145, 12, 1, 1, -gr, () => T("⚙️", 0, 0, { size: 62, a: ea }));
    fillRR(-58, -22, 116, 80, 18, "#ffffff", ea); ctx.save(); rr(-58, -22, 116, 80, 18); ctx.clip();
    if (spin) { const f = t * 16, d = Math.floor(f) % 10, o = f % 1; T(String(d), 0, 22 - o * 80, { size: 62, fam: "mono", color: C.navy, a: ea }); T(String((d + 1) % 10), 0, 102 - o * 80, { size: 62, fam: "mono", color: C.navy, a: ea }); }
    else { const k = pop(t, land, 0.35); withT(0, 22, k, k, 0, () => T(dig == null ? "?" : String(dig), 0, 0, { size: 62, fam: "mono", color: dig == null ? C.mut : C.teal, a: ea })); }
    ctx.restore(); });
  if (spin) halo(MCX, MCY, 260, "rgba(31,181,181,0.18)", a);
  rs.forEach((r) => {
    // the name waiting on the right, then sliding in (or, the first time, breaking into its letters)
    const sp = pop(t, r.show, 0.4); if (sp > 0 && t < r.tIn + 0.5) {
      if (r.letters && t >= r.tIn) { const ls = ["س", "ا", "ر", "ة"]; ls.forEach((ch, i) => { const u = eio(P(t, r.tIn + i * 0.1, 0.38)); if (u >= 1) return; const x = lerp(INX + 45 - i * 30, MCX + 40, u), y = MCY - Math.sin(u * Math.PI) * 70; T(ch, x, y, { size: 48 * (1 - 0.6 * u), color: C.navy, a: a * (1 - u * u) }); }); }
      else { const u = eio(P(t, r.tIn, 0.38)); const x = lerp(INX, MCX + 120, u), s = sp * (1 - 0.7 * u); if (s > 0.02) withT(x, MCY, s, s, 0, () => pill(0, 0, r.look ? 200 : 170, 74, r.name, { a: a * clamp(sp * 2) * (1 - u), size: 36, bg: r.look ? C.tealSoft : "#ffffff", bd: r.look ? C.teal : C.line })); }
    }
    // the number out of the machine
    const end = r.tArr || tOpen() + 0.2, op = pop(t, r.tLand, 0.4) * (1 - P(t, end, 0.3)); if (op > 0) withT(MCX, OUTY, op, op, 0, () => { circle(0, 0, 36, r.clash ? C.red : C.teal, a, 10); T(String(r.d), 0, 3, { size: 44, fam: "mono", color: "#fff", a }); });
    if (r.tFly && t >= r.tFly && t < r.tArr) { const u = eio(P(t, r.tFly, r.tArr - r.tFly)), b = dBox(r.d), x = lerp(MCX, b.tx, u), y = lerp(OUTY, b.cy, u) - Math.sin(u * Math.PI) * 90;
      line([[MCX, OUTY], [lerp(MCX, b.tx, u * 0.98), lerp(OUTY, b.cy, u * 0.98) - Math.sin(u * 0.98 * Math.PI) * 90]], hexA(r.clash ? C.red : C.teal, 0.35), 6, a, [10, 12]);
      pill(x, y, 150, 66, r.name, { a, size: 34, bg: "#ffffff", bd: r.clash ? C.red : C.teal, sh: 14 }); }
  });
}
function line(pts, col, lw, a, dash) { if (a <= 0 || pts.length < 2) return; A(a); ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function cabinet(t, a) {
  const e = pop(t, L0(3) - 0.1, 0.5); if (e <= 0) return; const rs = R(), [r1, r2, , r4] = rs, tO = tOpen(), tC = r4.tArr, tCh = tChain();
  withT(540, 1089, e, e, 0, () => { fillRR(-428, -292, 856, 584, 34, "#ffffff", a * 0.96 * clamp(e * 2), 22); strokeRR(-428, -292, 856, 584, 34, C.line, 3, a * clamp(e * 2)); });
  const focus = Math.max(win(t, tBeam(), L0(7) + 0.3, 0.25), win(t, tC - 0.1, L0(10) - 0.3, 0.25));
  const t3 = AT(3, "عشرة") - 0.3, tn = AT(3, "مرقمه", "مرقمة") - 0.1;
  const order = [...Array(10).keys()].filter((d) => d !== 7).concat([7]); // drawer 7 drawn last (it grows over its neighbours)
  for (const d of order) { const b = dBox(d), dp = pop(t, t3 + d * 0.09, 0.4); if (dp <= 0) continue; const da = a * clamp(dp * 2) * (d === 7 ? 1 : 1 - 0.55 * focus);
    const op7 = d === 7 ? Math.max(back(P(t, tO, 0.4)) * (1 - eio(P(t, L0(7) + 0.3, 0.4))), eo(P(t, tC - 0.1, 0.35)) * (1 - eio(P(t, L0(10) - 0.35, 0.3)))) : 0;
    const shake = d === 7 ? Math.sin(t * 60) * 0.025 * imp(t, tC, 0.7) : 0, sc = dp * (1 + 0.12 * op7);
    const clashOn = d === 7 && t >= tC && t < tCh + 0.3, chainOn = d === 7 && t >= tCh;
    withT(b.cx, b.cy, sc, sc, shake, () => {
      if (op7 > 0.01) halo(0, 0, 300, clashOn ? "rgba(232,86,108,0.35)" : "rgba(31,181,181,0.35)", da * clamp(op7));
      fillRR(-DW / 2, -DH / 2, DW, DH, 20, d === 7 && op7 > 0.01 ? (clashOn ? "#fff5f6" : "#f2fbfa") : "#f6f9fb", da, op7 > 0.01 ? 18 : 4);
      strokeRR(-DW / 2, -DH / 2, DW, DH, 20, op7 > 0.01 ? (clashOn ? C.red : C.teal) : C.line, op7 > 0.01 ? 5 : 3, da);
      fillRR(-50, DH / 2 - 18, 100, 8, 4, hexA(C.navy, 0.25), da); // the handle
      const nb = 1 + 0.25 * imp(t, tn + (d % 5) * 0.06 + (d >= 5 ? 0.3 : 0), 0.45) + 0.3 * (r1.tArr && d === 7 ? imp(t, r1.tArr, 0.5) : 0) + 0.3 * (d === 3 ? imp(t, r2.tArr, 0.5) : 0);
      withT(DW / 2 - 42, 0, nb, nb, 0, () => { circle(0, 0, 30, C.navy, da); T(String(d), 0, 3, { size: 36, fam: "mono", color: "#fff", a: da }); });
      const tx = b.tx - b.cx; // tag centre, relative
      if (d === 3 && t >= r2.tArr) { const k = pop(t, r2.tArr, 0.4); withT(tx, 0, k, k, 0, () => pill(0, 0, 150, 64, "أحمد", { a: da, size: 34, bg: C.tealSoft, bd: C.teal })); }
      if (d === 7 && t >= r1.tArr) {
        const k = pop(t, r1.tArr, 0.4), found = win(t, tO, L0(7) + 0.3, 0.2), sep = eio(P(t, tCh, 0.55));
        const sx = lerp(0, 78, sep) * (t >= tC ? 1 : 0), w = lerp(150, 122, sep * (t >= tC ? 1 : 0));
        const sCol = clashOn ? C.red : C.teal; withT(tx + sx, 0, k, k, 0, () => pill(0, 0, w + 28 * found, 64, found > 0.5 ? "سارة ✓" : "سارة", { a: da, size: 34, bg: found > 0.5 ? C.teal : C.tealSoft, bd: sCol, col: found > 0.5 ? "#fff" : C.navy }));
        if (t >= tC) { const j = clashOn && !chainOn ? 1 : 1 - sep, jx = Math.sin(t * 40) * 5 * imp(t, tC, 0.9);
          withT(tx + lerp(14, -78, sep) + jx, lerp(-14, 0, sep), 1, 1, lerp(-0.08, 0, sep), () => pill(0, 0, w, 64, "خالد", { a: da, size: 34, bg: chainOn ? C.tealSoft : "#ffffff", bd: chainOn && sep > 0.5 ? C.teal : C.red }));
          if (sep > 0) { seg(tx - 18, 0, tx + 18, 0, C.teal, 6, da * sep); const lk = pop(t, tCh + 0.35, 0.4); withT(tx, 0, lk, lk, 0, () => { circle(0, 0, 22, "#ffffff", da, 6); T("🔗", 0, 2, { size: 28, a: da }); }); } }
      }
    });
    if (d === 7 && t >= tC) { sparkle(b.cx, b.cy, tC, { n: 28, r: 260 }); const r = imp(t, tC, 0.6); ring(b.cx, b.cy, 50 + 220 * (1 - r), hexA(C.red, 0.6), 8 * r + 1, a * r); const bk = pop(t, tC, 0.35) * (1 - P(t, tC + 1.1, 0.3)); withT(b.x0 + 40, b.y0 - 4, bk, bk, 0, () => T("💥", 0, 0, { size: 70, a: a * clamp(bk * 2) })); }
    if (d === 7 && t >= tO && t < L0(7) + 0.3) sparkle(b.cx, b.cy, tO + 0.1, { n: 30, r: 280 });
  }
  // the beam: from the machine's output straight into drawer 7 (no other drawer is looked at)
  const bu = eio(P(t, tBeam(), 0.3)), bo = 1 - P(t, L0(7) + 0.1, 0.35), b7 = dBox(7); if (bu > 0 && bo > 0) { const x = lerp(MCX, b7.cx, bu), y = lerp(OUTY + 36, b7.y0, bu); seg(MCX, OUTY + 36, x, y, hexA(C.teal, 0.85), 12, a * bo); halo(x, y, 70, "rgba(31,181,181,0.5)", a * bo); }
}
// ---------- the strip under the cabinet (right of the host): hash("name") = n, «direct», the comparison panel, collision, chain
const SY = 1480, SXc = 650;
function hashChip(t, t0, t1, name, n, clash) { const k = pop(t, t0, 0.45) * (1 - P(t, t1, 0.25)); if (k <= 0) return;
  const p1 = 'hash("', p3 = `") = ${n}`, w1 = measure(p1, 42, 900, "mono"), w2 = measure(name, 42), w3 = measure(p3, 42, 900, "mono"), tot = w1 + w2 + w3 + 8, W2 = tot + 90;
  withT(SXc, SY, k, k, 0, () => { fillRR(-W2 / 2, -48, W2, 96, 48, "#ffffff", clamp(k * 2), 14); strokeRR(-W2 / 2, -48, W2, 96, 48, clash ? C.red : C.line, 4, clamp(k * 2)); let x = -tot / 2;
    T(p1, x + w1 / 2, 3, { size: 42, fam: "mono", color: C.teal2, a: clamp(k * 2) }); x += w1 + 4; T(name, x + w2 / 2, 0, { size: 42, color: C.gold, a: clamp(k * 2) }); x += w2 + 4; T(p3, x + w3 / 2, 3, { size: 42, fam: "mono", color: clash ? C.red : C.navy, a: clamp(k * 2) }); }); }
function chip(t, t0, t1, w, bg, s, col, sz = 42, border) { const k = pop(t, t0, 0.45) * (1 - P(t, t1, 0.25)); if (k <= 0) return; withT(SXc, SY, k, k, 0, () => { fillRR(-w / 2, -48, w, 96, 48, bg, clamp(k * 2), 12); if (border) strokeRR(-w / 2, -48, w, 96, 48, border, 4, clamp(k * 2)); T(s, 0, 4, { size: sz, color: col, a: clamp(k * 2) }); }); }
function strip(t, a) { if (a <= 0) return; const [r1, r2, r3, r4] = R();
  hashChip(t, r1.tLand + 0.15, r2.tIn - 0.1, "سارة", 7); hashChip(t, r2.tLand + 0.1, L0(6) - 0.15, "أحمد", 3);
  hashChip(t, r3.tLand + 0.1, tOpen() - 0.05, "سارة", 7); chip(t, tOpen() + 0.1, L0(7) - 0.15, 560, C.teal, "⚡ مباشرة… بدون بحث", "#fff");
  // one step, whatever the size: the names grow 10 -> a billion, one-by-one grows with them, the hash stays 1
  const ca = pop(t, L0(7) - 0.1, 0.45) * (1 - P(t, L0(8) - 0.2, 0.25)); if (ca > 0) { const u = P(t, AT(7, "عشرة") - 0.15, Math.max(0.6, AT(7, "مليار") - AT(7, "عشرة") + 0.1)), N = Math.pow(10, 1 + 8 * eio(u));
    withT(SXc, SY + 18, ca, ca, 0, () => { const q = clamp(ca * 2); fillRR(-320, -100, 640, 200, 36, "#ffffff", q, 18); strokeRR(-320, -100, 640, 200, 36, C.line, 3, q); seg(-290, 0, 290, 0, C.line, 3, q);
      T("🐢 واحد واحد", 295, -50, { size: 36, color: C.red, align: "right", a: q }); T(fmt(N), -295, -48, { size: 42, fam: "mono", color: C.red, align: "left", a: q });
      const ph = 1 + 0.15 * Math.abs(Math.sin(t * 6)) * (u > 0 && u < 1 ? 1 : 0); T("⚡ Hash Table", 295, 50, { size: 36, color: C.teal, align: "right", a: q }); withT(-280, 52, ph, ph, 0, () => T("1", 0, 0, { size: 52, fam: "mono", color: C.teal, a: q })); }); }
  hashChip(t, r4.tLand + 0.1, AT(8, "تصادم") - 0.15, "خالد", "7 😬", 1); chip(t, AT(8, "تصادم") - 0.1, L0(9) - 0.15, 420, C.red, "💥 تصادم", "#fff", 46);
  chip(t, AT(9, "سلسلة", "سلسله") - 0.15, L0(10) - 0.3, 600, C.tealSoft, "🔗 الاتنين بالدرج 7", C.teal, 42, C.teal); }
SCENES.table = (t) => { const a = tA(t); if (a <= 0) return; cabinet(t, a); machine(t, a); strip(t, a); };

// ---------- code (line 10): Python's dict and JavaScript's Map typed in, both answering in one step
const CODE = [
  { y: 540, h: 330, head: ["Python", " · dict"], lines: ['>>> ages = {"sara": 7}', '>>> ages["sara"]', "7  ⚡"], key: "Python" },
  { y: 930, h: 330, head: ["JavaScript", " · Map"], lines: ["const m = new Map();", 'm.set("sara", 7);', 'm.get("sara"); // 7 ⚡'], key: "Map" },
];
function codeLine(s, x, y, n, a) { // tiny highlighter: strings gold, comments grey, keywords teal, prompt grey
  const re = /("[^"]*"|\/\/.*$|>>>|\b(?:const|new)\b|\b\d+\b)/g; let out = [], last = 0, m; while ((m = re.exec(s))) { if (m.index > last) out.push([s.slice(last, m.index), "#e8f1f8"]); const w = m[0]; out.push([w, w[0] === '"' ? "#f6c76a" : w.startsWith("//") ? "#7f97b5" : w === ">>>" ? "#7f97b5" : /\d/.test(w) ? "#ff9fb0" : "#5fe0d8"]); last = m.index + w.length; } if (last < s.length) out.push([s.slice(last), "#e8f1f8"]);
  let cx = x, left = n; for (const [p, col] of out) { if (left <= 0) break; const q = p.slice(0, left); left -= p.length; T(q, cx, y, { size: 40, fam: "mono", color: col, align: "left", a }); cx += measure(q, 40, 900, "mono"); } return cx; }
SCENES.code = (t) => {
  const s0 = L0(10) - 0.25, s1 = SCN.teaser.t0 - 0.15; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const starts = [L0(10) + 0.1, AT(10, "Map") - 0.35], ends = [AT(10, "Python") + 0.3, L1(10) + 0.1];
  CODE.forEach((c, i) => { const e = pop(t, starts[i] - 0.25, 0.5); if (e <= 0) return; const q = a * clamp(e * 2);
    withT(540, c.y + c.h / 2, e, e, 0, () => { const y0 = -c.h / 2; fillRR(-450, y0, 900, c.h, 32, C.navy, q, 26); ctx.save(); rr(-450, y0, 900, c.h, 32); ctx.clip(); fillRR(-450, y0, 900, 72, 0, C.card2, q); ctx.restore();
      ["#ff6b6b", "#ffd166", "#06d6a0"].forEach((col, j) => circle(-410 + j * 34, y0 + 36, 10, col, q));
      const hw = measure(c.head[0], 34, 900, "mono") + measure(c.head[1], 34, 900, "mono"); T(c.head[0], 420 - hw, y0 + 38, { size: 34, fam: "mono", color: "#ffffff", align: "left", a: q }); T(c.head[1], 420 - measure(c.head[1], 34, 900, "mono"), y0 + 38, { size: 34, fam: "mono", color: C.teal, align: "left", a: q * clamp(P(t, AT(10, i ? "Map" : "dict") - 0.1, 0.3)) });
      const tot = c.lines.reduce((p, l) => p + l.length, 0); let n = Math.floor(tot * P(t, starts[i], ends[i] - starts[i])), cy = y0 + 125;
      c.lines.forEach((l, j) => { const k = Math.min(n, l.length); const isOut = i === 0 && j === 2; const lx = codeLine(l, -410, cy, k, q * (isOut ? 1 : 1)); if (k > 0 && k < l.length || (k === l.length && n === l.length && j === c.lines.length - 1 && t < ends[i] + 0.6)) fillRR(lx + 4, cy - 24, 20, 46, 4, C.teal, q * (Math.sin(t * 16) > 0 ? 1 : 0.2)); n -= l.length; cy += 70; });
      const done = pop(t, ends[i] - 0.05, 0.4); if (done > 0) withT(330, c.h / 2 - 60, done, done, 0, () => { circle(0, 0, 34, C.teal, q * clamp(done * 2), 10); T("✓", 0, 2, { size: 40, color: "#fff", a: q * clamp(done * 2) }); }); }); });
  const ok = pop(t, AT(10, "Python") + 0.5, 0.45); if (ok > 0) withT(640, 1370, ok, ok, 0, () => { fillRR(-260, -48, 520, 96, 48, C.tealSoft, a * clamp(ok * 2), 12); strokeRR(-260, -48, 520, 96, 48, C.teal, 4, a * clamp(ok * 2)); numLabel("O(1)", "⚡ بالمتوسط", 0, 0, { ns: 44, ls: 40, nc: C.teal, lc: C.teal, a: a * clamp(ok * 2) }); });
};
// ---------- teaser: "?" -> «في الريل القادم» -> follow card
SCENES.teaser = (t) => {
  const XO = 1 - eio(P(t, -0.2 + AT(11, "تابع") - 0.25, 0.35));
  const s0 = SCN.teaser.t0; if (t < s0 - 0.1) return; const e = eo(P(t, s0, 0.5)); KR("wink", 540, 1720 + (1 - e) * 600, 700, { bob: 0.6 });
  const rv = AT(11, "Reel"), q = pop(t, s0 + 0.05, 0.45), wob = Math.sin(t * 9) * 0.06 * win(t, s0 + 0.4, rv, 0.15);
  for (let k = 0; k < 2; k++) { const u = ((t - s0) * 1.3 + k / 2) % 1; ring(540, 680 - 140 * (1 - XO), 130 + u * 110, hexA(C.teal, 0.5), 6 * (1 - u), (1 - u) * clamp(q) * XO); }
  withT(540, 680 - 140 * (1 - XO), q * XO, q * XO, wob, () => { circle(0, 0, 130, C.navy, clamp(q * 2), 30); T("؟", 0, 12, { size: 170, color: "#fff", a: clamp(q * 2) }); });
  const p = pop(t, rv + 0.1, 0.5); withT(540, 900 - 160 * (1 - XO), p * XO, p * XO, 0, () => T("في الريل القادم 👀", 0, 0, { size: 84, color: C.teal, a: clamp(p * 2) * XO }));
  followOutro(t, 11);
};
// ---------- host on the left, under the cabinet
const HOSTX = 170, HOSTY = 1780, HOSTH = 400;
function hostPose(t) { const [, , , r4] = R(), tO = tOpen();
  const seq = [[SCN.table.t0 + 0.1, "walking"], [SCN.table.t0 + 1.8, "front"], [L0(4), "thinking"], [L0(5), "presenting"], [L0(6), "studying"], [tO, "celebrating"], [tO + 1.3, "happy"], [L0(8), "surprised"], [r4.tArr, "sad"], [tChain(), "idea"], [L0(10), "working"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.table.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "answer", "table", "code", "teaser", "khwarizmo"];

window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v }), rs = R(), [r1, r2, r3, r4] = rs;
  ev(0.02, "hit"); for (let i = 0; i < 12; i++) ev(0.1 + (i / 12) * (tHit() - 0.4) * Math.sqrt(i / 12), "tick", i % 7); ev(tHit() - 0.2, "swish", 2); ev(tHit(), "found", 9);
  { const s0 = L0(1) + 0.15, sd = Math.max(1, L1(1) - 0.25 - s0); for (let n = 1; n <= 21; n++) ev(s0 + sd * Math.pow(n / 21, 1 / 1.6), "tick", n % 7); ev(L1(1) - 0.2, "no", 1); }
  const tc = AT(2, "جدول") - 0.1; ev(tc - 0.05, "flip", 1); ev(tc + 0.05, "found", 9); for (let i = 0; i < 10; i++) ev(AT(2, "Hash") - 0.15 + i * 0.055, "tick", i % 7); ev(AT(2, "Table") + 0.1, "pop");
  ev(L0(3) - 0.1, "card"); for (let d = 0; d < 10; d++) ev(AT(3, "عشرة") - 0.3 + d * 0.09, "tick", d % 7); ev(AT(3, "مرقمه", "مرقمة") - 0.1, "pop", 1);
  ev(L0(4) - 0.15, "card", 1); rs.forEach((r, i) => { ev(r.show, "pop", i); ev(r.tIn, "swish", 1); const n = Math.max(1, Math.floor((r.tLand - r.tSpin) * 9)); for (let j = 0; j < n; j++) ev(r.tSpin + j / 9, "tick", j % 7); ev(r.tLand, r.clash ? "no" : "pop", 3);
    if (r.tFly) { ev(r.tFly, "swish", 2); ev(r.tArr, r.clash ? "hit" : "drop", 1); } });
  ev(r3.tLand + 0.1, "pop", 2); ev(tBeam(), "swish", 3); ev(tOpen(), "found", 9); ev(tOpen() + 0.05, "rise", 2);
  { const u0 = AT(7, "عشرة") - 0.15, ud = Math.max(0.6, AT(7, "مليار") - AT(7, "عشرة") + 0.1); ev(L0(7) - 0.1, "card"); for (let i = 0; i < 9; i++) ev(u0 + ud * (i / 8), "tick", i % 7); ev(u0 + ud, "pop", 2); }
  ev(r4.tArr + 0.02, "no", 2); ev(AT(8, "تصادم") - 0.1, "pop", 1);
  ev(tChain(), "swish", 2); ev(tChain() + 0.35, "pop", 3); ev(tChain() + 0.4, "found", 4); ev(AT(9, "سلسلة", "سلسله") - 0.15, "pop", 1);
  [L0(10) + 0.1, AT(10, "Map") - 0.35].forEach((s, i) => { ev(s - 0.25, "card", i); const en = i ? L1(10) + 0.1 : AT(10, "Python") + 0.3; for (let x = s; x < en; x += 0.09) ev(x, "flip", 0); ev(en - 0.05, "pop", 2); });
  ev(AT(10, "Python") + 0.5, "found", 4);
  ev(SCN.teaser.t0 + 0.05, "pop"); ev(AT(11, "Reel") + 0.1, "pop", 1); { const tf = AT(11, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(11, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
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
