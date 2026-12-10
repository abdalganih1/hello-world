// Stack & Queue reel (خوارزموسفير #15). Hook: a message deleted by mistake, Ctrl+Z brings it back: how does it remember?
// Lines: 0 hook · 1 the names: Stack and its sibling Queue · 2 a pile of plates: put on top, take from the top ·
// 3 every edit is pushed on top: type, color, delete · 4 Ctrl+Z pops the top: last in, first out (LIFO) ·
// 5 the bakery queue: first come, first out (FIFO) · 6 the printer prints in arrival order ·
// 7 stack: last in leaves first; queue: first in leaves first · 8 browser back button (stack), playlist (queue) · 9 teaser
"use strict";
window.EPISODE = 15; // خوارزموسفير #15
function line(pts, col, lw, a, dash) { if (a <= 0 || pts.length < 2) return; A(a); ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function pill(x, y, w, h, txt, bg, fg, a, o = {}) { if (a <= 0) return; fillRR(x - w / 2, y - h / 2, w, h, h / 2, bg, a, o.sh || 10); if (o.stroke) strokeRR(x - w / 2, y - h / 2, w, h, h / 2, o.stroke, 3, a); T(txt, x, y + (o.dy || 3), { size: o.size || 40, fam: o.fam, color: fg, a }); }
function popPill(t, t0, x, y, w, h, txt, bg, fg, a, o = {}) { const s = pop(t, t0, 0.45); if (s <= 0) return; withT(x, y, s, s, 0, () => pill(0, 0, w, h, txt, bg, fg, a * clamp(s * 2), o)); }
function key(x, y, lab, w, press, a) { if (a <= 0) return; fillRR(x - w / 2, y - 36, w, 84, 18, "#b9c7d6", a); fillRR(x - w / 2, y - 44 + press * 8, w, 80, 18, "#ffffff", a, 6); strokeRR(x - w / 2, y - 44 + press * 8, w, 80, 18, C.line, 3, a); T(lab, x, y - 2 + press * 8, { size: 40, fam: "mono", color: C.navy, a }); }
function card(x, y, w, h, lab, col, a, o = {}) { if (a <= 0) return; fillRR(x - w / 2, y - h / 2, w, h, 20, col, a, o.sh ?? 10); if (o.ring) strokeRR(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12, 24, o.ring, 5, a); T(lab, x, y + 3, { size: o.size || 42, color: "#fff", fam: o.fam, a }); }
function plate(x, y, a) { if (a <= 0) return; fillRR(x - 175, y - 14, 350, 30, 15, "#dfe8f0", a); fillRR(x - 170, y - 20, 340, 30, 15, "#ffffff", a, 6); strokeRR(x - 170, y - 20, 340, 30, 15, C.line, 3, a); seg(x - 110, y - 5, x + 110, y - 5, hexA(C.teal2, 0.35), 3, a); }

// ---------- hook: a message typed, deleted, Ctrl+Z brings it back; the hidden history stack
const MSG = ["صباح", "الخير", "يا", "أستاذ،", "التقرير", "جاهز", "✅"];
SCENES.hook = (t) => {
  const ha = 1 - P(t, L0(1) - 0.25, 0.35); if (ha <= 0) return;
  const tDel = AT(0, "ومسحتها") - 0.1, tKey = AT(0, "تضغط") - 0.3, tPr = AT(0, "Control") - 0.05, tBack = AT(0, "فتعود") - 0.15, tQ = AT(0, "كيف") - 0.1;
  fillRR(90, 560, 900, 330, 40, "#ffffff", ha * 0.95, 20); T("💬 رسالة جديدة", 930, 612, { size: 34, color: C.mut, align: "right", a: ha }); seg(130, 645, 950, 645, C.line, 3, ha);
  let n = Math.min(MSG.length, Math.floor(t / 0.2) + 1); if (t >= tDel) n = Math.max(0, MSG.length - Math.floor((t - tDel) / 0.11)); if (t >= tBack) n = MSG.length;
  const s = MSG.slice(0, n).join(" "), w = s ? measure(s, 50) : 0, glow = imp(t, tBack, 1.0), red = t >= tDel && t < tBack;
  if (glow > 0) halo(920 - w / 2, 740, 380, hexA(C.teal, 0.35), ha * glow);
  if (s) T(s, 925, 742, { size: 50, color: glow > 0.05 ? C.teal : C.navy, align: "right", a: ha });
  if (Math.floor(t * 2.4) % 2 === 0 || red) fillRR(925 - w - 14, 708, 5, 66, 2, red ? C.red : C.teal, ha);
  if (red && n === 0) { const q = ha * P(t, tDel + MSG.length * 0.11, 0.2); T("🗑️ انمسحت!", 540, 830, { size: 40, color: C.red, a: q }); }
  if (t >= tBack) sparkle(600, 740, tBack, { n: 30, r: 380 });
  // the keys
  const kp = pop(t, tKey, 0.45), pr = win(t, tPr, tPr + 0.45, 0.1); if (kp > 0) withT(540, 1000, kp, kp, 0, () => { const q = ha * clamp(kp * 2); key(-140, 0, "Ctrl", 220, pr, q); T("+", 0, 0, { size: 54, fam: "mono", color: C.mut, a: q }); key(130, 0, "Z", 130, pr, q); });
  if (pr > 0.5) ring(540, 1000, 160 + 60 * (1 - imp(t, tPr + 0.1, 0.5)), C.teal, 5, ha * imp(t, tPr + 0.1, 0.5));
  // ...remembered how? a peek at the history stack
  const hq = pop(t, tQ, 0.45); if (hq > 0) withT(450, 1270, hq, hq, 0, () => { const q = ha * clamp(hq * 2); card(0, 50, 340, 76, "✍️ كتابة", C.teal2, q, { size: 34 }); card(0, -36, 340, 76, "🗑️ مسح", C.red, q, { size: 34 });
    withT(205, -36, 1, 1, 0, () => { circle(0, 0, 36, C.navy, q, 8); T("؟", 0, 6, { size: 46, color: "#fff", a: q }); }); });
  KR(t < tDel ? "front" : t < tBack ? "surprised" : t < tQ ? "happy" : "thinking", 905, 1800, 310, { a: ha });
};
// ---------- the names: Stack and Queue
SCENES.answer = (t) => {
  const s0 = L0(1) - 0.15, e = SCN.answer.t1; if (t < s0 || t > e + 0.4) return; const ex = 1 - P(t, e - 0.05, 0.3);
  const t1 = AT(1, "Stack") - 0.15, t2 = AT(1, "Queue") - 0.15, k = lerp(0.8, 1, back(P(t, t1, 0.45), 1.5)), q = clamp(P(t, t1, 0.2) * 2), q2 = clamp(P(t, t2, 0.25) * 2);
  withT(540, 790, k * ex, k * ex, 0, () => { fillRR(-430, -135, 860, 270, 54, C.navy, q, 36); seg(0, -95, 0, 95, hexA("#ffffff", 0.2), 3, q2);
    const bS = 1 + 0.2 * imp(t, t1 + 0.1, 0.5), bQ = 1 + 0.2 * imp(t, t2 + 0.1, 0.5);
    withT(215, -55, bS, bS, 0, () => T("📚", 0, 0, { size: 64, a: q })); T("Stack", 215, 20, { size: 58, fam: "mono", color: "#fff", a: q }); T("المكدّس", 215, 88, { size: 34, color: "#9fe8e2", a: q * clamp(P(t, AT(1, "المكدس"), 0.3)) });
    withT(-215, -55, bQ, bQ, 0, () => T("🚶", 0, 0, { size: 64, a: q2 })); T("Queue", -215, 20, { size: 58, fam: "mono", color: "#fff", a: q2 }); T("الطابور", -215, 88, { size: 34, color: "#9fe8e2", a: q2 * clamp(P(t, AT(1, "الطابور"), 0.3)) }); });
  sparkle(755, 790, t1 + 0.05, { n: 24, r: 300 }); sparkle(325, 790, t2 + 0.05, { n: 24, r: 300 });
  popPill(t, AT(1, "الطابور") + 0.2, 540, 1085, 600, 100, "📚 من فوق  ·  🚶 بالدور", C.teal, "#fff", ex, { size: 42 });
};

// ---------- the stack (lines 2-4): plates, then edits pushed on top, then Ctrl+Z pops the top
const SXc = 640, SB = 1060;
SCENES.stack = (t) => {
  const a = P(t, L0(2) - 0.2, 0.3) * (1 - P(t, L0(5) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18);
  // line 2: plates
  const pa = a * (1 - P(t, AT(3, "كتابة") - 0.35, 0.3)); if (pa > 0) { const tPut = AT(2, "تضع") - 0.15, tTake = AT(2, "وتأخذ") - 0.05;
    for (let k = 0; k < 3; k++) { const s = pop(t, L0(2) + 0.1 + k * 0.12, 0.4); if (s > 0) withT(SXc, SB - k * 40, s, s, 0, () => plate(0, 0, pa)); }
    if (t >= tPut) { const u = eo(P(t, tPut, 0.45)), up = eio(P(t, tTake, 0.5)), y = lerp(600, SB - 120, u) - up * 300; plate(SXc, y, pa * (1 - P(t, tTake + 0.3, 0.3))); if (u >= 1 && up <= 0) ring(SXc, SB - 120, 60 + 80 * (1 - imp(t, tPut + 0.45, 0.4)), C.teal, 4, pa * imp(t, tPut + 0.45, 0.4)); }
    popPill(t, tPut, 280, 760, 200, 70, "push ⬇️", C.teal, "#fff", pa * (1 - P(t, tTake, 0.2)) + 0, { size: 34, fam: "mono" });
    popPill(t, tTake, 280, 760, 200, 70, "pop ⬆️", C.gold, "#fff", pa, { size: 34, fam: "mono" }); }
  // line 3: edits pushed on top
  const ca = a * P(t, L0(3) - 0.1, 0.3); if (ca > 0) { const CS = [["✍️ كتابة", C.teal2, AT(3, "كتابة")], ["🎨 تلوين", C.gold, AT(3, "تلوين")], ["🗑️ مسح", C.red, AT(3, "مسح")]];
    const tz = AT(4, "Control") - 0.05, pz = eio(P(t, tz + 0.2, 0.6)), top = t >= tz + 0.75 ? 1 : 2;
    seg(SXc - 230, SB + 46, SXc + 230, SB + 46, C.line, 5, ca); seg(SXc - 230, SB + 46, SXc - 230, 640, C.line, 5, ca); seg(SXc + 230, SB + 46, SXc + 230, 640, C.line, 5, ca);
    CS.forEach(([lab, col, t0], k) => { if (t < t0 - 0.15) return; const u = eo(P(t, t0 - 0.15, 0.45)); let x = SXc, y = lerp(600, SB - k * 104, u), al = ca;
      if (k === 2 && pz > 0) { x = lerp(SXc, 280, pz); y = lerp(SB - 208, 640, pz) - Math.sin(pz * Math.PI) * 60; al = ca * (1 - P(t, tz + 0.9, 0.35)); }
      const lit = k === top && t >= tz + 0.75 ? 1 : 0; card(x, y, 400, 90, lab, col, al, { ring: lit ? C.teal : null, size: 40 });
      if (u >= 1 && imp(t, t0 + 0.3, 0.4) > 0) ring(SXc, SB - k * 104, 60 + 120 * (1 - imp(t, t0 + 0.3, 0.4)), col, 4, ca * imp(t, t0 + 0.3, 0.4)); });
    if (t < L0(4) - 0.1) { const lp = [AT(3, "كتابة"), AT(3, "تلوين"), AT(3, "مسح")].reduce((m, x) => (t >= x - 0.15 ? x : m), -1); if (lp > 0) { const f = 1 + 0.15 * imp(t, lp - 0.15, 0.4); withT(280, 760, f, f, 0, () => pill(0, 0, 200, 70, "push ⬇️", C.teal, "#fff", ca, { size: 34, fam: "mono" })); } }
    // line 4: Ctrl+Z pops the top
    const kz = pop(t, L0(4) - 0.05, 0.45); if (kz > 0) withT(280, 760, kz, kz, 0, () => { const q = a * clamp(kz * 2), pr = win(t, tz, tz + 0.4, 0.1); key(-40, 0, "Ctrl+Z", 230, pr, q); });
    if (t >= tz + 0.75) { popPill(t, tz + 0.8, 280, 900, 200, 64, "pop ⬆️ ↩️", C.gold, "#fff", a, { size: 30, fam: "mono" }); T("الأعلى هلق", SXc, SB - 104 - 72, { size: 30, color: C.teal, a: a * P(t, tz + 0.8, 0.3) }); }
    const lf = pop(t, AT(4, "آخر") - 0.1, 0.45); if (lf > 0) withT(SXc, 1195, lf, lf, 0, () => { const q = a * clamp(lf * 2); fillRR(-250, -46, 500, 92, 46, C.navy, q, 12); T("LIFO 📚", 0, 3, { size: 46, fam: "mono", color: "#fff", a: q }); T("Last In, First Out", 0, 78, { size: 30, fam: "mono", color: C.mut, a: q }); }); }
};
// ---------- the queue (lines 5-6): the bakery line, then the printer
const QX = (j) => 380 + j * 150, QY = 960, PPL = ["🧑", "👩", "👨", "👵"], QC = [C.teal2, C.gold, C.red, C.teal];
SCENES.queue = (t) => {
  const a = P(t, L0(5) - 0.2, 0.3) * (1 - P(t, L0(7) - 0.3, 0.3)); if (a <= 0) return;
  fillRR(70, 560, 940, 570, 34, "#ffffff", a * 0.9, 18);
  const ba = a * (1 - P(t, L0(6) - 0.2, 0.3)), pa = a * P(t, L0(6) - 0.1, 0.3);
  // the bakery
  if (ba > 0) { fillRR(110, 720, 160, 330, 24, C.navy, ba, 10); T("🥖", 190, 800, { size: 70, a: ba }); T("الفرن", 190, 900, { size: 34, color: "#fff", a: ba }); seg(130, 1000, 250, 1000, C.gold, 6, ba);
    const tOut = AT(5, "يخرج") - 0.2, sh = eio(P(t, tOut + 0.5, 0.5));
    PPL.forEach((e, j) => { const tin = L0(5) + 0.15 + j * 0.3, u = eo(P(t, tin, 0.5)); if (u <= 0) return; let x = lerp(1100, QX(j), u), y = QY, al = ba;
      if (j === 0 && t >= tOut) { const o = eio(P(t, tOut, 0.5)); x = lerp(QX(0), 190, o); y = QY - Math.sin(o * Math.PI) * 40 - 260 * P(t, tOut + 0.6, 0.5); al = ba * (1 - P(t, tOut + 0.7, 0.4)); }
      else if (j > 0) x = lerp(x, QX(j - 1), sh);
      const bob = u < 1 ? Math.abs(Math.sin(u * Math.PI * 3)) * 14 : 0; T(e, x, y - bob, { size: 110, a: al }); circle(x, y - 95 - bob, 24, QC[j], al, 6); T(String(j + 1), x, y - 92 - bob, { size: 28, fam: "mono", color: "#fff", a: al }); });
    if (t >= tOut + 0.5) T("🥖", 190, 680 - 40 * P(t, tOut + 0.5, 0.5), { size: 56, a: ba * (1 - P(t, tOut + 0.8, 0.4)) });
    seg(300, QY + 70, 960, QY + 70, C.line, 4, ba); T("⬅️ الدور", 880, QY + 110, { size: 30, color: C.mut, a: ba }); }
  // the printer
  if (pa > 0) { T("🖨️", 190, 900, { size: 150, a: pa }); const tp = AT(6, "بترتيب") - 0.2;
    for (let j = 0; j < 3; j++) { const tin = L0(6) + 0.1 + j * 0.22, u = eo(P(t, tin, 0.45)); if (u <= 0) continue; const tj = tp + j * 0.6, g = eio(P(t, tj, 0.45));
      let x = lerp(1100, QX(j), u); for (let k = 0; k < j; k++) x = lerp(x, QX(j - k - 1), eio(P(t, tp + k * 0.6 + 0.2, 0.4))); x = lerp(x, 230, g);
      const al = pa * (1 - P(t, tj + 0.35, 0.15)); T("📄", x, QY - 20, { size: 90, a: al }); circle(x, QY - 90, 22, QC[j], al, 6); T(String(j + 1), x, QY - 87, { size: 26, fam: "mono", color: "#fff", a: al });
      // the printed page comes out on top, in order
      const out = P(t, tj + 0.45, 0.4); if (out > 0) { const y = lerp(800, 690 - j * 14, eo(out)); fillRR(140 + j * 6, y - 40, 100, 70, 6, "#ffffff", pa, 6); strokeRR(140 + j * 6, y - 40, 100, 70, 6, C.line, 2, pa); T(String(j + 1), 190 + j * 6, y - 4, { size: 34, fam: "mono", color: QC[j], a: pa }); } } }
  const ff = pop(t, AT(5, "يخرج") + 0.6, 0.45); if (ff > 0) withT(600, 1195, ff, ff, 0, () => { const q = a * clamp(ff * 2); fillRR(-250, -46, 500, 92, 46, C.navy, q, 12); T("FIFO 🚶", 0, 3, { size: 46, fam: "mono", color: "#fff", a: q }); T("First In, First Out", 0, 78, { size: 30, fam: "mono", color: C.mut, a: q }); });
};
// ---------- line 7: side by side: LIFO vs FIFO
SCENES.compare = (t) => {
  const a = P(t, L0(7) - 0.2, 0.3) * (1 - P(t, L0(8) - 0.3, 0.3)); if (a <= 0) return;
  const tS = AT(7, "يخرج") - 0.1, tQ0 = AT(7, "والطابور"), tQ = (tQ0 + L1(7)) / 2 + 0.25, hlS = win(t, L0(7), tQ0, 0.25), hlQ = P(t, tQ0 - 0.1, 0.25);
  const panel = (cx, title, sub, hl) => { fillRR(cx - 220, 560, 440, 570, 34, "#ffffff", a * 0.92, 18); if (hl > 0) strokeRR(cx - 220, 560, 440, 570, 34, C.teal, 6, a * hl);
    T(title, cx, 615, { size: 40, color: C.navy, a }); T(sub, cx, 665, { size: 32, fam: "mono", color: C.teal, a }); };
  panel(785, "📚 المكدّس", "LIFO", hlS); panel(295, "🚶 الطابور", "FIFO", hlQ);
  const CC = [C.teal2, C.gold, C.red];
  for (let k = 0; k < 3; k++) { const t0 = L0(7) + 0.1 + k * 0.22, u = eo(P(t, t0, 0.4)); if (u <= 0) continue;
    // stack: vertical, 3 on top leaves first
    let y = lerp(720, 1050 - k * 108, u), al = a; if (k === 2 && t >= tS) { const o = eio(P(t, tS, 0.5)); y = lerp(1050 - 216, 760, o); al = a * (1 - o); }
    card(785, y, 260, 92, String(k + 1), CC[k], al, { fam: "mono", size: 48 });
    // queue: horizontal, 1 leaves first (front on the left)
    let x = lerp(520, 165 + k * 130, u), qa = a; const sh = eio(P(t, tQ + 0.3, 0.4)); if (k === 0 && t >= tQ) { const o = eio(P(t, tQ, 0.5)); x = lerp(165, 120, o); qa = a * (1 - o); } else if (k > 0) x = lerp(x, 165 + (k - 1) * 130, sh);
    card(x, k === 0 && t >= tQ ? 900 + 180 * eio(P(t, tQ, 0.5)) : 900, 112, 112, String(k + 1), CC[k], qa, { fam: "mono", size: 48 }); }
  const l1 = pop(t, tS + 0.35, 0.4); if (l1 > 0) withT(785, 1190, l1, l1, 0, () => pill(0, 0, 260, 70, "3 طلع أول ⬆️", C.red, "#fff", a * clamp(l1 * 2), { size: 32 }));
  const l2 = pop(t, tQ + 0.35, 0.4); if (l2 > 0) withT(295, 1190, l2, l2, 0, () => pill(0, 0, 260, 70, "1 طلع أول ⬇️", C.teal2, "#fff", a * clamp(l2 * 2), { size: 32 }));
};
// ---------- line 8: browser back button (stack) and a playlist (queue)
const PG = [["🏠 الرئيسية", "example.com"], ["🔎 بحث", "example.com/search"], ["📰 خبر", "example.com/news"]];
SCENES.uses = (t) => {
  const s0 = L0(8) - 0.25, s1 = SCN.teaser.t0 - 0.15; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const tb = AT(8, "الرجوع") + 0.1, tp = AT(8, "قائمه", "قائمة") + 0.1;
  const e1 = pop(t, L0(8) - 0.1, 0.5); if (e1 > 0) withT(540, 760, e1, e1, 0, () => { const q = a * clamp(e1 * 2), back1 = t >= tb + 0.3; fillRR(-440, -190, 880, 380, 40, "#ffffff", q, 24); strokeRR(-440, -190, 880, 380, 40, C.line, 3, q);
    fillRR(-400, -160, 800, 70, 35, "#f2f7fa", q); const pr = win(t, tb, tb + 0.4, 0.1); withT(-355, -125, 1 - 0.15 * pr, 1 - 0.15 * pr, 0, () => { circle(0, 0, 28, pr > 0.3 ? C.teal : C.navy, q, 4); T("←", 0, 2, { size: 34, fam: "mono", color: "#fff", a: q }); });
    T(back1 ? PG[1][1] : PG[2][1], -300, -123, { size: 30, fam: "mono", color: C.mut, align: "left", a: q });
    T("📚 السجل", 380, -50, { size: 30, color: C.mut, align: "right", a: q });
    PG.forEach(([lab], k) => { let y = 140 - k * 70, x = 150, al = q; if (k === 2 && t >= tb + 0.1) { const o = eio(P(t, tb + 0.1, 0.5)); x = lerp(150, -250, o); y -= 40 * Math.sin(o * Math.PI); al = q * (1 - 0.7 * o); }
      card(x, y, 300, 60, lab, [C.teal2, C.navy, C.red][k], al, { size: 30, sh: 4 }); });
    if (t >= tb + 0.4) T("↩️ رجعت!", -250, 60, { size: 34, color: C.teal, a: q * P(t, tb + 0.4, 0.3) }); });
  const e2 = pop(t, AT(8, "والطابور") - 0.15, 0.5); if (e2 > 0) withT(540, 1185, e2, e2, 0, () => { const q = a * clamp(e2 * 2); fillRR(-440, -165, 880, 330, 40, C.navy, q, 24);
    T("▶️ قائمة التشغيل", 390, -122, { size: 34, color: "#fff", align: "right", a: q }); const sh = eio(P(t, tp, 0.6));
    for (let k = 0; k < 4; k++) { let y = -55 + k * 68 - sh * 68, al = q * (k === 3 ? P(t, tp + 0.3, 0.3) : 1); if (k === 0) { al = q * (1 - P(t, tp, 0.4)); }
      if (y > 140) continue; const playing = (k === 0 && sh < 0.5) || (k === 1 && sh >= 0.5);
      fillRR(-400, y - 28, 800, 56, 14, playing ? C.teal : C.card2, al, 0); T(`🎵 أغنية ${k + 1}`, 370, y + 2, { size: 30, color: "#fff", align: "right", a: al }); if (playing) T("▶", -360, y + 2, { size: 30, fam: "mono", color: "#fff", a: al }); } });
  popPill(t, L1(8) - 0.6, 600, 1400, 560, 88, "من فوق 📚 أو بالدور 🚶", C.teal, "#fff", a, { size: 38 });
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
function hostPose(t) { const tz = AT(4, "Control") + 0.7;
  const seq = [[SCN.stack.t0 + 0.1, "walking"], [SCN.stack.t0 + 1.8, "front"], [L0(3), "working"], [L0(4), "presenting"], [tz, "happy"], [L0(5), "thinking"], [AT(5, "يخرج"), "happy"], [L0(6), "studying"], [L0(7), "idea"], [L0(8), "hero"]];
  let c = seq[0]; for (const q of seq) if (t >= q[0]) c = q; return c; }
SCENES.khwarizmo = (t) => {
  const t0 = SCN.stack.t0 + 0.1, t1 = SCN.teaser.t0 - 0.1; if (t < t0 || t > t1 + 0.45) return;
  const [since, pose] = hostPose(t), sw = P(t, since, 0.3); let sx = 1, sy = 1; if (pose !== "walking" && sw < 1) { const b = back(sw, 2.0); sx = lerp(1.08, 1, b); sy = lerp(0.9, 1, b); }
  const exit = eio(P(t, t1, 0.4)), wk = P(t, t0, 1.7), x = lerp(-260, HOSTX, eo(wk)); let y = HOSTY + exit * 900;
  if (pose === "walking" && wk < 1) { const st = Math.abs(Math.sin(wk * Math.PI * 4)); y -= st * 18 * (1 - wk); sy *= 1 - 0.025 * (1 - st); }
  KR(pose, x, y, pose === "walking" ? HOSTH * 0.97 : HOSTH, { sx, sy, rot: 0 });
};
SCENES.order = ["hook", "answer", "stack", "queue", "compare", "uses", "teaser", "khwarizmo"];

window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  const tDel = AT(0, "ومسحتها") - 0.1, tKey = AT(0, "تضغط") - 0.3, tPr = AT(0, "Control") - 0.05, tBack = AT(0, "فتعود") - 0.15, tQ = AT(0, "كيف") - 0.1;
  ev(0.02, "hit"); for (let k = 0; k < MSG.length; k++) ev(k * 0.2 + 0.02, "tick", k); for (let k = 0; k < MSG.length; k++) ev(tDel + k * 0.11, "tick", 9 - k); ev(tDel + MSG.length * 0.11, "no", 1);
  ev(tKey, "pop", 1); ev(tPr, "hit", 1); ev(tBack, "found", 9); ev(tBack + 0.1, "rise", 2); ev(tQ, "card");
  ev(AT(1, "Stack") - 0.2, "flip", 1); ev(AT(1, "Stack") - 0.1, "found", 6); ev(AT(1, "Queue") - 0.1, "found", 4); ev(AT(1, "الطابور") + 0.2, "pop");
  for (let k = 0; k < 3; k++) ev(L0(2) + 0.1 + k * 0.12, "tick", k); ev(AT(2, "تضع") + 0.3, "drop", 1); ev(AT(2, "وتأخذ") - 0.05, "swish", 2);
  [AT(3, "كتابة"), AT(3, "تلوين"), AT(3, "مسح")].forEach((x, i) => { ev(x - 0.15, "swish", i); ev(x + 0.3, "drop", i); });
  { const tz = AT(4, "Control") - 0.05; ev(L0(4) - 0.05, "pop", 2); ev(tz, "hit", 1); ev(tz + 0.2, "swish", 3); ev(tz + 0.8, "pop", 3); ev(AT(4, "آخر") - 0.1, "card"); }
  for (let j = 0; j < 4; j++) ev(L0(5) + 0.15 + j * 0.3, "tick", j); { const to = AT(5, "يخرج") - 0.2; ev(to, "swish", 1); ev(to + 0.5, "found", 3); ev(to + 0.6, "card"); }
  for (let j = 0; j < 3; j++) { ev(L0(6) + 0.1 + j * 0.22, "tick", j + 4); const tj = AT(6, "بترتيب") - 0.2 + j * 0.6; ev(tj, "swish", j); ev(tj + 0.45, "card", j); }
  for (let k = 0; k < 3; k++) ev(L0(7) + 0.1 + k * 0.22, "pop", k); { const tS = AT(7, "يخرج") - 0.1, tQ0 = AT(7, "والطابور"), tq = (tQ0 + L1(7)) / 2 + 0.25; ev(tS, "swish", 1); ev(tS + 0.35, "pop", 3); ev(tq, "swish", 2); ev(tq + 0.35, "pop", 4); }
  ev(L0(8) - 0.1, "card"); ev(AT(8, "الرجوع") + 0.1, "flip", 1); ev(AT(8, "الرجوع") + 0.4, "found", 2); ev(AT(8, "والطابور") - 0.15, "card", 1); ev(AT(8, "قائمه", "قائمة") + 0.1, "swish", 3); ev(L1(8) - 0.6, "pop", 3);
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
