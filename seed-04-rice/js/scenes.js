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
// مين زرعها براسك؟ #4 · «الأرز بيصلّح الموبايل إذا وقع بالمي». Same layout as #1-#3: the table (the lie's claim next to the truth,
// row by row: the water inside, the fastest drying, waiting two days, the makers), a tally of the lie's claims that fell,
// the flooded-house analogy (a towel on the door), the fix (power off, no charging, tap port-down, air), who planted it
// (an easy old tip, rice in every kitchen, and the rice takes the credit), the rating (needle on «كاذبة», stamp
// «السرعة بتنقذه… مو الرز»), the next lie + follow.
// Lines: 0 hook · 1 the lie · 2 let's compare · 3 inside · 4 air · 5 corrosion · 6 Apple · 7 analogy · 8 the fix · 9 who · 10 rating · 11 next + follow
"use strict";
window.EPISODE = 4;
window.BADGE_AT = () => L0(1);
const SEED = (pose, x, y, h, a = 1, o = {}) => K(pose, x, y, h, { a, bob: 1.2, ...o });
// ---------- the table
const HY = 548, RY0 = 700, RP = 196, RH = 172;
const COL = { who: { x: 890, w: 270 }, lie: { x: 578, w: 320 }, tru: { x: 226, w: 344 } };
const ROWS = [
  { ic: "💧", lab: "المي جوّا", li: 3, w: "السطح", l: "الرز بيشفطها", s: "بتضل محبوسة", sub: "الرز بينشّف البرّا بس" },
  { ic: "🏆", lab: "أسرع تنشيف", li: 4, w: "جفف", l: "الرز", s: "الهوا بيغلبه", sub: "بالتجارب: الرز آخر واحد" },
  { ic: "⏱️", lab: "يومين بالرز", li: 5, w: "يأكل", l: "ما في مشكلة", s: "الصدأ عم ياكله", sub: "كل ساعة بتفرق ⚡" },
  { ic: "🍎", lab: "الشركات", li: 6, w: "تحذر", l: "بتنصح فيه", s: "Apple قالت: لأ", sub: "حبّاته ممكن تأذيه" },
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
    const lp = pop(t, AT(1, "يسحب") - 0.15 + i * 0.12, 0.4), la = ra * clamp(lp * 2), X = COL.lie.x, Wl = COL.lie.w;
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
const WATER = "#3aa0e8";
function phone(x, y, s, a, rot = 0, o = {}) { if (a <= 0) return; // o.wet 0..1 droplets, o.dead 0..1 dark screen, o.ok shows a ✓
  withT(x, y, s, s, rot, () => { fillRR(-120, -230, 240, 460, 42, C.navy, a, 22); const d = o.dead || 0;
    fillRR(-104, -206, 208, 412, 30, d > 0.5 ? "#1b2433" : "#cdeef3", a); if (d <= 0.5) { fillRR(-104, -206, 208, 412, 30, hexA(C.teal, 0.25), a); T(o.ic || "🙂", 0, -10, { size: 96, a }); }
    else { T("⚠️", 0, -10, { size: 96, a: a * clamp((d - 0.5) * 2) }); }
    fillRR(-34, -196, 68, 16, 8, C.navy, a); fillRR(-48, 186, 96, 8, 4, hexA("#ffffff", 0.5), a);
    if (o.wet) for (let i = 0; i < 9; i++) { const dx = (rnd(i * 5 + 1) - 0.5) * 180, dy = (rnd(i * 5 + 2) - 0.5) * 360, r = 8 + 8 * rnd(i * 5 + 3); circle(dx, dy, r, hexA(WATER, 0.55), a * o.wet); circle(dx - r * 0.3, dy - r * 0.3, r * 0.3, "#ffffff", a * o.wet * 0.8); }
    if (o.ok) { circle(78, -150, 34, C.teal, a * o.ok, 8); T("✓", 78, -147, { size: 40, color: "#fff", a: a * o.ok }); } });
}
// a heap of rice grains (upper half-ellipse above cy), drawn grain by grain; h 0..1 grows it
function riceHeap(cx, cy, rx, ry, h, a, n = 620) { if (a <= 0 || h <= 0) return; const RY = ry * h;
  for (let i = 0; i < n; i++) { const u = rnd(i * 3 + 11) * 2 - 1, v = Math.sqrt(rnd(i * 3 + 12)), mh = RY * Math.sqrt(Math.max(0, 1 - u * u)), x = cx + rx * u * 0.98, y = cy - v * mh;
    withT(x, y, 1, 1, rnd(i * 3 + 13) * 3.14, () => { A(a); ctx.beginPath(); ctx.ellipse(0, 0, 11, 4.5, 0, 0, 6.2832); ctx.fillStyle = i % 5 ? "#fffdf6" : "#f3ead6"; ctx.fill(); ctx.strokeStyle = "#d9ceb3"; ctx.lineWidth = 1.5; ctx.stroke(); }); } }
function bowl(cx, cy, rx, a) { if (a <= 0) return; A(a); ctx.beginPath(); ctx.ellipse(cx, cy, rx + 26, 120, 0, 0, Math.PI); ctx.closePath(); ctx.fillStyle = C.navy; ctx.fill();
  fillRR(cx - rx - 30, cy - 10, (rx + 30) * 2, 22, 11, "#2b4a73", a); fillRR(cx - 80, cy + 112, 160, 22, 11, C.navy, a); }
function waterBox(x0, y0, x1, y1, lvl, t, a) { if (a <= 0) return; const pts = [];
  for (let x = x0; x <= x1; x += 20) pts.push([x, lvl + Math.sin(x * 0.03 + t * 3) * 8]); pts.push([x1, y1], [x0, y1]); poly(pts, null, 0, a, true, hexA(WATER, 0.32));
  const top = pts.slice(0, -2); for (let i = 1; i < top.length; i++) seg(top[i - 1][0], top[i - 1][1], top[i][0], top[i][1], hexA(WATER, 0.8), 5, a); }
function stamp(x, y, txt, t, t0, a, w = 640, sz = 64) { const k = P(t, t0, 0.28); if (k <= 0) return; const sk = imp(t, t0 + 0.28, 0.4) * Math.sin(t * 60) * 10, s = lerp(2.2, 1, eio(k));
  withT(x + sk, y, s, s, -0.1, () => { fillRR(-w / 2, -72, w, 144, 24, "#ffffff", a * clamp(k * 2) * 0.9); strokeRR(-w / 2, -72, w, 144, 24, C.red, 11, a * clamp(k * 2)); strokeRR(-w / 2 + 14, -58, w - 28, 116, 16, C.red, 4, a * clamp(k * 2)); T(txt, 0, 6, { size: sz, color: C.red, a: a * clamp(k * 2) }); }); }

// ---------- hook: the phone splashes into water… gets buried in rice… «✋ وقّف!»
function hookArt(t) { const a = 1 - P(t, L0(1) - 0.35, 0.35); if (a <= 0) return;
  const tW = Math.max(0.5, AT(0, "الماء") - 0.35), tR = AT(0, "فوضعته") - 0.15, tS = AT(0, "توقف") - 0.1, tK = AT(0, "تقتله") - 0.15;
  const wa = a * (1 - P(t, tR, 0.35)), ra = a * P(t, tR, 0.35);
  // the water tank
  if (wa > 0) { fillRR(240, 880, 600, 440, 40, "#ffffff", wa * 0.9, 16); strokeRR(240, 880, 600, 440, 40, hexA(WATER, 0.5), 4, wa); waterBox(250, 890, 830, 1310, 960, t, wa); }
  // the phone: pops in the air, falls into the water, then is lifted and dropped into the rice
  const p = pop(t, 0.05, 0.5), fall = eio(P(t, tW, 0.45)), lift = eio(P(t, tR, 0.55));
  let x = 540, y = lerp(700, 1150, fall), s = lerp(0.9, 0.7, fall) * p, rot = lerp(-0.25, 0.35, fall) + Math.sin(t * 2) * 0.04 * (1 - fall);
  if (lift > 0) { y = lerp(1150, 1130, lift) - Math.sin(lift * Math.PI) * 260; s = lerp(0.7, 0.62, lift); rot = lerp(0.35, -0.12, lift); }
  if (fall > 0 && fall < 1) halo(x, y, 200, hexA(WATER, 0.25), a);
  // splash: droplets thrown up when it hits the surface
  const sp = P(t, tW + 0.35, 0.8); if (sp > 0 && sp < 1) for (let i = 0; i < 14; i++) { const ang = -Math.PI / 2 + (rnd(i) - 0.5) * 2.2, v = 260 + 180 * rnd(i + 30), dx = Math.cos(ang) * v * sp, dy = Math.sin(ang) * v * sp + 600 * sp * sp; circle(540 + dx, 960 + dy, 10 * (1 - sp) + 4, hexA(WATER, 0.7), wa * (1 - sp)); }
  if (sp > 0) { const r = imp(t, tW + 0.35, 0.7); ring(540, 965, 60 + 220 * (1 - r), hexA(WATER, 0.6), 6 * r + 1, wa * r); }
  // bubbles rising from the sunk phone
  if (fall >= 1 && wa > 0) for (let i = 0; i < 8; i++) { const u = ((t - tW) * 0.6 + rnd(i * 7)) % 1; ring(500 + rnd(i * 3) * 80, lerp(1100, 970, u), 6 + 6 * rnd(i), hexA(WATER, 0.8), 3, wa * (1 - u)); }
  // the rice: a bowl, grains rain in and the heap swallows the phone
  if (ra > 0) bowl(540, 1270, 260, ra);
  phone(x, y, s, a, rot, { wet: fall, dead: P(t, tK, 0.5) });
  if (ra > 0) { const h = eo(P(t, tR + 0.3, 1.3)); riceHeap(540, 1270, 260, 330, Math.max(0.12, h), ra);
    for (let i = 0; i < 40; i++) { const d0 = tR + 0.2 + rnd(i * 9) * 1.2, u = (t - d0) / 0.5; if (u <= 0 || u >= 1) continue; withT(420 + rnd(i * 9 + 1) * 240, lerp(600, 1050, u * u), 1, 1, rnd(i) * 3, () => { A(ra); ctx.beginPath(); ctx.ellipse(0, 0, 11, 4.5, 0, 0, 6.2832); ctx.fillStyle = "#fffdf6"; ctx.fill(); ctx.strokeStyle = "#d9ceb3"; ctx.lineWidth = 1.5; ctx.stroke(); }); }
    T("🍚", 860, 700, { size: 110, a: ra * (1 - P(t, tR + 1.6, 0.4)) }); }
  // «✋ وقّف!» slams on «توقف»; «⚠️ ممكن تقتله» on «تقتله»
  stamp(540, 820, "✋ وقّف!", t, tS, a, 520, 76);
  if (t >= tK) { const r = imp(t, tK, 0.8); ring(540, 1060, 120 + 200 * (1 - r), hexA(C.red, 0.6), 8 * r + 1, a * r); }
  popPill(t, tK, 540, 1430, 520, 84, "⚠️ ممكن تقتله!", C.red, "#fff", a, 40);
}
function popPill(t, t0, x, y, w, h, s, bg, fg, a, sz = 36) { const k = pop(t, t0, 0.45); if (k <= 0) return; withT(x, y, k, k, 0, () => { fillRR(-w / 2, -h / 2, w, h, h / 2, bg, a * clamp(k * 2), 12); T(s, 0, 3, { size: sz, color: fg, a: a * clamp(k * 2) }); }); }

// ---------- the analogy: a towel on the door of a flooded house dries the doorstep… the water is still inside
SCENES.analogy = (t) => {
  const s0 = L0(7) - 0.25, s1 = L0(8) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const ap = pop(t, s0 + 0.05, 0.45), q = a * clamp(ap * 2);
  fillRR(60, 560, 960, 760, 40, "#ffffff", q * 0.92, 20);
  // the house: walls, roof, a door on the right wall
  const HX0 = 170, HX1 = 720, HY0 = 760, HY1 = 1150, tF = AT(7, "غارق") - 0.2, lvl = lerp(HY1, 900, eo(P(t, tF, 0.8)));
  waterBox(HX0 + 8, HY0, HX1 - 8, HY1, lvl, t, q * P(t, tF, 0.2));
  strokeRR(HX0, HY0, HX1 - HX0, HY1 - HY0, 10, C.navy, 10, q); poly([[HX0 - 40, HY0 + 4], [(HX0 + HX1) / 2, 600], [HX1 + 40, HY0 + 4]], C.navy, 10, q, true, "#eef4f8");
  fillRR(HX1 - 6, 960, 16, HY1 - 960, 0, "#ffffff", q); fillRR(HX1 - 10, 950, 80, 14, 6, "#8a6a4a", q); // the door opening + lintel
  seg(HX1, 960, HX1 + 66, 940, "#8a6a4a", 10, q); // the open door leaf
  seg(60, HY1 + 2, 1020, HY1 + 2, C.line, 4, q);
  // the doorstep puddle and the towel on «منشفة»; the puddle dries on «تنشف العتبة»
  const tT = AT(7, "منشفه", "منشفة") - 0.15, tD = AT(7, "تنشف") - 0.1, dry = eo(P(t, tD, 0.9));
  if (dry < 1) { A(q * (1 - dry)); ctx.beginPath(); ctx.ellipse(850, HY1 + 6, 130 * (1 - dry * 0.7), 22 * (1 - dry * 0.7), 0, 0, 6.2832); ctx.fillStyle = hexA(WATER, 0.45); ctx.fill(); }
  const tw = pop(t, tT, 0.45); if (tw > 0) withT(800, HY1 - 14, tw, tw, Math.sin(t * 3) * 0.03, () => { fillRR(-90, -18, 180, 36, 10, "#f2b84b", q * clamp(tw * 2), 6); for (let k = -2; k <= 2; k++) fillRR(k * 34 - 4, -18, 8, 36, 2, "#e09a2a", q * clamp(tw * 2)); });
  if (dry > 0.3) sparkle(850, HY1 - 10, tD + 0.3, { n: 16, r: 140 });
  popPill(t, tD + 0.4, 880, 1050, 290, 64, "✓ العتبة ناشفة", C.teal, "#fff", a, 32);
  // …but inside, the water stays
  const tI = AT(7, "والماء") - 0.1; if (t >= tI) { const k = imp(t, tI, 0.8); halo((HX0 + HX1) / 2, 1030, 300, hexA(C.red, 0.18), q * (0.4 + 0.6 * k)); }
  popPill(t, tI, (HX0 + HX1) / 2, 1010, 400, 70, "💧 المي لسّا جوّا", C.red, "#fff", a, 34);
  popPill(t, tI + 0.7, 540, 1265, 560, 76, "🍚 الرز = منشفة عالباب", C.navy, "#fff", a, 36);
};
// ---------- the fix: four steps, then the two warnings
const STEPS = [["⏻", "طفّيه فوراً", "أطفئه"], ["🔌", "لا تشحنه", "تشحنه"], ["👇", "نفضة خفيفة · المنفذ لتحت", "وانفضه"], ["🌬️", "مكان ناشف فيه هوا", "اتركه"]];
SCENES.tip = (t) => {
  const s0 = L0(8) - 0.25, s1 = L0(9) + 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  STEPS.forEach(([ic, s, w], i) => { const x = i % 2 ? 305 : 775, y = i < 2 ? 700 : 940, t0 = AT(8, w) - 0.2, k = pop(t, t0, 0.45); if (k <= 0) return;
    withT(x, y, k, k, 0, () => { const q = a * clamp(k * 2); fillRR(-220, -100, 440, 200, 34, "#ffffff", q, 16); strokeRR(-220, -100, 440, 200, 34, hexA(C.teal, 0.5), 3, q);
      T(ic, 0, -32, { size: 70, a: q }); if (i === 1) seg(-40, -70, 40, 6, C.red, 9, q);
      T(s, 0, 58, { size: i === 2 ? 30 : 36, color: C.navy, a: q });
      circle(190, -72, 26, C.teal, q, 6); T(String(i + 1), 190, -70, { size: 28, fam: "mono", color: "#fff", a: q }); }); });
  const tw = AT(8, "اتركه") + 0.3, tw2 = tw + 0.5;
  popPill(t, tw, 540, 1130, 660, 80, "🚫 لا سشوار ولا عيدان قطن", C.navy, "#fff", a, 36);
  popPill(t, tw2, 540, 1240, 860, 84, "🌊 مي بحر أو 🧃 عصير؟ عالصيانة فوراً", C.red, "#fff", a, 34);
};
// ---------- who planted it: a forwarded tip, rice in every kitchen, and the rice takes the credit
SCENES.who = (t) => {
  const s0 = L0(9) - 0.25, s1 = L0(10) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const tN = AT(9, "نصيحه", "نصيحة") - 0.15, tJ = AT(9, "نجا") - 0.2, tC = AT(9, "الفضل") - 0.1, ba = a * (1 - 0.6 * P(t, tJ, 0.4));
  // three forwarded bubbles
  [[650, 640], [430, 780], [650, 920]].forEach(([x, y], i) => { const k = pop(t, tN + i * 0.35, 0.45); if (k <= 0) return; withT(x, y, k, k, 0, () => { const q = ba * clamp(k * 2);
    fillRR(-230, -50, 460, 100, 30, i % 2 ? "#e9f7f6" : "#ffffff", q, 14); strokeRR(-230, -50, 460, 100, 30, C.line, 2, q);
    T("↪️ مُعاد توجيهها", 200, -24, { size: 20, color: C.mut, align: "right", a: q }); T("حطّه بالرز! 🍚", 0, 14, { size: 38, color: C.navy, a: q }); }); });
  // the survivor: the phone lives, the trophy flies to the rice… and is struck out
  const pa = pop(t, tJ, 0.45); if (pa > 0) { const q = a * clamp(pa * 2); bowl(330, 1210, 150, q); riceHeap(330, 1210, 150, 150, 1, q, 260); phone(760, 1120, 0.5 * pa, q, 0.06, { ok: 1, ic: "😌" }); }
  const tr = eio(P(t, tC - 0.2, 0.6)); if (tr > 0) { const x = lerp(760, 330, tr), y = lerp(960, 1010, tr) - Math.sin(tr * Math.PI) * 80; T("🏆", x, y, { size: 80, a }); }
  popPill(t, tC + 0.3, 540, 1330, 440, 72, "🏆 الفضل للرز؟ 🤔", C.gold, "#fff", a * (1 - P(t, tC + 1.4, 0.3)), 34);
  if (t >= tC + 1.4) { const x = P(t, tC + 1.4, 0.3); seg(250, 1010, lerp(250, 410, x), 1010, C.red, 8, a); }
  popPill(t, tC + 1.5, 540, 1330, 600, 72, "✗ كان رح يعيش بلاه كمان", C.red, "#fff", a, 34);
};
// ---------------------------------------------------------------- the stage: hook art, the table, the seedling
SCENES.stage = (t) => {
  hookArt(t); table(t, tableA(t));
  const ea = 1 - eio(P(t, L0(11) - 0.2, 0.5)); if (ea <= 0) return;
  const pose = t < L0(1) - 0.2 ? "confused" : t < L0(2) - 0.2 ? "board" : t < L0(7) - 0.2 ? "inspect" : t < L0(8) - 0.2 ? "clipboard" : t < L0(9) - 0.2 ? "board" : t < L0(10) - 0.2 ? "shrug" : "clipboard";
  const sw = [L0(1), L0(2), L0(7), L0(8), L0(9), L0(10)].reduce((m, x) => Math.max(m, imp(t, x - 0.2, 0.4)), 0);
  SEED(pose, 150, 1880 - 40 * sw, 380, ea, { sy: 1 + 0.06 * sw });
};
// ---------------------------------------------------------------- the rating (same card as #1-#3): the needle stops on «كاذبة»
SCENES.rate = (t) => {
  const s0 = L0(10) - 0.3, s1 = L0(11) - 0.2; if (t < s0 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  fillRR(70, 650, 940, 560, 48, "#ffffff", a * 0.97, 40); strokeRR(70, 650, 940, 560, 48, hexA(C.red, 0.5), 4, a); T("تصنيف الكذبة", 540, 730, { size: 52, color: C.navy, a });
  const X0 = 140, W0 = 800, Y0 = 830; [["كاذبة ✗", C.red], ["تسويقية 📢", C.gold], ["صحيحة ✓", C.teal]].forEach(([s, col], i) => { fillRR(X0 + i * (W0 / 3) + 6, Y0, W0 / 3 - 12, 60, 30, hexA(col, 0.85), a); T(s, X0 + (i + 0.5) * (W0 / 3), Y0 + 100, { size: 34, color: C.navy, a }); });
  const tk = AT(10, "كاذبه", "كاذبة"), u = eio(P(t, L0(10) + 0.2, Math.max(0.6, tk - L0(10) - 0.1))), wob = Math.sin(t * 14) * 30 * (1 - u), nx = lerp(X0 + W0 - 40, X0 + W0 / 6, u) + wob;
  poly([[nx - 22, Y0 - 46], [nx + 22, Y0 - 46], [nx, Y0 - 6]], null, 0, a, true, C.navy); circle(nx, Y0 - 58, 14, C.navy, a);
  const st = AT(10, "السرعه", "السرعة") - 0.05, k = P(t, st, 0.28), sk = imp(t, st + 0.28, 0.4) * Math.sin(t * 60) * 10;
  if (k > 0) withT(540 + sk, 1090, lerp(2.2, 1, eio(k)), lerp(2.2, 1, eio(k)), -0.1, () => { strokeRR(-350, -70, 700, 140, 24, C.red, 11, a * clamp(k * 2)); strokeRR(-336, -56, 672, 112, 16, C.red, 4, a * clamp(k * 2)); T("السرعة بتنقذه… مو الرز", 0, 6, { size: 50, color: C.red, a: a * clamp(k * 2) }); });
};
// ---------------------------------------------------------------- the end: the seedling pulls the lie out by its roots, then the follow card
SCENES.outro = (t) => {
  const s0 = L0(11); if (t < s0 - 0.3) return; const e = eo(P(t, s0 - 0.2, 0.5)), tf = AT(11, "تابع") - 0.45, XO = 1 - eio(P(t, tf, 0.35));
  if (XO > 0) { const pull = Math.sin(t * 22) * 6 * (t < tf ? 1 : 0); SEED("uproot", 540 + pull, 1700 + (1 - e) * 600, 760, XO); }
  if (t > tf) SEED("shrug", 540, 1780 + (1 - eo(P(t, tf, 0.5))) * 500, 640, 1);
  followOutro(t, 11);
};
SCENES.order = ["stage", "analogy", "tip", "who", "rate", "outro"];
window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  { const tW = Math.max(0.5, AT(0, "الماء") - 0.35), tR = AT(0, "فوضعته") - 0.15, tS = AT(0, "توقف") - 0.1, tK = AT(0, "تقتله") - 0.15;
    ev(0.02, "hit"); ev(0.05, "pop"); ev(tW, "swish", 1); ev(tW + 0.35, "drop", 0); ev(tW + 0.4, "hit"); ev(tR, "swish", 2); for (let i = 0; i < 8; i++) ev(tR + 0.3 + i * 0.14, "tick", i); ev(tS + 0.28, "hit"); ev(tS + 0.3, "no", 0); ev(tK, "no", 1); }
  ev(L0(1) - 0.35, "swish", 0); for (let i = 0; i < 4; i++) ev(AT(1, "يسحب") - 0.15 + i * 0.12, "card", i);
  ev(L0(2) - 0.1, "pop", 2); ev(L0(2) + 0.1, "swish", 1);
  ROWS.forEach((r, i) => { ev(revealT(r), "pop", i); ev(revealT(r) + 0.35, r.ok ? "found" : "no", i); });
  ev(L0(7) - 0.25, "swish", 2); ev(AT(7, "غارق") - 0.2, "rise", 1); ev(AT(7, "منشفه", "منشفة") - 0.15, "pop", 1); ev(AT(7, "تنشف") + 0.3, "found", 2); ev(AT(7, "والماء") - 0.1, "no", 2); ev(AT(7, "والماء") + 0.6, "card", 3);
  ev(L0(8) - 0.25, "swish", 1); STEPS.forEach(([, , w], i) => ev(AT(8, w) - 0.2, "pop", i)); { const tw = AT(8, "اتركه") + 0.3; ev(tw, "card", 1); ev(tw + 0.5, "no", 3); }
  ev(L0(9) - 0.25, "swish", 3); for (let i = 0; i < 3; i++) ev(AT(9, "نصيحه", "نصيحة") - 0.15 + i * 0.35, "pop", i); ev(AT(9, "نجا") - 0.2, "card", 2); ev(AT(9, "الفضل") - 0.3, "swish", 2); ev(AT(9, "الفضل") + 0.3, "found", 1); ev(AT(9, "الفضل") + 1.4, "no", 3);
  ev(L0(10) + 0.2, "swish", 3); ev(AT(10, "السرعه", "السرعة") + 0.23, "hit"); ev(AT(10, "السرعه", "السرعة") + 0.25, "found", 9);
  { const tf = AT(11, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(11, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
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
