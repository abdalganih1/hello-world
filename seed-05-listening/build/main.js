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
