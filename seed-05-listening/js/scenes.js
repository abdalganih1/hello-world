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
// مين زرعها براسك؟ #5 · «هل هاتفك يتنصّت عليك؟». Same layout as #1-#4: hook (the owner's question, then the story: you talked
// about headphones and their ad showed up), the table (the lie's claim next to the truth: the microphone, the ad, the timing),
// the check (the coloured dot at the top of the screen), who planted it (puzzling timing + ads that know you), the takeaway
// («هاتفك لا يحتاج أن يسمعك… فهو يعرفك من نشاطك»), the next lie + follow.
// Lines: 0 hook question · 1 the story · 2 mic · 3 the ad · 4 the timing · 5 the dot · 6 who · 7 takeaway · 8 next + follow
"use strict";
window.EPISODE = 5;
window.BADGE_AT = () => L0(2);
const SEED = (pose, x, y, h, a = 1, o = {}) => K(pose, x, y, h, { a, bob: 1.2, ...o });
// ---------- the table
const HY = 560, RY0 = 730, RP = 210, RH = 180;
const COL = { who: { x: 890, w: 270 }, lie: { x: 578, w: 320 }, tru: { x: 226, w: 344 } };
const TB = 2; // the table's first line
const ROWS = [
  { ic: "🎙️", lab: "الميكروفون", li: 2, w: "ولم", l: "يسجّل كلامك", s: "لا دليل", sub: "فحصوا 17 ألف تطبيق", good: 1 },
  { ic: "🎯", lab: "الإعلان", li: 3, w: "بحثك", l: "سمع صوتك", s: "عرف نشاطك", sub: "بحث · مشاهدة · موقع", good: 1 },
  { ic: "🧠", lab: "التوقيت", li: 4, w: "وتنسى", l: "دليل قاطع", s: "صدفة نتذكّرها", sub: "وننسى مئات الإعلانات", good: 1 },
];
const ry = (i) => RY0 + i * RP;
const revealT = (r) => AT(r.li, r.w) - 0.1;
const tableA = (t) => P(t, L0(TB) - 0.35, 0.4) * (1 - P(t, L0(TB + 3) - 0.3, 0.35));
function pill(x, y, s, col, a, sz = 36) { const w = measure(s, sz) + 56; fillRR(x - w / 2, y - 32, w, 64, 32, col, a, 12); T(s, x, y + 3, { size: sz, color: "#fff", a }); }
function table(t, a) {
  if (a <= 0) return;
  // the frame + column headers
  fillRR(30, HY - 52, 1020, ROWS.length * RP + 112, 40, "#ffffff", a * 0.92, 26);
  const hl = pop(t, L0(TB) - 0.1, 0.45), ht = pop(t, L0(TB) + 0.1, 0.45);
  T("ماذا؟", COL.who.x + 6, HY + 4, { size: 40, color: C.navy, a: a * clamp(P(t, L0(TB) - 0.2, 0.3)) });
  withT(COL.lie.x, HY, hl, hl, 0, () => pill(0, 0, "✗ الكذبة تقول", C.red, a * clamp(hl * 2)));
  withT(COL.tru.x, HY, ht, ht, 0, () => pill(0, 0, "✓ الحقيقة", C.teal, a * clamp(ht * 2)));
  ROWS.forEach((r, i) => {
    const y = ry(i), ra = a * clamp(P(t, L0(TB) - 0.1 + i * 0.12, 0.3)); if (ra <= 0) return;
    const on = win(t, revealT(r) - 0.2, i < ROWS.length - 1 ? revealT(ROWS[i + 1]) - 0.2 : L1(TB + 2) + 0.3, 0.2), rv = t >= revealT(r);
    // the row's focus band while its line plays
    if (on > 0) fillRR(42, y - RH / 2 - 8, 996, RH + 16, 30, hexA(C.navy, 0.06), ra * on);
    if (i) seg(70, y - RP / 2, 1010, y - RP / 2, hexA(C.navy, 0.08), 3, ra);
    // who: icon + name
    T(r.ic, COL.who.x + 6, y - 28, { size: 58, a: ra }); T(r.lab, COL.who.x + 6, y + 48, { size: r.lab.length > 9 ? 28 : 34, color: C.navy, a: ra });
    // the lie's cell: the claim on every row, filled as line 1 starts
    const lp = pop(t, L0(TB) + 0.05 + i * 0.12, 0.4), la = ra * clamp(lp * 2), X = COL.lie.x, Wl = COL.lie.w;
    withT(X, y, lp, lp, 0, () => { fillRR(-Wl / 2, -RH / 2 + 18, Wl, RH - 36, 26, "#fdf0f2", la); strokeRR(-Wl / 2, -RH / 2 + 18, Wl, RH - 36, 26, hexA(C.red, 0.35), 3, la); T(r.l, 0, 4, { size: 38, color: C.red, a: la }); });
    // the truth's cell: «؟» until its line, then the answer
    const Xt = COL.tru.x, Wt = COL.tru.w;
    if (!rv) { const qa = ra * clamp(P(t, L0(TB) + 0.25 + i * 0.1, 0.3)); fillRR(Xt - Wt / 2, y - RH / 2 + 18, Wt, RH - 36, 26, hexA(C.teal, 0.07), qa); T("؟", Xt, y + 8, { size: 64, color: hexA(C.teal, 0.45), a: qa }); }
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
  // the tally: how many of the lie's claims fell
  const seen = ROWS.filter((r) => !r.ok && t >= revealT(r) + 0.35).length, ta = a * P(t, revealT(ROWS[0]) + 0.2, 0.3);
  if (ta > 0) { const bump = ROWS.reduce((m, r) => Math.max(m, imp(t, revealT(r) + 0.35, 0.4)), 0), s = 1 + 0.12 * bump;
    withT(610, 1350, s, s, 0, () => { fillRR(-290, -50, 580, 100, 50, C.red, ta, 20); T(`✗ الكذبة أخطأت: ${seen} من ${ROWS.length}`, 0, 4, { size: 44, color: "#fff", a: ta }); }); }
}
// ---------- drawings for this episode
const ORANGE = "#ff9f1c";
// the phone: o.ad 0..1 an ad card on the screen, o.dot 0..1 the orange microphone dot, o.ears 0..1 ears on both sides,
// o.q 0..1 a red «؟» badge, o.mic 0..1 the microphone glyph on the screen
function phone(x, y, s, a, rot = 0, o = {}) { if (a <= 0) return;
  withT(x, y, s, s, rot, () => {
    // ears behind the phone, wiggling while they listen
    const ea = o.ears || 0; if (ea > 0) { const wg = Math.sin(NOW * 9) * 0.08;
      [-1, 1].forEach((d) => { const k = back(ea, 1.8); withT(d * (150 + 30 * k), -20, d * k, k, d * wg, () => T("👂", 0, 0, { size: 120, a: a * clamp(ea * 2) }));
        for (let r = 0; r < 3; r++) { const u = (NOW * 1.3 + r / 3) % 1; A(a * ea * (1 - u)); ctx.beginPath(); ctx.arc(d * 230, -20, 30 + u * 70, d > 0 ? -0.7 : Math.PI - 0.7, d > 0 ? 0.7 : Math.PI + 0.7); ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.stroke(); } }); }
    fillRR(-130, -250, 260, 500, 44, C.navy, a, 24); fillRR(-114, -226, 228, 452, 32, "#eef8fa", a);
    fillRR(-36, -216, 72, 18, 9, C.navy, a); fillRR(-50, 204, 100, 8, 4, hexA(C.navy, 0.25), a);
    T("9:41", -72, -205, { size: 20, fam: "mono", color: C.navy, a });
    // the orange dot in the status bar, with a pulse
    const dt = o.dot || 0; if (dt > 0) { const pu = (NOW * 1.6) % 1; ring(78, -207, 9 + pu * 22, hexA(ORANGE, 0.7), 3, a * dt * (1 - pu)); circle(78, -207, 9 * back(dt, 2), ORANGE, a * clamp(dt * 2)); }
    // the ad card
    const ad = o.ad || 0; if (ad > 0) { const k = back(ad, 1.5), q = a * clamp(ad * 2); withT(0, lerp(60, 0, eo(ad)), k, k, 0, () => {
      fillRR(-96, -150, 192, 300, 24, "#ffffff", q, 14); fillRR(-96, -150, 192, 160, 24, C.tealSoft, q); fillRR(-96, -20, 192, 30, 0, C.tealSoft, q);
      halo(0, -70, 90, hexA(C.teal, 0.45), q); T("🎧", 0, -64, { size: 100, a: q });
      fillRR(30, -140, 58, 30, 15, C.navy, q); T("إعلان", 59, -124, { size: 18, color: "#fff", a: q });
      T("سمّاعات لاسلكية", 0, 44, { size: 24, color: C.navy, a: q });
      fillRR(-70, 82, 140, 44, 22, C.teal, q); T("تسوّق الآن", 0, 105, { size: 22, color: "#fff", a: q }); }); }
    else if (!o.blank) { for (let i = 0; i < 4; i++) fillRR(-86, -150 + i * 70, 172 - (i % 2) * 50, 40, 14, hexA(C.teal, 0.14 + 0.05 * (i % 2)), a); }
    const mi = o.mic || 0; if (mi > 0) { const k = back(mi, 1.6); withT(0, 0, k, k, 0, () => { circle(0, 0, 80, hexA(ORANGE, 0.18), a * clamp(mi * 2)); T("🎙️", 0, 6, { size: 96, a: a * clamp(mi * 2) }); }); }
    const qq = o.q || 0; if (qq > 0) { const k = back(qq, 1.8); withT(130, -230, k, k, 0, () => { circle(0, 0, 46, C.red, a * clamp(qq * 2), 12); T("؟", 0, 6, { size: 60, color: "#fff", a: a * clamp(qq * 2) }); }); }
  });
}
// a chat bubble with the headphones and sound bars (someone talking about them)
function talkBubble(x, y, s, a, t) { if (a <= 0) return; withT(x, y, s, s, 0, () => {
  fillRR(-190, -130, 380, 230, 46, "#ffffff", a, 20); strokeRR(-190, -130, 380, 230, 46, hexA(C.teal, 0.6), 4, a); poly([[90, 98], [150, 98], [160, 160]], null, 0, a, true, "#ffffff"); seg(90, 100, 160, 160, hexA(C.teal, 0.6), 4, a); seg(150, 100, 160, 160, hexA(C.teal, 0.6), 4, a);
  halo(-40, -20, 120, hexA(C.teal, 0.35), a); T("🎧", -40, -14, { size: 120, a });
  for (let i = 0; i < 4; i++) { const h = 18 + 34 * Math.abs(Math.sin(t * 7 + i * 1.3)); fillRR(80 + i * 22, -14 - h / 2, 12, h, 6, C.teal, a); }
  T("🗣️", -150, 70, { size: 54, a }); }); }
function chip(x, y, s, bg, fg, a, sz = 34, k = 1) { if (a <= 0 || k <= 0) return; const w = measure(s, sz) + 56; withT(x, y, k, k, 0, () => { fillRR(-w / 2, -32, w, 64, 32, bg, a, 12); T(s, 0, 3, { size: sz, color: fg, a }); }); }
function popPill(t, t0, x, y, w, h, s, bg, fg, a, sz = 36) { const k = pop(t, t0, 0.45); if (k <= 0) return; withT(x, y, k, k, 0, () => { fillRR(-w / 2, -h / 2, w, h, h / 2, bg, a * clamp(k * 2), 12); T(s, 0, 3, { size: sz, color: fg, a: a * clamp(k * 2) }); }); }
function stamp(x, y, txt, t, t0, a, w = 640, sz = 64) { const k = P(t, t0, 0.28); if (k <= 0) return; const sk = imp(t, t0 + 0.28, 0.4) * Math.sin(t * 60) * 10, s = lerp(2.2, 1, eio(k));
  withT(x + sk, y, s, s, -0.1, () => { fillRR(-w / 2, -72, w, 144, 24, "#ffffff", a * clamp(k * 2) * 0.9); strokeRR(-w / 2, -72, w, 144, 24, C.red, 11, a * clamp(k * 2)); strokeRR(-w / 2 + 14, -58, w - 28, 116, 16, C.red, 4, a * clamp(k * 2)); T(txt, 0, 6, { size: sz, color: C.red, a: a * clamp(k * 2) }); }); }

// ---------- hook: the phone grows ears on «يتنصّت»… then the story: you talk about headphones, minutes later their ad appears
const tEar = () => AT(0, "يتنصت", "يَتَنَصَّت") - 0.1, tTalk = () => L0(1) - 0.1, tMin = () => AT(1, "دقائق", "دَقائِق") - 0.1, tAd = () => AT(1, "ظهر", "ظَهَرَ") - 0.1;
function hookArt(t) { const a = 1 - P(t, L0(2) - 0.35, 0.35); if (a <= 0) return;
  const mv = eio(P(t, tTalk() - 0.1, 0.5)), ears = clamp(P(t, tEar(), 0.35)) * (1 - P(t, tTalk() - 0.2, 0.3));
  // the phone: centre, then it moves right to make room for the conversation
  const x = lerp(540, 750, mv), y = lerp(980, 1010, mv), s = lerp(1.35, 0.95, mv);
  if (t < tTalk()) halo(540, 980, 420, hexA(C.red, 0.12 * ears), a);
  phone(x, y, s, a, 0, { ears, q: P(t, tEar() + 0.25, 0.4) * (1 - P(t, tTalk() - 0.2, 0.3)), ad: P(t, tAd(), 0.45), blank: 0 });
  // the conversation bubble (left) and the clock between them
  const tb = pop(t, tTalk(), 0.5); if (tb > 0) talkBubble(300, 760, 0.85 * tb, a * clamp(tb * 2), t);
  const ck = pop(t, tMin(), 0.45); if (ck > 0) { withT(330, 1130, ck, ck, 0, () => { circle(0, 0, 92, "#ffffff", a * clamp(ck * 2), 16); ring(0, 0, 80, C.navy, 8, a * clamp(ck * 2));
      const an = (t - tMin()) * 4; seg(0, 0, Math.sin(an) * 56, -Math.cos(an) * 56, C.teal, 8, a); seg(0, 0, Math.sin(an / 12) * 38, -Math.cos(an / 12) * 38, C.navy, 9, a); circle(0, 0, 10, C.navy, a); });
    chip(330, 1270, "⏱️ بعد دقائق", C.navy, "#fff", a * clamp(ck * 2), 32, ck); }
  // the dotted link «talk → ad» and the ding on «ظهر»
  const lk = P(t, tAd() + 0.2, 0.4); if (lk > 0) for (let i = 0; i < 8; i++) { const u = i / 7; if (u > lk) break; circle(lerp(430, 640, u), lerp(860, 900, u) - Math.sin(u * Math.PI) * 50, 7, C.red, a); }
  if (t >= tAd()) { sparkle(750, 1000, tAd() + 0.2, { n: 18, r: 220 }); const r = imp(t, tAd() + 0.1, 0.7); ring(750, 1010, 150 + 160 * (1 - r), hexA(C.red, 0.55), 8 * r + 1, a * r); }
}

// ---------- the check: the coloured dot in the status bar, magnified
SCENES.tip = (t) => {
  const s0 = L0(5) - 0.25, s1 = L0(6) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const tD = AT(5, "النقطة", "النُّقْطَة") - 0.15, tM = AT(5, "الميكروفون", "المِيكْروفون") - 0.2, k = pop(t, s0 + 0.05, 0.5);
  phone(540, 1030, 1.15 * k, a * clamp(k * 2), 0, { dot: P(t, tD, 0.4), mic: P(t, tM, 0.45), blank: 1 });
  // the magnifier over the dot
  const mg = pop(t, tD + 0.3, 0.5); if (mg > 0) { const q = a * clamp(mg * 2), gx = 830, gy = 640;
    seg(540 + 78 * 1.15, 1030 - 207 * 1.15, gx - 60, gy + 60, hexA(C.navy, 0.35), 4, q);
    withT(gx, gy, mg, mg, 0, () => { circle(0, 0, 112, "#ffffff", q, 18); ring(0, 0, 112, C.navy, 12, q); seg(80, 80, 140, 140, C.navy, 22, q);
      const pu = (t * 1.6) % 1; ring(0, 0, 34 + pu * 50, hexA(ORANGE, 0.7), 5, q * (1 - pu)); circle(0, 0, 34, ORANGE, q); }); }
  chip(380, 1410, "🟠 آيفون", "#ffffff", C.navy, a, 42, pop(t, tD + 0.6, 0.45));
  chip(720, 1410, "🟢 أندرويد", "#ffffff", C.navy, a, 42, pop(t, tD + 0.8, 0.45));
};
// ---------- who planted it: a puzzling coincidence of timing… and ads that know you (searches, views, location, friends)
const DATA = [["🔍", "بحثك"], ["📺", "مشاهداتك"], ["📍", "موقعك"], ["👥", "أصدقاؤك"]];
SCENES.who = (t) => {
  const s0 = L0(6) - 0.25, s1 = L0(7) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const tT = AT(6, "توقيت", "تَوْقيت") - 0.15, tA = AT(6, "وإعلانات", "وَإِعْلانات") - 0.15, tK = AT(6, "أكثر", "أَكْثَر") - 0.1;
  // the timing: a clock with a red «؟», shrinking aside when the ads come in
  const ck = pop(t, tT, 0.45), sh = eio(P(t, tA, 0.5)); if (ck > 0) { const cx = lerp(540, 220, sh), cy = lerp(900, 640, sh), cs = ck * lerp(1.3, 0.75, sh);
    withT(cx, cy, cs, cs, 0, () => { const q = a * clamp(ck * 2); circle(0, 0, 110, "#ffffff", q, 18); ring(0, 0, 96, C.navy, 10, q); const an = t * 3; seg(0, 0, Math.sin(an) * 66, -Math.cos(an) * 66, C.teal, 8, q); circle(0, 0, 11, C.navy, q);
      circle(84, -84, 34, C.red, q, 8); T("؟", 84, -80, { size: 42, color: "#fff", a: q }); }); }
  // the ad in the middle, fed by the data chips around it
  const ad = pop(t, tA, 0.5); if (ad > 0) { const q = a * clamp(ad * 2), CX = 600, CY = 1000;
    DATA.forEach(([ic, lab], i) => { const [x, y] = [[300, 860], [880, 800], [890, 1160], [320, 1240]][i], k = pop(t, tA + 0.15 + i * 0.18, 0.4); if (k <= 0) return;
      for (let j = 0; j < 6; j++) { const u = ((t - tA) * 0.9 + j / 6) % 1; circle(lerp(x, CX, u), lerp(y, CY, u), 7, hexA(C.teal, 0.8), q * k * (1 - u)); }
      withT(x, y, k, k, 0, () => { circle(0, 0, 66, "#ffffff", q, 14); ring(0, 0, 66, hexA(C.teal, 0.5), 3, q); T(ic, 0, -6, { size: 54, a: q }); });
      T(lab, x, y + 98, { size: 30, color: C.navy, a: q * clamp(k * 2) }); });
    const bump = 1 + 0.08 * imp(t, tK, 0.5); phone(CX, CY, 0.8 * ad * bump, q, 0, { ad: 1 });
    if (t >= tK) { const r = imp(t, tK, 0.7); ring(CX, CY, 220 + 120 * (1 - r), hexA(C.teal, 0.55), 8 * r + 1, a * r); } }
};
// ---------------------------------------------------------------- the stage: hook art, the table, the seedling
SCENES.stage = (t) => {
  hookArt(t); table(t, tableA(t));
  const ea = 1 - eio(P(t, L0(8) - 0.2, 0.5)); if (ea <= 0) return;
  const pose = t < L0(2) - 0.2 ? "confused" : t < L0(5) - 0.2 ? "inspect" : t < L0(6) - 0.2 ? "board" : t < L0(7) - 0.2 ? "shrug" : "clipboard";
  const sw = [L0(2), L0(5), L0(6), L0(7)].reduce((m, x) => Math.max(m, imp(t, x - 0.2, 0.4)), 0);
  SEED(pose, 150, 1880 - 40 * sw, 380, ea, { sy: 1 + 0.06 * sw });
};
// ---------------------------------------------------------------- the takeaway: the microphone struck out, the activity ticked, stamp «✗ كذبة»
SCENES.speed = (t) => {
  const s0 = L0(7) - 0.3, s1 = L0(8) - 0.2; if (t < s0 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  const tS = AT(7, "يسمعك", "يَسْمَعك") - 0.1, tN = AT(7, "نشاطك", "نَشاطك") - 0.15;
  // left: the microphone card, crossed out on «يسمعك»
  const mk = pop(t, s0 + 0.05, 0.45); if (mk > 0) { const q = a * clamp(mk * 2); withT(290, 820, mk, mk, 0, () => { fillRR(-190, -190, 380, 380, 50, "#ffffff", q, 18); strokeRR(-190, -190, 380, 380, 50, hexA(C.red, 0.35), 3, q); T("🎙️", 0, -20, { size: 150, a: q }); T("صوتك", 0, 130, { size: 40, color: C.navy, a: q }); });
    if (t >= tS) { const x = eio(P(t, tS, 0.3)); seg(150, 680, lerp(150, 430, x), lerp(680, 960, x), C.red, 14, a); seg(430, 680, lerp(430, 150, x), lerp(680, 960, x), C.red, 14, a * clamp(x * 2 - 1)); } }
  // right: the activity card, ticked on «نشاطك»
  const nk = pop(t, s0 + 0.2, 0.45); if (nk > 0) { const q = a * clamp(nk * 2), lit = P(t, tN, 0.4); withT(790, 820, nk, nk, 0, () => { fillRR(-190, -190, 380, 380, 50, lit > 0 ? "#e9f7f6" : "#ffffff", q, 18); strokeRR(-190, -190, 380, 380, 50, hexA(C.teal, 0.3 + 0.5 * lit), 3 + 3 * lit, q);
      DATA.forEach(([ic], i) => T(ic, (i % 2 ? -70 : 70), (i < 2 ? -80 : 40), { size: 80, a: q }));
      T("نشاطك", 0, 150, { size: 40, color: C.teal2, a: q });
      const k = pop(t, tN + 0.2, 0.45); withT(150, -150, k, k, 0, () => { circle(0, 0, 40, C.teal, q * clamp(k * 2), 10); T("✓", 0, 4, { size: 46, color: "#fff", a: q * clamp(k * 2) }); }); });
    if (t >= tN + 0.2) sparkle(790, 820, tN + 0.2, { n: 16, r: 240 }); }
  T("≠", 540, 830, { size: 90, fam: "mono", color: C.red, a: a * P(t, tS + 0.2, 0.3) });
  stamp(540, 1240, "✗ كذبة", t, tS + 0.45, a, 460, 76);
};
// ---------------------------------------------------------------- the end: the seedling pulls the lie out by its roots, then the follow card
SCENES.outro = (t) => {
  const s0 = L0(8); if (t < s0 - 0.3) return; const e = eo(P(t, s0 - 0.2, 0.5)), tf = AT(8, "تابع") - 0.45, XO = 1 - eio(P(t, tf, 0.35));
  if (XO > 0) { const pull = Math.sin(t * 22) * 6 * (t < tf ? 1 : 0); SEED("uproot", 540 + pull, 1700 + (1 - e) * 600, 760, XO); }
  if (t > tf) SEED("shrug", 540, 1780 + (1 - eo(P(t, tf, 0.5))) * 500, 640, 1);
  followOutro(t, 8);
};
SCENES.order = ["stage", "tip", "who", "speed", "outro"];
window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); ev(0.05, "pop"); ev(tEar(), "pop", 1); ev(tEar() + 0.25, "no", 0); ev(tTalk() - 0.1, "swish", 1); ev(tTalk(), "pop", 2); ev(tMin(), "card", 1);
  for (let i = 0; i < 6; i++) ev(tMin() + 0.15 + i * 0.16, "tick", i); ev(tAd(), "pop", 3); ev(tAd() + 0.1, "found", 1); ev(tAd() + 0.25, "no", 1);
  ev(L0(TB) - 0.35, "swish", 0); for (let i = 0; i < ROWS.length; i++) ev(L0(TB) + 0.05 + i * 0.12, "card", i);
  ROWS.forEach((r, i) => { ev(revealT(r), "pop", i); ev(revealT(r) + 0.35, r.ok ? "found" : "no", i); });
  { const tD = AT(5, "النقطة", "النُّقْطَة") - 0.15, tM = AT(5, "الميكروفون", "المِيكْروفون") - 0.2; ev(L0(5) - 0.25, "swish", 1); ev(L0(5) - 0.2, "card", 0); ev(tD, "pop", 0); ev(tD + 0.3, "found", 0); ev(tM, "pop", 1); ev(tD + 0.6, "card", 1); ev(tD + 0.8, "card", 2); }
  { const tT = AT(6, "توقيت", "تَوْقيت") - 0.15, tA = AT(6, "وإعلانات", "وَإِعْلانات") - 0.15, tK = AT(6, "أكثر", "أَكْثَر") - 0.1; ev(L0(6) - 0.25, "swish", 3); ev(tT, "pop", 0); ev(tT + 0.3, "no", 2); ev(tA, "swish", 2); for (let i = 0; i < 4; i++) ev(tA + 0.15 + i * 0.18, "pop", i); ev(tK, "found", 2); }
  { const tS = AT(7, "يسمعك", "يَسْمَعك") - 0.1, tN = AT(7, "نشاطك", "نَشاطك") - 0.15; ev(L0(7) - 0.3, "swish", 3); ev(L0(7) - 0.25, "card", 0); ev(L0(7) - 0.1, "card", 1); ev(tS, "no", 3); ev(tN + 0.2, "found", 2); ev(tS + 0.73, "hit"); ev(tS + 0.75, "no", 4); }
  { const tf = AT(8, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(8, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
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
