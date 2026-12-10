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
