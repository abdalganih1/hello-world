// ---------- drawings
function spy(x, y, s, a, col = "#e9f1f8") { // the incognito mark: a hat and round glasses (light, it sits on dark screens)
  withT(x, y, s, s, 0, () => { fillRR(-70, -62, 140, 52, 18, col, a); fillRR(-110, -16, 220, 22, 11, col, a); fillRR(-70, -30, 140, 12, 4, C.teal, a);
    ring(-40, 42, 28, col, 9, a); ring(40, 42, 28, col, 9, a); seg(-12, 40, 12, 40, col, 7, a); });
}
function browser(x, y, w, h, a, o = {}) { const { dark = 1, title = "" } = o; if (a <= 0) return;
  fillRR(x - w / 2, y - h / 2, w, h, 28, dark ? "#26324a" : "#ffffff", a, 30); fillRR(x - w / 2, y - h / 2, w, 64, 28, dark ? "#1b2538" : "#eef4f8", a); fillRR(x - w / 2, y - h / 2 + 36, w, 28, 0, dark ? "#1b2538" : "#eef4f8", a);
  [C.red, C.gold, C.teal].forEach((c, i) => circle(x - w / 2 + 34 + i * 26, y - h / 2 + 32, 8, c, a)); fillRR(x - w / 2 + 120, y - h / 2 + 16, w - 160, 32, 16, dark ? "#33415c" : "#ffffff", a);
  if (title) T(title, x + 40, y - h / 2 + 33, { size: 22, color: dark ? "#c9d6e6" : C.mut, fam: "mono", a }); }
function records(cx, cy, t, t0, a, n = 60, y0 = null) { // record cards pouring into a bin
  for (let i = 0; i < n; i++) { const u = ((t - t0) * 0.55 + rnd(i * 3 + 1)) % 1, sx = cx + (rnd(i) - 0.5) * 520, x = lerp(sx, cx, eio(u)), y = lerp(y0 ?? cy - 330, cy + 40, u) + Math.sin(u * 9 + i) * 8, s = 1 - 0.6 * u;
    withT(x, y, s, s, (rnd(i + 7) - 0.5) * 1.4 * (1 - u), () => { fillRR(-26, -32, 52, 64, 8, "#ffffff", a * (1 - u * u), 6); strokeRR(-26, -32, 52, 64, 8, C.line, 2, a * (1 - u * u)); for (let k = 0; k < 3; k++) fillRR(-16, -18 + k * 14, 32 - k * 6, 5, 2, hexA(C.teal, 0.6), a * (1 - u * u)); }); }
  withT(cx, cy + 120, 1, 1, 0, () => { fillRR(-130, -70, 260, 160, 26, C.navy, a, 20); fillRR(-150, -90, 300, 34, 14, C.card2, a); for (let k = -1; k <= 1; k++) seg(k * 50, -30, k * 50, 60, "rgba(255,255,255,0.25)", 6, a); });
}
// the seed growing out of خوارزمو's head (the series' mark); grow 0..1; cut 0..1 pulls it out
function sprout(x, y, grow, a, cut = 0, label = "") { if (a <= 0 || grow <= 0) return; const lift = eio(cut) * 260, sw = Math.sin(NOW * 2.4) * 0.08, hgt = 150 * eo(grow);
  withT(x, y - lift, 1, 1, sw + cut * 0.6, () => { fillRR(-46, -8, 92, 22, 11, "#8a6a4a", a); A(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14, -hgt * 0.5, 0, -hgt); ctx.strokeStyle = C.teal; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.stroke();
    [[-1, 0.55, 0.3], [1, 0.75, 0.5], [-1, 0.95, 0.7]].forEach(([d, f, g]) => { const k = eo(P(grow, g, 0.3)); if (k <= 0) return; ctx.save(); ctx.translate(0, -hgt * f); ctx.rotate(d * 0.6); ctx.beginPath(); ctx.ellipse(d * 30 * k, 0, 34 * k, 15 * k, 0, 0, 6.2832); ctx.fillStyle = d < 0 ? C.teal : C.teal2; ctx.fill(); ctx.restore(); });
    if (label) { const p = clamp(P(grow, 0.8, 0.2)); withT(0, -hgt - 70, p, p, 0, () => { fillRR(-150, -46, 300, 92, 46, "#ffffff", a, 16); strokeRR(-150, -46, 300, 92, 46, hexA(C.teal, 0.5), 3, a); T(label, 0, 3, { size: 46, a }); }); } });
}
function watcher(x, y, ic, lab, a, look) { if (a <= 0) return; withT(x, y, 1, 1, 0, () => { fillRR(-130, -110, 260, 220, 40, "#ffffff", a, 20); strokeRR(-130, -110, 260, 220, 40, hexA(C.red, 0.35), 3, a); T(ic, 0, -36, { size: 80, a });
  // an eye that looks toward the laptop
  fillRR(-50, 22, 100, 50, 25, "#ffffff", a); A(a); ctx.beginPath(); ctx.ellipse(0, 47, 46, 22, 0, 0, 6.2832); ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.stroke(); circle(look[0] * 14, 47 + look[1] * 6, 12, C.navy, a); circle(look[0] * 14 + 4, 43 + look[1] * 6, 4, "#fff", a); });
  T(lab, x, y + 150, { size: 34, color: C.navy, a }); }
// مين زرعها براسك؟ #2 · «فضّيها لـ 0% قبل ما تشحنها». Same layout as #1 v2: the table (the lie's claim next to the truth,
// row by row: draining to 0%, charging early, battery memory, the comfortable range), a tally of the lie's claims that fell,
// the rubber-band analogy, who planted it (old nickel batteries really had a memory; the advice outlived them), the rating
// (needle on «كاذبة», stamp «انتهت صلاحيتها»), the next lie + follow.
// Lines: 0 hook · 1 the lie · 2 let's compare · 3 draining · 4 charging early · 5 memory · 6 20-80% · 7 analogy · 8 who · 9 rating · 10 next + follow
"use strict";
window.EPISODE = 2;
window.BADGE_AT = () => L0(1);
const SEED = (pose, x, y, h, a = 1, o = {}) => K(pose, x, y, h, { a, bob: 1.2, ...o });
// ---------- the table
const HY = 548, RY0 = 700, RP = 196, RH = 172;
const COL = { who: { x: 890, w: 270 }, lie: { x: 578, w: 320 }, tru: { x: 226, w: 344 } };
const ROWS = [
  { ic: "🪫", lab: "التفريغ لـ 0%", li: 3, w: "لا", l: "بيقوّيها 💪", s: "بيتعبها ⚠️", sub: "بيعجّل اهتراءها" },
  { ic: "🔌", lab: "الشحن بكير", li: 4, w: "لا", good: true, l: "بيضرّها", s: "ما بيضرّها ✓", sub: "اشحن وقت ما بدك" },
  { ic: "🧠", lab: "ذاكرة البطارية", li: 5, w: "لا", good: true, l: "موجودة", s: "ما إلها وجود", sub: "بطاريات الليثيوم" },
  { ic: "⭐", lab: "الأريح إلها", li: 6, w: "بين", good: true, l: "من 0 لـ 100", s: "بين 20 و80", sub: "بالمية" },
];
const ry = (i) => RY0 + i * RP;
const revealT = (r) => AT(r.li, r.w) - 0.1;
const tableA = (t) => P(t, L0(1) - 0.35, 0.4) * (1 - P(t, L0(7) - 0.3, 0.35));
function pill(x, y, s, col, a, sz = 36) { const w = measure(s, sz) + 56; fillRR(x - w / 2, y - 32, w, 64, 32, col, a, 12); T(s, x, y + 3, { size: sz, color: "#fff", a }); }
function table(t, a) {
  if (a <= 0) return;
  // the frame + column headers
  fillRR(30, HY - 52, 1020, 4 * RP + 112, 40, "#ffffff", a * 0.92, 26);
  const hl = pop(t, L0(1) - 0.1, 0.45), ht = pop(t, L0(2) - 0.1, 0.45);
  T("شو؟", COL.who.x + 6, HY + 4, { size: 40, color: C.navy, a: a * clamp(P(t, L0(1) - 0.2, 0.3)) });
  withT(COL.lie.x, HY, hl, hl, 0, () => pill(0, 0, "✗ الكذبة بتقول", C.red, a * clamp(hl * 2)));
  withT(COL.tru.x, HY, ht, ht, 0, () => pill(0, 0, "✓ الحقيقة", C.teal, a * clamp(ht * 2)));
  ROWS.forEach((r, i) => {
    const y = ry(i), ra = a * clamp(P(t, L0(1) - 0.1 + i * 0.12, 0.3)); if (ra <= 0) return;
    const on = win(t, revealT(r) - 0.2, i < 3 ? revealT(ROWS[i + 1]) - 0.2 : L1(6) + 0.3, 0.2), rv = t >= revealT(r);
    // the row's focus band while its line plays
    if (on > 0) fillRR(42, y - RH / 2 - 8, 996, RH + 16, 30, hexA(C.navy, 0.06), ra * on);
    if (i) seg(70, y - RP / 2, 1010, y - RP / 2, hexA(C.navy, 0.08), 3, ra);
    // who: icon + name
    T(r.ic, COL.who.x + 6, y - 28, { size: 58, a: ra }); T(r.lab, COL.who.x + 6, y + 48, { size: r.lab.length > 9 ? 28 : 34, color: C.navy, a: ra });
    // the lie's cell: «ما بيشوفك 👻» on every row (the claim), filled on «يراك» of line 1
    const lp = pop(t, AT(1, "أفرغها", "الصفر") - 0.15 + i * 0.12, 0.4), la = ra * clamp(lp * 2), X = COL.lie.x, Wl = COL.lie.w;
    withT(X, y, lp, lp, 0, () => { fillRR(-Wl / 2, -RH / 2 + 18, Wl, RH - 36, 26, "#fdf0f2", la); strokeRR(-Wl / 2, -RH / 2 + 18, Wl, RH - 36, 26, hexA(C.red, 0.35), 3, la); T(r.l, 0, 4, { size: 38, color: C.red, a: la }); });
    // the truth's cell: «؟» until its line, then the answer
    const Xt = COL.tru.x, Wt = COL.tru.w;
    if (!rv) { const qa = ra * clamp(P(t, L0(2) + 0.1 + i * 0.1, 0.3)); fillRR(Xt - Wt / 2, y - RH / 2 + 18, Wt, RH - 36, 26, hexA(C.teal, 0.07), qa); T("؟", Xt, y + 8, { size: 64, color: hexA(C.teal, 0.45), a: qa }); }
    else { const p = pop(t, revealT(r), 0.45), ca = ra * clamp(p * 2), col = r.good ? C.teal : C.red;
      withT(Xt, y, p, p, 0, () => { fillRR(-Wt / 2, -RH / 2 + 18, Wt, RH - 36, 26, r.good ? "#e9f7f6" : C.redSoft, ca, 10); strokeRR(-Wt / 2, -RH / 2 + 18, Wt, RH - 36, 26, col, 4, ca);
        T(r.s, 0, -14, { size: 42, color: r.good ? C.teal2 : C.red, a: ca }); T(r.sub, 0, 36, { size: 26, color: C.navy, a: ca * 0.85 }); });
      // verdict on the lie's claim: struck out, or a ✓ where it happens to be true
      const v = P(t, revealT(r) + 0.35, 0.35), vx = X + Wl / 2 - 8, vy = y - RH / 2 + 22;
      if (r.ok) { const k = pop(t, revealT(r) + 0.35, 0.45); withT(vx, vy, k, k, 0, () => { circle(0, 0, 30, C.teal, ra * clamp(k * 2), 8); T("✓", 0, 3, { size: 34, color: "#fff", a: ra * clamp(k * 2) }); });
        T("=", (X - Wl / 2 + Xt + Wt / 2) / 2, y + 4, { size: 50, fam: "mono", color: C.teal, a: ra * v }); }
      else { seg(X - Wl / 2 + 24, y + 4, lerp(X - Wl / 2 + 24, X + Wl / 2 - 24, eio(v)), y + 4, C.red, 8, ra * clamp(v * 3));
        const k = pop(t, revealT(r) + 0.6, 0.4); withT(vx, vy, k, k, 0, () => { circle(0, 0, 30, C.red, ra * clamp(k * 2), 8); T("✗", 0, 3, { size: 34, color: "#fff", a: ra * clamp(k * 2) }); });
        T("≠", (X - Wl / 2 + Xt + Wt / 2) / 2, y + 4, { size: 50, fam: "mono", color: C.red, a: ra * v }); }
    }
  });
  // the tally: how many of the lie's four claims fell
  const seen = ROWS.filter((r) => !r.ok && t >= revealT(r) + 0.35).length, ta = a * P(t, revealT(ROWS[0]) + 0.2, 0.3);
  if (ta > 0) { const bump = ROWS.reduce((m, r) => Math.max(m, imp(t, revealT(r) + 0.35, 0.4)), 0), s = 1 + 0.12 * bump;
    withT(610, 1520, s, s, 0, () => { fillRR(-290, -50, 580, 100, 50, C.red, ta, 20); T(`✗ الكذبة غلطت: ${seen} من 4`, 0, 4, { size: 44, color: "#fff", a: ta }); }); }
}
// ---------- drawings for this episode
function phoneBody(x, y, w, h, a, o = {}) { // a modern phone: navy body, light screen
  fillRR(x - w / 2, y - h / 2, w, h, w * 0.16, C.navy, a, 24); fillRR(x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, w * 0.12, o.screen || "#eef4f8", a); fillRR(x - 34, y - h / 2 + 24, 68, 12, 6, "#26324a", a); }
function battery(x, y, s, lvl, a, col) { // a battery gauge, lvl 0..1
  withT(x, y, s, s, 0, () => { strokeRR(-90, -44, 170, 88, 18, C.navy, 8, a); fillRR(84, -18, 16, 36, 6, C.navy, a); const c = col || (lvl < 0.2 ? C.red : lvl < 0.5 ? C.gold : C.teal);
    if (lvl > 0.01) fillRR(-78, -32, 146 * lvl, 64, 10, c, a); });
}
// ---------- hook: the phone drains to 0%, the plug waits (the habit), then the table takes over
function hookArt(t) { const a = 1 - P(t, L0(1) - 0.35, 0.35); if (a <= 0) return; const p = pop(t, 0.05, 0.5), d = eio(P(t, 0.4, Math.max(1, AT(0, "تشحنها") - 0.6)));
  withT(540, 900, p, p, 0, () => { phoneBody(0, 0, 360, 640, a); const lvl = lerp(1, 0, d); battery(0, -60, 1.1, lvl, a); T(Math.round(lvl * 100) + "%", 0, 80, { size: 76, fam: "mono", color: lvl < 0.2 ? C.red : C.navy, a });
    if (lvl < 0.05) { const bl = 0.5 + 0.5 * Math.sin(t * 10); T("🪫", 0, 200, { size: 80, a: a * bl }); } });
  const pl = eo(P(t, AT(0, "تشحنها") - 0.4, 0.5)); if (pl > 0) withT(lerp(1200, 860, pl), 1240, 1, 1, -0.3, () => T("🔌", 0, 0, { size: 120, a })); }
// ---------- the analogy: a rubber band stretched to its end every time (cracks) vs stretched gently (fine)
function band(x, y, half, a, wear, lab, col) {
  circle(x - half, y, 18, C.navy, a); circle(x + half, y, 18, C.navy, a); const th = lerp(24, 13, Math.min(1, half / 420));
  A(a); ctx.beginPath(); ctx.moveTo(x - half, y - th); ctx.quadraticCurveTo(x, y - th * 0.4, x + half, y - th); ctx.lineTo(x + half, y + th); ctx.quadraticCurveTo(x, y + th * 0.4, x - half, y + th); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  for (let i = 0; i < 6; i++) { if (wear <= i / 6) break; const cx = x - half * 0.7 + i * half * 0.28, w2 = 16 + 8 * rnd(i), up = i % 2 ? -1 : 1, e = y - up * (th + 3), d = up * th * 1.55; poly([[cx - w2, e], [cx - w2 * 0.3, e + d * 0.6], [cx, e + d], [cx + w2 * 0.4, e + d * 0.5], [cx + w2, e]], null, 0, a, true, "#f6e7ea"); }
  T(lab, x, y + 70, { size: 34, color: C.navy, a });
}
SCENES.analogy = (t) => {
  const s0 = L0(7) - 0.25, s1 = L0(8) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  // top: to the end, every time
  const st = eio(P(t, AT(7, "شددتها") - 0.1, 0.6)), sh = st >= 1 ? Math.sin(t * 40) * 3 * win(t, AT(7, "شددتها") + 0.5, AT(7, "أسرع") + 0.8, 0.2) : 0, wear = P(t, AT(7, "تهترئ") - 0.2, 0.9);
  const ta = a * clamp(pop(t, s0 + 0.05, 0.45) * 2);
  fillRR(60, 560, 960, 330, 36, C.redSoft, ta * 0.8, 10); T("كل مرة لآخرها: 0% ↔ 100%", 540, 610, { size: 38, color: C.red, a: ta });
  band(540 + sh, 740, lerp(170, 420, st), ta, wear, "", C.red); if (wear > 0.5) { const k = pop(t, AT(7, "تهترئ") + 0.3, 0.4); withT(540, 840, k, k, 0, () => T("⚠️ بتهترئ أسرع", 0, 0, { size: 40, color: C.red, a: ta * clamp(k * 2) })); }
  // bottom: gently, 20% to 80%
  const ga = a * clamp(pop(t, AT(7, "أسرع") + 0.2, 0.45) * 2), gs = eio(P(t, AT(7, "أسرع") + 0.3, 0.6));
  if (ga > 0) { fillRR(60, 930, 960, 330, 36, "#e9f7f6", ga * 0.9, 10); T("شوي شوي: 20% ↔ 80%", 540, 980, { size: 38, color: C.teal2, a: ga }); band(540, 1110, lerp(170, 280, gs), ga, 0, "", C.teal); T("✓ بتعيش أطول", 540, 1210, { size: 40, color: C.teal, a: ga * P(t, AT(7, "أسرع") + 0.8, 0.3) }); }
};
// ---------- who planted it: the old nickel phone had a real memory; the advice moved to the new phone, the battery changed
function oldPhone(x, y, a) { fillRR(x - 90, y - 210, 180, 420, 26, "#4a5568", a, 18); seg(x + 50, y - 210, x + 50, y - 300, "#4a5568", 14, a); fillRR(x - 66, y - 170, 132, 110, 10, "#a8c69f", a);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) fillRR(x - 60 + c * 44, y - 30 + r * 46, 32, 32, 8, "#2d3748", a); }
SCENES.who = (t) => {
  const s0 = L0(8) - 0.25, s1 = L0(9) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const ox = 790, nx = 290, Y = 860, po = pop(t, AT(8, "بطاريات") - 0.15, 0.5), pm = pop(t, AT(8, "ذاكرة") - 0.1, 0.45), pa = AT(8, "النصيحه", "فبقيت") - 0.1, pn = pop(t, pa - 0.2, 0.5), ch = AT(8, "وتغيرت") - 0.1;
  withT(ox, Y, po, po, 0, () => { oldPhone(0, 0, a * clamp(po * 2)); });
  T("Ni-Cd", ox, Y + 260, { size: 40, fam: "mono", color: C.navy, a: a * clamp(po * 2) }); T("بطاريات زمان 📟", ox, Y + 320, { size: 32, color: C.mut, a: a * clamp(po * 2) });
  withT(ox + 110, Y - 170, pm, pm, 0, () => { circle(0, 0, 50, "#ffffff", a * clamp(pm * 2), 12); T("🧠", 0, 4, { size: 54, a: a * clamp(pm * 2) }); }); T("ذاكرة حقيقية ✓", ox, Y - 330, { size: 34, color: C.teal, a: a * clamp(pm * 2) });
  // the new phone (left)
  withT(nx, Y, pn, pn, 0, () => { phoneBody(0, 0, 230, 430, a * clamp(pn * 2)); battery(0, -10, 0.85, 0.7, a * clamp(pn * 2)); });
  T("Li-ion", nx, Y + 260, { size: 40, fam: "mono", color: C.navy, a: a * clamp(pn * 2) }); T("بطاريات اليوم 📱", nx, Y + 320, { size: 32, color: C.mut, a: a * clamp(pn * 2) });
  const cx2 = pop(t, ch, 0.45); if (cx2 > 0) withT(nx - 110, Y - 170, cx2, cx2, 0, () => { circle(0, 0, 50, "#ffffff", a * clamp(cx2 * 2), 12); T("🧠", 0, 4, { size: 54, a: a * clamp(cx2 * 2) * 0.5 }); seg(-40, 40, 40, -40, C.red, 9, a * clamp(cx2 * 2)); });
  if (cx2 > 0) T("ما في ذاكرة ✗", nx, Y - 330, { size: 34, color: C.red, a: a * clamp(cx2 * 2) });
  // the advice: a sticky note that sticks on the old phone, then flies to the new one
  const sn = pop(t, AT(8, "ذاكرة") + 0.4, 0.4); if (sn > 0) { const fl = eio(P(t, pa, 0.8)), x = lerp(ox, nx, fl), y = lerp(Y - 40, Y - 40, fl) - Math.sin(fl * Math.PI) * 160;
    withT(x, y, sn, sn, -0.08 + 0.16 * fl, () => { fillRR(-130, -50, 260, 100, 10, "#fff3b0", a * clamp(sn * 2), 14); T("فضّيها لـ 0%", 0, 4, { size: 36, color: C.navy, a: a * clamp(sn * 2) }); }); }
  if (t > pa) { const ar = P(t, pa, 0.4); arrow(ox - 130, Y + 120, nx + 140, Y + 120, hexA(C.navy, 0.35), 6, a * ar, 20); }
};
// ---------------------------------------------------------------- the stage: hook art, the table, the seedling
SCENES.stage = (t) => {
  hookArt(t); table(t, tableA(t));
  const ea = 1 - eio(P(t, L0(10) - 0.2, 0.5)); if (ea <= 0) return;
  const pose = t < L0(1) - 0.2 ? "confused" : t < L0(2) - 0.2 ? "board" : t < L0(7) - 0.2 ? "inspect" : t < L0(8) - 0.2 ? "clipboard" : t < L0(9) - 0.2 ? "shrug" : "clipboard";
  const sw = [L0(1), L0(2), L0(7), L0(8), L0(9)].reduce((m, x) => Math.max(m, imp(t, x - 0.2, 0.4)), 0);
  SEED(pose, 150, 1880 - 40 * sw, 380, ea, { sy: 1 + 0.06 * sw });
};
// ---------------------------------------------------------------- the rating (same card as #1): this time the needle stops on «كاذبة»
SCENES.rate = (t) => {
  const s0 = L0(9) - 0.3, s1 = L0(10) - 0.2; if (t < s0 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  fillRR(70, 650, 940, 560, 48, "#ffffff", a * 0.97, 40); strokeRR(70, 650, 940, 560, 48, hexA(C.red, 0.5), 4, a); T("تصنيف الكذبة", 540, 730, { size: 52, color: C.navy, a });
  const X0 = 140, W0 = 800, Y0 = 830; [["كاذبة ✗", C.red], ["تسويقية 📢", C.gold], ["صحيحة ✓", C.teal]].forEach(([s, col], i) => { fillRR(X0 + i * (W0 / 3) + 6, Y0, W0 / 3 - 12, 60, 30, hexA(col, 0.85), a); T(s, X0 + (i + 0.5) * (W0 / 3), Y0 + 100, { size: 34, color: C.navy, a }); });
  const tk = AT(9, "كاذبه", "كاذبة"), u = eio(P(t, L0(9) + 0.2, Math.max(0.6, tk - L0(9) - 0.1))), wob = Math.sin(t * 14) * 30 * (1 - u), nx = lerp(X0 + W0 - 40, X0 + W0 / 6, u) + wob;
  poly([[nx - 22, Y0 - 46], [nx + 22, Y0 - 46], [nx, Y0 - 6]], null, 0, a, true, C.navy); circle(nx, Y0 - 58, 14, C.navy, a);
  const st = AT(9, "انتهت") - 0.05, k = P(t, st, 0.28), sk = imp(t, st + 0.28, 0.4) * Math.sin(t * 60) * 10;
  if (k > 0) withT(540 + sk, 1090, lerp(2.2, 1, eio(k)), lerp(2.2, 1, eio(k)), -0.12, () => { strokeRR(-300, -70, 600, 140, 24, C.red, 11, a * clamp(k * 2)); strokeRR(-286, -56, 572, 112, 16, C.red, 4, a * clamp(k * 2)); T("انتهت صلاحيتها ⌛", 0, 6, { size: 60, color: C.red, a: a * clamp(k * 2) }); });
};
// ---------------------------------------------------------------- the end: the seedling pulls the lie out by its roots, then the follow card
SCENES.outro = (t) => {
  const s0 = L0(10); if (t < s0 - 0.3) return; const e = eo(P(t, s0 - 0.2, 0.5)), tf = AT(10, "تابع") - 0.45, XO = 1 - eio(P(t, tf, 0.35));
  if (XO > 0) { const pull = Math.sin(t * 22) * 6 * (t < tf ? 1 : 0); SEED("uproot", 540 + pull, 1700 + (1 - e) * 600, 760, XO); }
  if (t > tf) SEED("shrug", 540, 1780 + (1 - eo(P(t, tf, 0.5))) * 500, 640, 1);
  followOutro(t, 10);
};
SCENES.order = ["stage", "analogy", "who", "rate", "outro"];
window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); ev(0.05, "pop"); for (let i = 1; i < 6; i++) ev(0.4 + i * 0.6, "tick", i); ev(AT(0, "تشحنها") - 0.4, "swish", 1);
  ev(L0(1) - 0.35, "swish", 0); for (let i = 0; i < 4; i++) ev(AT(1, "أفرغها", "الصفر") - 0.15 + i * 0.12, "card", i);
  ev(L0(2) - 0.1, "pop", 2); ev(L0(2) + 0.1, "swish", 1);
  ROWS.forEach((r, i) => { ev(revealT(r), "pop", i); ev(revealT(r) + 0.35, "no", i); });
  ev(L0(7) - 0.25, "swish", 2); ev(AT(7, "شددتها") - 0.1, "rise", 1); ev(AT(7, "تهترئ") + 0.3, "no", 2); ev(AT(7, "أسرع") + 0.2, "pop", 1); ev(AT(7, "أسرع") + 0.8, "found", 4);
  ev(L0(8) - 0.25, "swish", 3); ev(AT(8, "بطاريات") - 0.15, "pop"); ev(AT(8, "ذاكرة") - 0.1, "pop", 1); ev(AT(8, "ذاكرة") + 0.4, "card", 2); ev(AT(8, "النصيحه", "فبقيت") - 0.1, "swish", 2); ev(AT(8, "وتغيرت") - 0.1, "no", 3);
  ev(L0(9) + 0.2, "swish", 3); ev(AT(9, "انتهت") + 0.23, "hit"); ev(AT(9, "انتهت") + 0.25, "found", 9);
  { const tf = AT(10, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(10, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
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
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, AR, 0, 6.2832); ctx.clip(); const g2 = ctx.createLinearGradient(0, -AR, 0, AR); g2.addColorStop(0, "#e9f7f6"); g2.addColorStop(1, "#cfeef0"); ctx.fillStyle = g2; ctx.fillRect(-AR, -AR, AR * 2, AR * 2);
    const im = IMG.shrug; if (im) { const s = (AR * 2.6) / 560; ctx.drawImage(im, 96, 150, 560, 560, -AR * 1.3, -AR * 1.25, 560 * s, 560 * s); } ctx.restore(); ctx.restore(); }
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
  T("كل أسبوع كذبة جديدة 🌱", CX, CY0 + CH + 70, { size: 44, color: C.teal, a: ca * clamp(P(t, tt + 0.3, 0.4)) });
  // the payoff: burst, ring, rising hearts
  if (t >= tt) { sparkle(CX, BY, tt, { n: 40, r: 470 }); const r = imp(t, tt, 0.7); ring(CX, BY, 60 + 380 * (1 - r), hexA(C.teal, 0.55), 8 * r + 1, r);
    for (let i = 0; i < 10; i++) { const d0 = tt + i * 0.05, u = (t - d0) / 1.4; if (u <= 0 || u >= 1) continue; const sd = i % 2 ? 1 : -1, x = CX + sd * (BW / 2 - 30 + eo(u) * (110 + 70 * rnd(i * 7 + 2))) + Math.sin(u * 6 + i) * 18, y = BY - 380 * eo(u) * (0.6 + 0.4 * rnd(i * 3 + 1));
      withT(x, y, 0.6 + 0.6 * pop(t, d0, 0.3), 0.6 + 0.6 * pop(t, d0, 0.3), Math.sin(u * 5 + i) * 0.25, () => T(i % 3 === 1 ? "🤍" : "💙", 0, 0, { size: 46, a: 1 - u * u })); } }
}
