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
// مين زرعها براسك؟ #3 · «القفل 🔒 يعني الموقع آمن». Same layout as #1/#2: the table (the lie's claim next to the truth, row by row:
// the route, the site's owner, scam sites, the lock itself), a tally of the lie's claims that fell, the sealed-envelope analogy,
// the fix (read the address: «rnybank» is not «mybank»), who planted it (browsers wrote «Secure»; Chrome dropped the lock in 2023),
// the rating (needle on «كاذبة», stamp «بيحمي الطريق… مو الموقع»), the next lie + follow.
// Lines: 0 hook · 1 the lie · 2 let's compare · 3 route · 4 owner · 5 scam sites · 6 free lock · 7 analogy · 8 the fix · 9 who · 10 rating · 11 next + follow
"use strict";
window.EPISODE = 3;
window.BADGE_AT = () => L0(1);
const SEED = (pose, x, y, h, a = 1, o = {}) => K(pose, x, y, h, { a, bob: 1.2, ...o });
// ---------- the table
const HY = 548, RY0 = 700, RP = 196, RH = 172;
const COL = { who: { x: 890, w: 270 }, lie: { x: 578, w: 320 }, tru: { x: 226, w: 344 } };
const ROWS = [
  { ic: "🛣️", lab: "الطريق للموقع", li: 3, w: "مشفر", ok: true, good: true, l: "محمي", s: "مشفّر ✓", sub: "ما حدا بيتجسس عليك" },
  { ic: "🏢", lab: "صاحب الموقع", li: 4, w: "يعرف", l: "موثوق", s: "مجهول 🤷", sub: "القفل ما بيعرفه" },
  { ic: "🎣", lab: "مواقع الاحتيال", li: 5, w: "أغلب", l: "ما عندها قفل", s: "أغلبها عندها 🔒", sub: "متلها متل البنك" },
  { ic: "🆓", lab: "القفل نفسه", li: 6, w: "مجاني", l: "صعب تاخده", s: "ببلاش", sub: "بدقايق، ولأي حدا" },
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
    const lp = pop(t, AT(1, "رأيت", "القفل") - 0.15 + i * 0.12, 0.4), la = ra * clamp(lp * 2), X = COL.lie.x, Wl = COL.lie.w;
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
function lock(x, y, s, a, o = {}) { // a padlock: shackle + body + keyhole (o.col body, o.sh shackle, o.open lifts the shackle 0..1)
  if (a <= 0) return; const col = o.col || C.teal, lift = (o.open || 0) * 46;
  withT(x, y, s, s, 0, () => { A(a); ctx.beginPath(); ctx.lineWidth = 28; ctx.strokeStyle = o.sh || C.navy; ctx.lineCap = "round";
    ctx.moveTo(-60, -30 - lift); ctx.lineTo(-60, -78 - lift); ctx.arc(0, -78 - lift, 60, Math.PI, 0); ctx.lineTo(60, -30 - lift * (o.open ? 0.2 : 1)); ctx.stroke();
    fillRR(-100, -44, 200, 172, 36, col, a, 18); circle(0, 28, 22, o.key || C.navy, a); fillRR(-9, 32, 18, 50, 8, o.key || C.navy, a); fillRR(-80, -32, 46, 140, 20, "#ffffff", a * 0.16); });
}
function addrBar(x, y, w, url, a, o = {}) { // a browser address bar: the lock (or o.iconFn) then the address, left to right
  if (a <= 0) return; const h = 104, lx = x - w / 2 + 64;
  fillRR(x - w / 2, y - h / 2, w, h, 52, o.fill || "#ffffff", a, 18); strokeRR(x - w / 2, y - h / 2, w, h, 52, o.border || C.line, o.bw || 3, a);
  if (o.iconFn) o.iconFn(lx, y); else lock(lx, y + 8, 0.2, a, { col: o.lockCol || C.teal2 });
  T(url, lx + 50, y + 2, { size: o.size || 48, weight: 700, color: o.col || C.navy, align: "left", a }); return lx + 50;
}
function tune(x, y, s, a) { withT(x, y, s, s, 0, () => { seg(-28, -13, 28, -13, C.navy, 7, a); seg(-28, 13, 28, 13, C.navy, 7, a);
  circle(12, -13, 11, "#fff", a); ring(12, -13, 11, C.navy, 6, a); circle(-12, 13, 11, "#fff", a); ring(-12, 13, 11, C.navy, 6, a); }); }
function envelope(x, y, s, a, seal = 0, rot = 0) { if (a <= 0) return;
  withT(x, y, s, s, rot, () => { fillRR(-110, -72, 220, 144, 14, "#ffffff", a, 16); strokeRR(-110, -72, 220, 144, 14, C.navy, 5, a); poly([[-104, -66], [0, 12], [104, -66]], C.navy, 5, a);
    if (seal > 0) withT(0, 12, seal, seal, 0, () => { circle(0, 0, 36, C.red, a, 8); lock(0, 6, 0.17, a, { col: "#ffffff", sh: "#ffffff", key: C.red }); }); });
}
function fishHook(x, y0, y1, a) { if (a <= 0) return; seg(x, y0, x, y1, C.navy, 4, a); A(a); ctx.beginPath(); ctx.lineWidth = 8; ctx.strokeStyle = "#5b6b82"; ctx.lineCap = "round";
  ctx.moveTo(x, y1 - 10); ctx.lineTo(x, y1 + 30); ctx.arc(x - 20, y1 + 30, 20, 0, Math.PI); ctx.lineTo(x - 40, y1 + 14); ctx.stroke(); seg(x - 40, y1 + 14, x - 30, y1 + 24, "#5b6b82", 6, a); }
// ---------- hook: a big lock (trust), it settles into an address bar «rnybank.com»… and a fishing hook drops onto it
const FAKE = "rnybank.com", REAL = "mybank.com";
function hookArt(t) { const a = 1 - P(t, L0(1) - 0.35, 0.35); if (a <= 0) return;
  const p = pop(t, 0.05, 0.5), mv = eio(P(t, AT(0, "الرابط") - 0.25, 0.6)), ba = eo(P(t, AT(0, "الرابط") - 0.1, 0.45));
  const bx = 540, by = 1080, bw = 760, lx = bx - bw / 2 + 64;
  const tug = t > AT(0, "زرعها") + 0.1 ? Math.sin((t - AT(0, "زرعها")) * 18) * 8 * Math.exp(-(t - AT(0, "زرعها")) * 2.5) : 0;
  withT(bx, by + tug, ba, ba, 0, () => addrBar(0, 0, bw, FAKE, a, { iconFn: () => {}, size: 60 }));
  // the lock: big in the middle, then it flies into the bar's lock slot; «آمن ✓؟» glows on the word «آمن»
  const x = lerp(540, lx, mv), y = lerp(820, by + 8 + tug, mv), s = lerp(1.5 * p, 0.2, mv);
  if (mv < 0.9) halo(x, y, 320 * (1 - mv), "rgba(31,181,181,0.20)", a);
  lock(x, y, s, a, { col: C.teal });
  const ok = pop(t, AT(0, "آمن") - 0.1, 0.4); if (ok > 0) withT(540, 1260, ok, ok, 0, () => { fillRR(-150, -46, 300, 92, 46, "#e9f7f6", a * clamp(ok * 2), 10); T("آمن؟ ✓", 0, 4, { size: 46, color: C.teal2, a: a * clamp(ok * 2) }); });
  // the fishing hook drops from under the headline onto the bar on «زرعها»
  const hk = eio(P(t, AT(0, "زرعها") - 0.55, 0.55)); if (hk > 0) fishHook(lx + 50 + measure(FAKE, 60, 700, "Cairo") / 2 + 20, 470, lerp(470, by - 92, hk) + tug, a);
}
// ---------- the analogy: a sealed envelope travels safely… and lands in a stranger's hands
SCENES.analogy = (t) => {
  const s0 = L0(7) - 0.25, s1 = L0(8) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const Y = 880, RX = 860, LX = 220, ap = pop(t, s0 + 0.05, 0.45);
  fillRR(60, 560, 960, 700, 40, "#ffffff", a * 0.9 * clamp(ap * 2), 20);
  // the road
  A(a); ctx.save(); ctx.setLineDash([26, 20]); seg(LX + 125, Y + 10, RX - 125, Y + 10, hexA(C.navy, 0.3), 8, a); ctx.restore();
  // you (right) and the unknown receiver (left)
  withT(RX, Y, ap, ap, 0, () => { fillRR(-110, -110, 220, 220, 40, "#eef4f8", a, 10); T("📱", 0, -18, { size: 92, a }); T("إنت", 0, 72, { size: 36, color: C.navy, a }); });
  const fl = P(t, AT(7, "لكنه") - 0.1, 0.4), fs = Math.abs(Math.cos(fl * Math.PI)), bad = fl > 0.5;
  withT(LX, Y, ap * fs, ap, 0, () => { fillRR(-110, -110, 220, 220, 40, bad ? C.redSoft : "#eef4f8", a, 10); if (bad) strokeRR(-110, -110, 220, 220, 40, C.red, 5, a);
    T(bad ? "🦹" : "؟", 0, -18, { size: bad ? 96 : 110, color: C.mut, a }); T(bad ? "محتال" : "مين؟", 0, 72, { size: 36, color: bad ? C.red : C.mut, a }); });
  // the envelope: appears on «ظرف», sealed with the lock on «مختوم», travels on «يحمي … الطريق», enters the receiver on «سيفتحها»
  const ep = pop(t, AT(7, "ظرف") - 0.1, 0.45), seal = pop(t, AT(7, "مختوم") - 0.05, 0.4), tr = eio(P(t, AT(7, "يحمي") - 0.1, Math.max(0.8, AT(7, "الطريق") + 0.4 - AT(7, "يحمي")))),
    inn = eio(P(t, AT(7, "سيفتحها") - 0.2, 0.5)), ex = lerp(RX - 40, LX + 150, tr), ey = Y - 200 - Math.sin(tr * Math.PI) * 60 + inn * 150;
  if (ep > 0) envelope(lerp(ex, LX + 40, inn), ey, ep * lerp(0.85, 0.55, inn), a * (1 - 0.4 * inn), seal, -0.06 + 0.12 * tr);
  if (seal > 0) { const k = imp(t, AT(7, "مختوم") + 0.3, 0.4); if (k > 0) ring(ex, ey + 12, 40 + 60 * (1 - k), hexA(C.red, 0.6), 5, a * k); }
  // the eavesdroppers on the road bounce off: «🔒 مشفّر بالطريق ✓»
  const sp = P(t, AT(7, "يحمي"), 0.3) * (1 - P(t, AT(7, "لكنه") + 0.3, 0.3));
  [[440, 0], [640, 1]].forEach(([x, i]) => { const bob = Math.sin(t * 6 + i) * 6; T("👀", x, Y - 50 + bob, { size: 58, a: a * sp }); });
  const ga = a * clamp(pop(t, AT(7, "الطريق"), 0.45) * 2); if (ga > 0) { fillRR(300, Y + 170, 480, 76, 38, "#e9f7f6", ga, 8); T("🔒 مشفّر بالطريق ✓", 540, Y + 210, { size: 38, color: C.teal2, a: ga }); }
  // …but it reaches whoever is at the other end
  const ra = a * clamp(pop(t, AT(7, "يخبرك") - 0.1, 0.45) * 2); if (ra > 0) { fillRR(120, Y + 280, 840, 90, 45, C.redSoft, ra, 8); T("✉️ وصلت مختومة… لإيد المحتال", 540, Y + 327, { size: 40, color: C.red, a: ra }); }
};
// ---------- the fix: read the address letter by letter. Both bars carry the same lock; «rn» is not «m»
SCENES.tip = (t) => {
  const s0 = L0(8) - 0.25, s1 = L0(9) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const W = 820, X = 540, Y1 = 640, Y2 = 900, p1 = pop(t, s0 + 0.05, 0.45), p2 = pop(t, s0 + 0.2, 0.45);
  const bump = imp(t, AT(8, "بالقفل") - 0.1, 0.45), fake = P(t, AT(8, "حرفا") + 0.15, 0.3);
  withT(X, Y1, p1, p1 * (1 + 0.05 * bump), 0, () => addrBar(0, 0, W, REAL, a, { border: fake > 0 ? C.teal : C.line, bw: 3 + 2 * fake }));
  withT(X, Y2, p2, p2 * (1 + 0.05 * bump), 0, () => addrBar(0, 0, W, FAKE, a, { border: fake > 0 ? C.red : C.line, bw: 3 + 2 * fake }));
  // «🔒 = 🔒»: the lock can't tell them apart
  const eq = clamp(pop(t, AT(8, "بالقفل") - 0.1, 0.45) * 2) * (1 - P(t, AT(8, "اقرأ") + 0.2, 0.3)); if (eq > 0) { fillRR(330, 735, 420, 70, 35, "#fff8e1", a * eq, 8); T("نفس القفل 🔒 = 🔒", 540, 772, { size: 36, color: C.navy, a: a * eq }); }
  // the scan: a highlight runs over the address letter by letter, then stops on «rn»
  const lx = X - W / 2 + 64 + 50, scan = P(t, AT(8, "اقرأ") - 0.05, Math.max(0.6, AT(8, "حرفا") - AT(8, "اقرأ"))), rnW = measure("rn", 48, 700, "Cairo");
  if (scan > 0) { const n = FAKE.length, k = Math.min(n, Math.floor(scan * n * 1.6)), stop = k >= 2;
    for (let i = 0; i < Math.min(k, n); i++) { const x0 = lx + measure(FAKE.slice(0, i), 48, 700, "Cairo"), w = measure(FAKE[i], 48, 700, "Cairo"); fillRR(x0 - 2, Y2 + 30, w + 4, 6, 3, i < 2 ? C.red : hexA(C.navy, 0.3), a); }
    if (stop) { const k2 = pop(t, AT(8, "اقرأ") + 0.25, 0.45); ring(lx + rnW / 2, Y2 + 2, 46 * k2, C.red, 6, a * clamp(k2 * 2)); } }
  // the zoom card: «rn ≠ m»
  const z = pop(t, AT(8, "اسم") - 0.1, 0.5); if (z > 0) withT(540, 1180, z, z, 0, () => { const za = a * clamp(z * 2); fillRR(-330, -140, 660, 280, 40, "#ffffff", za, 20);
    T("rn", -170, -10, { size: 150, weight: 700, color: C.red, a: za }); T("≠", 0, -10, { size: 110, fam: "mono", color: C.navy, a: za }); T("m", 170, -10, { size: 150, weight: 700, color: C.teal, a: za });
    T("حرف حرف 🔍", 0, 100, { size: 34, color: C.mut, a: za }); });
  // the verdicts
  if (fake > 0) { const k = pop(t, AT(8, "حرفا") + 0.15, 0.4); withT(X + W / 2 - 90, Y1 - 62, k, k, 0, () => pill(0, 0, "✓ الحقيقي", C.teal, a * clamp(k * 2), 30));
    withT(X + W / 2 - 90, Y2 - 62, k, k, 0, () => pill(0, 0, "✗ مزيّف", C.red, a * clamp(k * 2), 30)); }
};
// ---------- who planted it: the browsers wrote «Secure» next to the lock; in 2023 Chrome replaced the lock
SCENES.who = (t) => {
  const s0 = L0(9) - 0.25, s1 = L0(10) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const X = 540, W = 900, Y1 = 640, Y2 = 960, p1 = pop(t, AT(9, "المتصفحات") - 0.15, 0.45), hi = pop(t, AT(9, "آمن") - 0.15, 0.45);
  // then: [🔒 Secure | https://…]
  T("زمان 🕰️", X + W / 2 - 80, Y1 - 92, { size: 34, color: C.mut, a: a * clamp(p1 * 2) });
  withT(X, Y1, p1, p1, 0, () => { const aa = a * clamp(p1 * 2); fillRR(-W / 2, -52, W, 104, 52, "#ffffff", aa, 18); strokeRR(-W / 2, -52, W, 104, 52, C.line, 3, aa);
    lock(-W / 2 + 64, 8, 0.2, aa, { col: "#1e9e55" }); T("Secure", -W / 2 + 110, 2, { size: 44, weight: 800, color: "#1e9e55", align: "left", a: aa });
    seg(-W / 2 + 300, -30, -W / 2 + 300, 30, C.line, 3, aa); T("https://" + FAKE, -W / 2 + 330, 2, { size: 40, weight: 700, color: C.mut, align: "left", a: aa });
    if (hi > 0) { strokeRR(-W / 2 + 20, -40, 270, 80, 40, "#1e9e55", 5, aa * clamp(hi * 2)); } });
  if (hi > 0) { const k = clamp(hi * 2); fillRR(X - W / 2 + 40, Y1 + 76, 300, 70, 35, "#e7f6ed", a * k, 6); T("= «آمن» ✓", X - W / 2 + 190, Y1 + 112, { size: 36, color: "#1e9e55", a: a * k }); }
  // 2023: Chrome swaps the lock for a neutral «settings» icon
  const g0 = AT(9, "أزالته") - 0.2, p2 = pop(t, g0, 0.45), sw = P(t, g0 + 0.45, 0.4);
  if (p2 > 0) { T("2023 · Chrome", X + W / 2 - 120, Y2 - 92, { size: 34, fam: "mono", color: C.navy, a: a * clamp(p2 * 2) });
    withT(X, Y2, p2, p2, 0, () => { const aa = a * clamp(p2 * 2); fillRR(-W / 2, -52, W, 104, 52, "#ffffff", aa, 18); strokeRR(-W / 2, -52, W, 104, 52, C.line, 3, aa);
      if (sw < 1) { const k = 1 + 0.8 * sw; lock(-W / 2 + 64 - 0, 8 - 70 * sw, 0.2 * k, aa * (1 - sw), { col: C.teal2 }); if (sw > 0) { seg(-W / 2 + 34, -30 - 70 * sw, -W / 2 + 94, 30 - 70 * sw, C.red, 7, aa * (1 - sw) * 2); } }
      if (sw > 0) { const k = back(sw); tune(-W / 2 + 64, 0, 0.9 * k, aa * clamp(sw * 2)); }
      T("https://" + FAKE, -W / 2 + 120, 2, { size: 40, weight: 700, color: C.mut, align: "left", a: aa }); });
    const ga = a * clamp(pop(t, g0 + 0.5, 0.45) * 2); if (ga > 0) T("Google شالت القفل 🔒✗", X, Y2 + 110, { size: 40, color: C.navy, a: ga }); }
  // why: most people misread it (Google's study: 11% got it right)
  const st = pop(t, AT(9, "أغلب") - 0.15, 0.5); if (st > 0) withT(X, 1290, st, st, 0, () => { const aa = a * clamp(st * 2); fillRR(-380, -110, 760, 220, 40, C.redSoft, aa, 12);
    T("11%", -210, -6, { size: 110, fam: "mono", color: C.red, a: aa }); T("بس فهموا معناه", 110, -26, { size: 46, color: C.red, a: aa }); T("حسب دراسة Google", 110, 40, { size: 30, color: C.navy, a: aa * 0.8 }); });
};
// ---------------------------------------------------------------- the stage: hook art, the table, the seedling
SCENES.stage = (t) => {
  hookArt(t); table(t, tableA(t));
  const ea = 1 - eio(P(t, L0(11) - 0.2, 0.5)); if (ea <= 0) return;
  const pose = t < L0(1) - 0.2 ? "confused" : t < L0(2) - 0.2 ? "board" : t < L0(7) - 0.2 ? "inspect" : t < L0(8) - 0.2 ? "clipboard" : t < L0(9) - 0.2 ? "inspect" : t < L0(10) - 0.2 ? "shrug" : "clipboard";
  const sw = [L0(1), L0(2), L0(7), L0(8), L0(9), L0(10)].reduce((m, x) => Math.max(m, imp(t, x - 0.2, 0.4)), 0);
  SEED(pose, 150, 1880 - 40 * sw, 380, ea, { sy: 1 + 0.06 * sw });
};
// ---------------------------------------------------------------- the rating (same card as #1/#2): the needle stops on «كاذبة»
SCENES.rate = (t) => {
  const s0 = L0(10) - 0.3, s1 = L0(11) - 0.2; if (t < s0 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  fillRR(70, 650, 940, 560, 48, "#ffffff", a * 0.97, 40); strokeRR(70, 650, 940, 560, 48, hexA(C.red, 0.5), 4, a); T("تصنيف الكذبة", 540, 730, { size: 52, color: C.navy, a });
  const X0 = 140, W0 = 800, Y0 = 830; [["كاذبة ✗", C.red], ["تسويقية 📢", C.gold], ["صحيحة ✓", C.teal]].forEach(([s, col], i) => { fillRR(X0 + i * (W0 / 3) + 6, Y0, W0 / 3 - 12, 60, 30, hexA(col, 0.85), a); T(s, X0 + (i + 0.5) * (W0 / 3), Y0 + 100, { size: 34, color: C.navy, a }); });
  const tk = AT(10, "كاذبه", "كاذبة"), u = eio(P(t, L0(10) + 0.2, Math.max(0.6, tk - L0(10) - 0.1))), wob = Math.sin(t * 14) * 30 * (1 - u), nx = lerp(X0 + W0 - 40, X0 + W0 / 6, u) + wob;
  poly([[nx - 22, Y0 - 46], [nx + 22, Y0 - 46], [nx, Y0 - 6]], null, 0, a, true, C.navy); circle(nx, Y0 - 58, 14, C.navy, a);
  const st = AT(10, "يحمي") - 0.05, k = P(t, st, 0.28), sk = imp(t, st + 0.28, 0.4) * Math.sin(t * 60) * 10;
  if (k > 0) withT(540 + sk, 1090, lerp(2.2, 1, eio(k)), lerp(2.2, 1, eio(k)), -0.1, () => { strokeRR(-350, -70, 700, 140, 24, C.red, 11, a * clamp(k * 2)); strokeRR(-336, -56, 672, 112, 16, C.red, 4, a * clamp(k * 2)); T("بيحمي الطريق… مو الموقع", 0, 6, { size: 50, color: C.red, a: a * clamp(k * 2) }); });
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
  ev(0.02, "hit"); ev(0.05, "pop"); ev(AT(0, "الرابط") - 0.25, "swish", 1); ev(AT(0, "الرابط") + 0.35, "card", 0); ev(AT(0, "آمن") - 0.1, "pop", 1); ev(AT(0, "زرعها") - 0.55, "swish", 2); ev(AT(0, "زرعها"), "no", 0);
  ev(L0(1) - 0.35, "swish", 0); for (let i = 0; i < 4; i++) ev(AT(1, "رأيت", "القفل") - 0.15 + i * 0.12, "card", i);
  ev(L0(2) - 0.1, "pop", 2); ev(L0(2) + 0.1, "swish", 1);
  ROWS.forEach((r, i) => { ev(revealT(r), "pop", i); ev(revealT(r) + 0.35, r.ok ? "found" : "no", i); });
  ev(L0(7) - 0.25, "swish", 2); ev(AT(7, "ظرف") - 0.1, "pop", 1); ev(AT(7, "مختوم") + 0.25, "hit"); ev(AT(7, "يحمي") - 0.1, "swish", 3); ev(AT(7, "الطريق"), "found", 2); ev(AT(7, "لكنه") + 0.1, "no", 2); ev(AT(7, "سيفتحها") - 0.2, "card", 3);
  ev(L0(8) - 0.25, "swish", 1); ev(AT(8, "بالقفل") - 0.1, "pop", 2); for (let i = 0; i < 4; i++) ev(AT(8, "اقرأ") + i * 0.1, "tick", i); ev(AT(8, "اسم") - 0.1, "pop", 3); ev(AT(8, "حرفا") + 0.15, "no", 4);
  ev(L0(9) - 0.25, "swish", 3); ev(AT(9, "المتصفحات") - 0.15, "pop"); ev(AT(9, "آمن") - 0.15, "found", 3); ev(AT(9, "أزالته") - 0.2, "pop", 1); ev(AT(9, "أزالته") + 0.25, "swish", 2); ev(AT(9, "أغلب") - 0.15, "no", 3);
  ev(L0(10) + 0.2, "swish", 3); ev(AT(10, "يحمي") + 0.23, "hit"); ev(AT(10, "يحمي") + 0.25, "found", 9);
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
