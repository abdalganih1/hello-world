// Linked List reel (خوارزموسفير #16). Hook: add a name in the middle of a million: the array shifts a million slots, a linked list takes two steps.
// Lines: 0 hook · 1 the name · 2 a train: each wagon holds a value and holds the next · 3 the hold is a pointer ·
// 4 in an array, inserting in the middle shifts everything after it · 5 here: unhook, hook the new wagon: two steps ·
// 6 deleting too: the one before holds the one after · 7 but reaching the 10th means walking wagon by wagon ·
// 8 the phone's photo gallery: previous and next · 9 teaser + follow
// The train runs right-to-left (Arabic reading order): the head on the right.
"use strict";
window.EPISODE = 16; // خوارزموسفير #16
const fmt = (n) => Math.round(n).toLocaleString("en-US");
function line(pts, col, lw, a, dash) { if (a <= 0 || pts.length < 2) return; A(a); ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function pill(x, y, w, h, txt, bg, fg, a, o = {}) { if (a <= 0) return; fillRR(x - w / 2, y - h / 2, w, h, h / 2, bg, a, o.sh || 10); T(txt, x, y + (o.dy || 3), { size: o.size || 40, fam: o.fam, color: fg, a }); }
function popPill(t, t0, x, y, w, h, txt, bg, fg, a, o = {}) { const s = pop(t, t0, 0.45); if (s <= 0) return; withT(x, y, s, s, 0, () => pill(0, 0, w, h, txt, bg, fg, a * clamp(s * 2), o)); }
// a pointer arrow, optionally curved, drawn up to fraction u
function carrow(x1, y1, x2, y2, lift, col, lw, a, u = 1) { if (a <= 0 || u <= 0) return; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - lift, n = 28, pts = [];
  for (let i = 0; i <= Math.round(n * clamp(u)); i++) { const s = i / n; pts.push([(1 - s) * (1 - s) * x1 + 2 * s * (1 - s) * mx + s * s * x2, (1 - s) * (1 - s) * y1 + 2 * s * (1 - s) * my + s * s * y2]); }
  if (pts.length < 2) return; line(pts, col, lw, a); if (u >= 0.97) { const [p, q] = [pts[pts.length - 2], pts[pts.length - 1]], an = Math.atan2(q[1] - p[1], q[0] - p[0]), h = 18;
    poly([[q[0], q[1]], [q[0] - h * Math.cos(an - 0.5), q[1] - h * Math.sin(an - 0.5)], [q[0] - h * Math.cos(an + 0.5), q[1] - h * Math.sin(an + 0.5)]], col, 2, a, true, col); } }
// a wagon (node): value on the right part, the pointer slot on the left part once split
function wagon(x, y, val, col, a, o = {}) { if (a <= 0) return; const sp = o.split || 0, rot = o.rot || 0;
  for (const wx of [-48, 48]) { circle(x + wx, y + 62, 17, C.navy, a); seg(x + wx + 11 * Math.cos(rot), y + 62 + 11 * Math.sin(rot), x + wx - 11 * Math.cos(rot), y + 62 - 11 * Math.sin(rot), "#9fb3c8", 3, a); }
  if (o.glow) halo(x, y, 130, hexA(o.glowCol || C.teal, 0.4), a * o.glow);
  fillRR(x - 85, y - 55, 170, 110, 20, col, a, 10); if (o.ring) strokeRR(x - 91, y - 61, 182, 122, 24, o.ring, 5, a);
  T(String(val), x + 22 * sp, y + 2, { size: 48, fam: "mono", color: "#fff", a });
  if (sp > 0) { seg(x - 30, y - 42, x - 30, y + 42, "#ffffff", 3, a * sp * 0.6); circle(x - 58, y, 10, "#ffffff", a * sp); } }
function track(a) { seg(80, 982, 1000, 982, "#c6d3df", 6, a); for (let x = 100; x < 1000; x += 46) seg(x, 978, x + 20, 992, "#c6d3df", 4, a); }

// ---------- hook: array insert shifts everything (red, counter to a million); the linked list rewires two pointers
const NM = ["أحمد", "ليلى", "عمر", "هند", "…", "زياد", "نور", "كريم", "رنا"], AX = (i) => 960 - i * 100, NX = [880, 680, 480, 280];
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(1) - 0.25, 0.35); if (ha <= 0) return;
  const tS = AT(0, "المصفوفه", "المصفوفة") - 0.1, tF = AT(0, "وهناك") - 0.1, sh = eio(P(t, tS + 0.2, 1.0));
  fillRR(40, 560, 1000, 560, 30, "#ffffff", ha * 0.9, 18); T("📦 مصفوفة · 1,000,000 اسم", 110, 608, { size: 30, color: C.mut, align: "left", a: ha });
  NM.forEach((n, i) => { const moving = i >= 2, x = AX(i) - (moving ? 100 * sh : 0), jit = moving && sh > 0 && sh < 1 ? Math.sin(t * 60 + i) * 3 : 0, red = moving && t >= tS && t < tS + 1.6;
    fillRR(x - 45 + jit, 650, 90, 80, 14, red ? C.redSoft : "#f2f7fa", ha); strokeRR(x - 45 + jit, 650, 90, 80, 14, red ? C.red : C.line, 3, ha); T(n, x + jit, 692, { size: n === "…" ? 34 : 24, color: red ? C.red : C.navy, a: ha }); });
  { const hv = pop(t, 0.5, 0.45), d = eo(P(t, tS + 1.2, 0.4)), y = lerp(570 + Math.sin(t * 4) * 5, 650, d); if (hv > 0) withT(AX(2), y + 40, hv, hv, 0, () => { fillRR(-45, -40, 90, 80, 14, d > 0 ? C.teal : C.gold, ha * clamp(hv * 2), 8); T("سارة", 0, 2, { size: 24, color: "#fff", a: ha * clamp(hv * 2) }); });
    if (d <= 0 && hv > 0) T("⬇", AX(2) + 70, 612, { size: 30, fam: "mono", color: "#d99a1e", a: ha * clamp(hv * 2) }); }
  const r = pop(t, tS, 0.45); if (r > 0) withT(540, 800, r, r, 0, () => { const q = ha * clamp(r * 2); fillRR(-300, -40, 600, 80, 40, C.redSoft, q, 8); strokeRR(-300, -40, 600, 80, 40, hexA(C.red, 0.5), 3, q); T(`🐢 إزاحة: ${fmt(1e6 * eo(P(t, tS + 0.2, 1.2)))}`, 0, 3, { size: 36, color: C.red, a: q }); });
  // the linked list: rewire two pointers
  const la = ha * P(t, tF - 0.3, 0.3); if (la > 0) { seg(80, 870, 1000, 870, C.line, 3, la); T("🔗", 975, 960, { size: 40, a: la });
    const k1 = P(t, tF + 0.6, 0.35), k2 = P(t, tF + 1.1, 0.35), cut = P(t, tF + 0.3, 0.3);
    NX.forEach((x, i) => { fillRR(x - 70, 925, 140, 70, 16, C.navy, la, 6); T(["أحمد", "ليلى", "عمر", "هند"][i], x + 12, 962, { size: 26, color: "#fff", a: la }); circle(x - 52, 960, 7, "#fff", la);
      const nx = i < 3 ? NX[i + 1] + 70 : 150; if (i !== 1) carrow(x - 52, 960, nx, 960, 0, C.teal2, 4, la); else carrow(x - 52, 960, nx, 960, 0, C.red, 4, la * (1 - cut)); });
    T("…", 120, 962, { size: 34, color: C.mut, a: la });
    const np = pop(t, tF + 0.1, 0.45); if (np > 0) withT(580, 1050, np, np, 0, () => { fillRR(-70, -35, 140, 70, 16, C.teal, la * clamp(np * 2), 8); T("سارة", 12, 2, { size: 26, color: "#fff", a: la * clamp(np * 2) }); circle(-52, 0, 7, "#fff", la * clamp(np * 2)); });
    carrow(680 - 52, 975, 580 + 70, 1040, -20, C.teal, 5, la, k1); carrow(580 - 52, 1040, 480 + 70, 975, -20, C.teal, 5, la, k2);
    if (k1 > 0) { circle(650, 1020, 16, C.teal, la * clamp(k1 * 3)); T("1", 650, 1022, { size: 20, fam: "mono", color: "#fff", a: la * clamp(k1 * 3) }); }
    if (k2 > 0) { circle(510, 1020, 16, C.teal, la * clamp(k2 * 3)); T("2", 510, 1022, { size: 20, fam: "mono", color: "#fff", a: la * clamp(k2 * 3) }); }
    popPill(t, tF + 1.5, 800, 1060, 250, 66, "⚡ خطوتين", C.teal, "#fff", la, { size: 34 }); }
  KR(t < tS ? "thinking" : t < tF ? "sad" : "happy", 905, 1800, 310, { a: ha });
};
// ---------- the name card
SCENES.answer = (t) => {
  const s0 = L0(1) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const tc = AT(1, "Linked") - 0.15, k = lerp(0.8, 1, back(P(t, tc, 0.45), 1.5)), q = clamp(P(t, tc, 0.2) * 2);
  withT(540, 780, k * ex, k * ex, 0, () => { fillRR(-400, -125, 800, 250, 54, C.navy, q, 36);
    T("🔗", -300, -12, { size: 84, a: q }); T("Linked List", 70, -14, { size: 66, fam: "mono", color: "#fff", a: q });
    T("القائمة المرتبطة", 70, 66, { size: 38, color: "#9fe8e2", a: q * clamp(P(t, AT(1, "أي"), 0.3)) }); });
  sparkle(540, 780, tc + 0.05, { n: 34, r: 420 });
  popPill(t, AT(1, "المرتبطه", "المرتبطة") - 0.1, 540, 1075, 640, 104, "🚂 كل عربة ماسكة يلي بعدها", C.teal, "#fff", ex, { size: 40 });
};

// ---------- the train (lines 2-3)
const WX = [860, 650, 440, 230], WY = 900, WV = [12, 7, 30, 5], WC = [C.navy, C.teal2, C.teal, "#d99a1e"];
SCENES.train = (t) => {
  const a = P(t, L0(2) - 0.2, 0.3) * (1 - P(t, L0(4) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18); track(a);
  const dx = 900 * (1 - eo(P(t, L0(2) + 0.05, 1.3))), sp = eio(P(t, L0(3) - 0.1, 0.5)), tv = AT(2, "قيمه", "قيمة") - 0.1, th = AT(2, "وتمسك") - 0.1;
  T("🚂", 975 + dx, WY - 10, { size: 74, a });
  WX.forEach((x, i) => { const X = x + dx; wagon(X, WY, WV[i], WC[i], a, { split: sp, rot: -dx / 17, glow: imp(t, tv + i * 0.12, 0.6) });
    // the hold: a coupler (line 2), then a pointer arrow (line 3)
    const nx = i < 3 ? WX[i + 1] + dx + 85 : 120, hg = imp(t, th + i * 0.15, 0.7);
    if (i < 3) { if (sp < 1) { seg(X - 85, WY + 18, nx, WY + 18, C.navy, 8, a * (1 - sp)); circle((X - 85 + nx) / 2, WY + 18, 11 + 6 * hg, hg > 0.05 ? C.gold : C.navy, a * (1 - sp)); }
      carrow(X - 58, WY, nx, WY, 46, C.gold, 5, a * sp, sp); }
    else if (sp > 0) { carrow(X - 58, WY, 130, WY, 30, C.mut, 4, a * sp, sp); T("∅", 112, WY + 4, { size: 34, fam: "mono", color: C.mut, a: a * sp }); } });
  popPill(t, AT(2, "قيمه", "قيمة"), 860, 760, 170, 56, "قيمة 📦", C.navy, "#fff", a * (1 - P(t, L0(3) - 0.2, 0.3)), { size: 28 });
  popPill(t, th + 0.1, 545, 760, 200, 56, "مسكة 🔗", C.gold, "#fff", a * (1 - P(t, L0(3) - 0.2, 0.3)), { size: 28 });
  popPill(t, AT(3, "Pointer") - 0.1, 545, 1110, 320, 84, "Pointer 👉", C.navy, "#fff", a, { size: 44, fam: "mono" });
  popPill(t, L0(3) + 0.4, 860, 770, 150, 52, "head", C.teal2, "#fff", a, { size: 28, fam: "mono" });
};
// ---------- line 4: the array shifts everything after the insert point
const AV = [12, 7, 30, 5, 9, 4], CX = (i) => 880 - i * 125;
SCENES.array = (t) => {
  const a = P(t, L0(4) - 0.2, 0.3) * (1 - P(t, L0(5) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18); T("📦 مصفوفة", 960, 610, { size: 32, color: C.mut, align: "right", a });
  const ts = AT(4, "نزيح") - 0.15, sTime = (k) => ts + (5 - k) * 0.32, td = sTime(2) + 0.45;
  for (let i = 0; i < 7; i++) { strokeRR(CX(i) - 55, 725, 110, 110, 16, C.line, 3, a); T(String(i), CX(i), 870, { size: 26, fam: "mono", color: C.mut, a }); }
  let n = 0; AV.forEach((v, k) => { let x = CX(k), red = 0; if (k >= 2) { const u = eio(P(t, sTime(k), 0.28)); x = lerp(CX(k), CX(k + 1), u); red = win(t, sTime(k) - 0.05, sTime(k) + 0.4, 0.08); if (t >= sTime(k) + 0.14) n++; }
    fillRR(x - 50, 730, 100, 100, 14, red > 0.05 ? C.red : C.teal2, a, 6); T(String(v), x, 782, { size: 42, fam: "mono", color: "#fff", a }); if (red > 0.3) T("⬅", x - 70, 782, { size: 30, fam: "mono", color: C.red, a: a * red }); });
  // the new one waits above, then drops in
  const nw = pop(t, AT(4, "لإضافة") - 0.1, 0.45); if (nw > 0) { const d = eo(P(t, td, 0.35)), y = lerp(640, 780, d) + (d < 1 ? Math.sin(t * 5) * 6 : 0);
    withT(CX(2), y, nw, nw, 0, () => { fillRR(-50, -50, 100, 100, 14, C.gold, a * clamp(nw * 2), 8); T("20", 0, 2, { size: 42, fam: "mono", color: "#fff", a: a * clamp(nw * 2) }); }); }
  const r = pop(t, ts, 0.45); if (r > 0) withT(540, 975, r, r, 0, () => { const q = a * clamp(r * 2); fillRR(-260, -42, 520, 84, 42, C.redSoft, q, 8); strokeRR(-260, -42, 520, 84, 42, hexA(C.red, 0.5), 3, q); T(`🐢 إزاحات: ${n}`, 0, 3, { size: 38, color: C.red, a: q }); });
  const m = pop(t, td + 0.5, 0.45); if (m > 0) T("ولمليون عنصر؟ مليون إزاحة 😵", 560, 1080, { size: 34, color: C.red, a: a * clamp(m * 2) });
};
// ---------- lines 5-7: insert by rewiring, delete by rewiring, but access means walking
const NWX = 545, NWY = 735;
SCENES.train2 = (t) => {
  const a = P(t, L0(5) - 0.2, 0.3) * (1 - P(t, L0(8) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18); track(a); T("🚂", 975, WY - 10, { size: 74, a });
  const tU = AT(5, "نفك") - 0.1, tL = AT(5, "ونربط") - 0.1, tD = AT(6, "نجعل") - 0.1, k1 = P(t, tL, 0.4), k2 = P(t, tL + 0.6, 0.4), gone = eio(P(t, tD, 0.6)), k3 = P(t, tD + 0.5, 0.4);
  // wagons (30 is deleted in line 6)
  WX.forEach((x, i) => { if (i === 2) { const y = WY + 160 * gone, al = a * (1 - gone); wagon(x, y, WV[i], gone > 0.02 ? C.red : WC[i], al, { split: 1 }); if (gone > 0.05 && gone < 1) T("🗑️", x, y - 90, { size: 48, a: al }); return; }
    wagon(x, WY, WV[i], WC[i], a, { split: 1 }); });
  // the new wagon, hovering above
  const nw = pop(t, L0(5) - 0.05, 0.45); if (nw > 0) withT(NWX, NWY + (k2 < 1 ? Math.sin(t * 4) * 5 : 0), nw, nw, 0, () => wagon(0, 0, 20, C.gold, a * clamp(nw * 2), { split: 1, glow: imp(t, tL + 1.1, 0.6), glowCol: C.gold }));
  // pointers
  carrow(WX[0] - 58, WY, WX[1] + 85, WY, 46, C.gold, 5, a);
  const cut = P(t, tU, 0.35); carrow(WX[1] - 58, WY, WX[2] + 85, WY, 46, cut > 0 ? C.red : C.gold, 5, a * (1 - P(t, tU + 0.35, 0.3)));
  if (cut > 0 && t < tU + 0.8) T("🔓", (WX[1] + WX[2]) / 2, WY - 70, { size: 44, a: a * win(t, tU, tU + 0.8, 0.15) });
  carrow(WX[1] - 58, WY, NWX + 85, NWY + 10, 10, C.teal, 6, a, k1);
  carrow(NWX - 58, NWY, WX[2] + 85, WY - 10, 10, C.teal, 6, a * (1 - k3), k2);
  carrow(WX[2] - 58, WY, WX[3] + 85, WY, 46, C.gold, 5, a * (1 - gone));
  carrow(NWX - 58, NWY, WX[3] + 85, WY - 10, 60, C.teal, 6, a, k3);
  carrow(WX[3] - 58, WY, 130, WY, 30, C.mut, 4, a); T("∅", 112, WY + 4, { size: 34, fam: "mono", color: C.mut, a });
  const badge = (x, y, s, u) => { if (u <= 0) return; circle(x, y, 20, C.teal, a * clamp(u * 3), 6); T(s, x, y + 2, { size: 24, fam: "mono", color: "#fff", a: a * clamp(u * 3) }); };
  if (t < tD) { badge(640, 800, "1", k1); badge(450, 800, "2", k2); }
  const ex7 = 1 - P(t, L0(7) - 0.2, 0.3);
  popPill(t, AT(5, "خطوتان") - 0.1, 540, 1110, 470, 84, "⚡ خطوتين · بلا إزاحة", C.teal, "#fff", a * (1 - P(t, L0(6) - 0.2, 0.3)), { size: 38 });
  popPill(t, tD + 0.9, 540, 1110, 380, 84, "🗑️ مؤشر واحد بس", C.navy, "#fff", a * ex7, { size: 38 });
  // line 7: walking from the head
  if (t >= L0(7)) { const ord = [[WX[0], WY], [WX[1], WY], [NWX, NWY], [WX[3], WY]], t0 = L0(7) + 0.3; let k = 0; ord.forEach((_, j) => { if (t >= t0 + j * 0.55) k = j; });
    const u = eio(P(t, t0 + k * 0.55, 0.3)), from = ord[Math.max(0, k - 1)], to = ord[k], x = k ? lerp(from[0], to[0], u) : to[0], y = k ? lerp(from[1], to[1], u) - Math.sin(u * Math.PI) * 50 : to[1];
    ring(x, y, 100, C.red, 6, a); T("🔍", x + 60, y - 85, { size: 46, a }); popPill(t, t0, 860, 610, 210, 56, `🚶 خطوة ${k + 1}`, C.red, "#fff", a, { size: 28 });
    const p1 = pop(t, AT(7, "تمشي") - 0.1, 0.45); if (p1 > 0) withT(560, 1110, p1, p1, 0, () => pill(0, 0, 560, 80, "🔗 للعاشرة: 10 خطوات 🚶", C.red, "#fff", a * clamp(p1 * 2), { size: 36 }));
    const p2 = pop(t, AT(7, "تمشي") + 0.5, 0.45); if (p2 > 0) withT(560, 1215, p2, p2, 0, () => pill(0, 0, 560, 80, "📦 المصفوفة: قفزة وحدة ⚡", C.teal, "#fff", a * clamp(p2 * 2), { size: 36 })); }
};
// ---------- line 8: the photo gallery, previous / next (a doubly linked list)
const PH = ["🏞️", "🌅", "🏙️"];
SCENES.uses = (t) => {
  const s0 = L0(8) - 0.25, s1 = SCN.teaser.t0 - 0.15; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const tp = AT(8, "السابقه", "السابقة") - 0.1, tn = AT(8, "والتاليه", "والتالية") - 0.1, idx = t < tp ? 1 : t < tn ? 0 : 2;
  const e1 = pop(t, L0(8) - 0.1, 0.5); if (e1 > 0) withT(540, 840, e1, e1, 0, () => { const q = a * clamp(e1 * 2); fillRR(-230, -280, 460, 560, 50, C.navy, q, 24); fillRR(-205, -245, 410, 390, 26, "#eaf3f8", q);
    const sl = t < tp ? 0 : t < tn ? 1 - eo(P(t, tp, 0.4)) : -(1 - eo(P(t, tn, 0.4)));
    withT(0, -50, 1, 1, 0, () => { T(PH[idx], 410 * sl * -1 * 0, 0, { size: 200, a: q }); });
    T(`${idx + 1} / 3`, 0, 115, { size: 26, fam: "mono", color: C.mut, a: q });
    const bp = win(t, tp, tp + 0.35, 0.08), bn = win(t, tn, tn + 0.35, 0.08);
    withT(-110, 215, 1 - 0.15 * bp, 1 - 0.15 * bp, 0, () => { circle(0, 0, 40, bp > 0.3 ? C.teal : C.card2, q); T("⬅️", 0, 2, { size: 36, a: q }); });
    withT(110, 215, 1 - 0.15 * bn, 1 - 0.15 * bn, 0, () => { circle(0, 0, 40, bn > 0.3 ? C.teal : C.card2, q); T("➡️", 0, 2, { size: 36, a: q }); }); });
  // the gallery as a doubly linked chain
  const ch = P(t, L0(8) + 0.3, 0.4); if (ch > 0) { const q = a * ch, xs = [760, 540, 320];
    xs.forEach((x, i) => { fillRR(x - 60, 1170, 120, 100, 18, i === idx ? C.teal : "#ffffff", q, 6); strokeRR(x - 60, 1170, 120, 100, 18, i === idx ? C.teal : C.line, 3, q); T(PH[i], x, 1222, { size: 56, a: q }); });
    for (let i = 0; i < 2; i++) { carrow(xs[i] - 64, 1205, xs[i + 1] + 64, 1205, 0, C.teal2, 4, q); carrow(xs[i + 1] + 64, 1240, xs[i] - 64, 1240, 0, C.gold, 4, q); } }
  popPill(t, L0(8) + 1.3, 560, 1345, 560, 72, "⇄ كل صورة ماسكة يلي قبلها وبعدها", C.navy, "#fff", a, { size: 30 });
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
function hostPose(t) { const c5 = AT(5, "خطوتان") - 0.1;
  const seq = [[SCN.train.t0 + 0.1, "walking"], [SCN.train.t0 + 1.8, "front"], [L0(3), "presenting"], [L0(4), "thinking"], [AT(4, "نزيح") + 0.6, "sad"], [L0(5), "working"], [c5, "celebrating"], [c5 + 1.3, "happy"], [L0(6), "presenting"], [L0(7), "thinking"], [L0(8), "hero"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.train.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const ju = pose === "celebrating" ? P(t, since, 0.62) : 0, exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  if (ju > 0 && ju < 1) { y -= Math.sin(ju * Math.PI) * 80; sy *= 1 + 0.05 * Math.sin(ju * Math.PI); }
  KR(pose, x, y, pose === "celebrating" || pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0, shadow: ju > 0 && ju < 1 ? 1 - 0.6 * Math.sin(ju * Math.PI) : 1 });
};
SCENES.order = ["hook", "answer", "train", "array", "train2", "uses", "teaser", "khwarizmo"];

window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  const tS = AT(0, "المصفوفه", "المصفوفة") - 0.1, tF = AT(0, "وهناك") - 0.1;
  ev(0.02, "hit"); ev(0.5, "pop", 2); for (let i = 0; i < 9; i++) ev(0.05 + i * 0.06, "tick", i); ev(tS, "no", 0); for (let k = 0; k < 8; k++) ev(tS + 0.2 + k * 0.12, "tick", 8 - k); ev(tS + 1.25, "drop", 1);
  ev(tF - 0.3, "card"); ev(tF + 0.1, "pop", 1); ev(tF + 0.3, "no", 2); ev(tF + 0.6, "swish", 1); ev(tF + 1.1, "swish", 2); ev(tF + 1.5, "found", 5);
  const tc = AT(1, "Linked") - 0.15; ev(tc - 0.05, "flip", 1); ev(tc + 0.05, "found", 9); ev(AT(1, "المرتبطه", "المرتبطة") - 0.1, "pop");
  ev(L0(2) + 0.05, "swish", 3); ev(L0(2) + 1.3, "drop", 2); for (let i = 0; i < 4; i++) { ev(AT(2, "قيمه", "قيمة") - 0.1 + i * 0.12, "tick", i); ev(AT(2, "وتمسك") - 0.1 + i * 0.15, "pop", i); }
  ev(L0(3) - 0.1, "flip", 2); ev(AT(3, "Pointer") - 0.1, "found", 3);
  { const ts = AT(4, "نزيح") - 0.15; ev(AT(4, "لإضافة") - 0.1, "pop", 1); ev(ts, "no", 1); for (let k = 5; k >= 2; k--) ev(ts + (5 - k) * 0.32, "tick", k); ev(ts + 3 * 0.32 + 0.45, "drop", 3); ev(ts + 3 * 0.32 + 0.95, "no", 2); }
  ev(L0(5) - 0.05, "pop", 2); ev(AT(5, "نفك") - 0.1, "no", 1); ev(AT(5, "ونربط") - 0.1, "swish", 1); ev(AT(5, "ونربط") + 0.5, "swish", 2); ev(AT(5, "خطوتان") - 0.1, "found", 5);
  ev(AT(6, "نجعل") - 0.1, "drop", 1); ev(AT(6, "نجعل") + 0.5, "swish", 3); ev(AT(6, "نجعل") + 0.9, "card");
  for (let j = 0; j < 4; j++) ev(L0(7) + 0.3 + j * 0.55, "tick", j); ev(AT(7, "تمشي") - 0.1, "no", 1); ev(AT(7, "تمشي") + 0.5, "pop", 3);
  ev(L0(8) - 0.1, "card"); ev(AT(8, "السابقه", "السابقة") - 0.1, "swish", 1); ev(AT(8, "والتاليه", "والتالية") - 0.1, "swish", 2); ev(AT(8, "والتاليه", "والتالية") + 0.5, "pop", 3);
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
