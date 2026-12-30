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
    else if (o.wave) { const w = o.wave; circle(0, -150, 14, C.red, a * w * (0.6 + 0.4 * Math.sin(NOW * 8)));
      for (let i = 0; i < 9; i++) { const h = 30 + 120 * Math.abs(Math.sin(NOW * 6 + i * 0.9)) * (0.5 + 0.5 * rnd(i)); fillRR(-88 + i * 22 - 6, -h / 2, 12, h, 6, C.red, a * w); }
      T("يسمعك؟", 0, 140, { size: 30, color: C.red, a: a * w }); }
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
  const sk = imp(t, tEar() + 0.05, 0.5) * Math.sin(t * 70) * 14;
  phone(x + sk, y, s, a, 0, { ears, wave: 1 - P(t, tAd() - 0.1, 0.2), q: P(t, tEar() + 0.25, 0.4) * (1 - P(t, tTalk() - 0.2, 0.3)), ad: P(t, tAd(), 0.45), blank: 0 });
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

// ---------- line 2 · the study: a wall of apps, a counter racing to 17,000, a scan… and the result: zero
const PAL = [C.teal, C.teal2, C.navy, "#ff9f1c", C.red, "#7b61ff", "#2bb673", "#f6b73c"];
SCENES.study = (t) => {
  const s0 = L0(2) - 0.25, s1 = L0(3) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  const tZ = AT(2, "ولم") - 0.1, COLS = 9, ROWS_ = 8, TS = 84, GP = 18, X0 = 90 + TS / 2, Y0 = 640 + TS / 2, dim = 1 - 0.75 * P(t, tZ, 0.3);
  const scan = lerp(600, 1460, eio(P(t, s0 + 0.7, Math.max(0.6, tZ - s0 - 0.8))));
  for (let r = 0; r < ROWS_; r++) for (let c = 0; c < COLS; c++) { const i = r * COLS + c, k = pop(t, s0 + 0.05 + rnd(i * 3 + 5) * 1.5, 0.35); if (k <= 0) continue;
    const x = X0 + c * (TS + GP), y = Y0 + r * (TS + GP), col = PAL[i % PAL.length], q = a * dim * clamp(k * 2);
    withT(x, y, k, k, 0, () => { fillRR(-TS / 2, -TS / 2, TS, TS, 22, col, q, 6); const g = i % 3; if (g === 0) circle(0, 0, 20, "#ffffff", q * 0.9); else if (g === 1) fillRR(-22, -8, 44, 16, 8, "#ffffff", q * 0.9); else { fillRR(-18, -18, 36, 36, 9, "#ffffff", q * 0.35); circle(0, 0, 10, "#ffffff", q); }
      if (y < scan - 40) { fillRR(-TS / 2, -TS / 2, TS, TS, 22, "#ffffff", q * 0.55); T("✓", 0, 4, { size: 40, color: C.teal, a: q }); } }); }
  // the scanning beam
  if (t > s0 + 0.7 && t < tZ) { halo(540, scan, 160, hexA(C.teal, 0.25), a); seg(70, scan, 1010, scan, C.teal, 6, a); }
  // the counter
  const n = Math.round(17000 * eio(P(t, s0 + 0.1, Math.max(0.8, tZ - s0 - 0.3)))), ck = pop(t, s0 + 0.05, 0.4);
  chip(540, 560, `🔎 ${n.toLocaleString("en-US")} تطبيق`, C.navy, "#fff", a, 40, ck * (1 + 0.04 * Math.sin(t * 30) * (t < tZ ? 1 : 0)));
  // the result: zero
  const zk = pop(t, tZ, 0.5); if (zk > 0) { const q = a * clamp(zk * 2); withT(540, 1030, zk, zk, 0, () => { fillRR(-300, -230, 600, 460, 60, "#ffffff", q, 40); strokeRR(-300, -230, 600, 460, 60, C.teal, 6, q);
      T("0", 0, -40, { size: 260, fam: "mono", color: C.teal, a: q }); T("🎙️ تطبيق يتنصّت", 0, 150, { size: 48, color: C.navy, a: q }); });
    sparkle(540, 1030, tZ + 0.1, { n: 30, r: 420 }); const r = imp(t, tZ, 0.8); ring(540, 1030, 260 + 220 * (1 - r), hexA(C.teal, 0.55), 10 * r + 1, a * r); }
};
// ---------- line 3 · your profile: the search, the video and the place fly into «ملفّك»… not your voice
function searchBar(x, y, s, a, txt, t, t0) { if (a <= 0) return; withT(x, y, s, s, 0, () => { fillRR(-320, -50, 640, 100, 50, "#ffffff", a, 18); strokeRR(-320, -50, 640, 100, 50, hexA(C.teal, 0.6), 4, a); T("🔍", 270, 4, { size: 44, a });
  const ws = txt.split(" "), n = Math.min(ws.length, Math.floor((t - t0) / 0.22) + 1), shown = ws.slice(0, Math.max(0, n)).join(" "); T(shown, 30, 4, { size: 42, color: C.navy, a });
  if (Math.floor(t * 3) % 2 === 0) { const w = measure(shown, 42); fillRR(30 - w / 2 - 12, -24, 5, 48, 2, C.teal, a); } }); }
function videoCard(x, y, s, a, t) { if (a <= 0) return; withT(x, y, s, s, 0, () => { fillRR(-200, -120, 400, 240, 30, C.navy, a, 18); halo(0, -10, 120, hexA(C.teal, 0.4), a); T("🎧", -40, -10, { size: 110, a });
  circle(90, -10, 42, "#ffffff", a * 0.92); poly([[78, -34], [78, 14], [112, -10]], null, 0, a, true, C.navy); fillRR(-170, 86, 340, 10, 5, "rgba(255,255,255,0.25)", a); fillRR(-170, 86, 340 * (((t * 0.4) % 1)), 10, 5, C.red, a); }); }
function mapCard(x, y, s, a, t) { if (a <= 0) return; withT(x, y, s, s, 0, () => { fillRR(-200, -130, 400, 260, 30, "#eaf4ec", a, 18);
  [[-200, -40, 200, -60], [-200, 60, 200, 40], [-80, -130, -50, 130], [70, -130, 100, 130]].forEach(([x1, y1, x2, y2]) => seg(x1, y1, x2, y2, "#ffffff", 16, a));
  const b = Math.abs(Math.sin(t * 5)) * 16; T("📍", 10, -30 - b, { size: 84, a }); T("متجر إلكترونيات", 0, 96, { size: 30, color: C.navy, a }); }); }
SCENES.profile = (t) => {
  const s0 = L0(3) - 0.25, s1 = L0(4) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  const tB = AT(3, "بحثك", "بَحْثك") - 0.15, tV = AT(3, "ومشاهداتك", "وَمُشاهَداتك") - 0.15, tL = AT(3, "وموقعك", "وَمَوْقِعك") - 0.15, tX = AT(3, "صوتك", "صَوْتك") - 0.15;
  // the profile card
  const pk = pop(t, s0 + 0.05, 0.45), PX = 540, PY = 1210, SL = [200, 0, -200]; if (pk > 0) { const q = a * clamp(pk * 2); withT(PX, PY, pk, pk, 0, () => { fillRR(-330, -150, 660, 300, 44, "#ffffff", q, 26); strokeRR(-330, -150, 660, 300, 44, hexA(C.navy, 0.15), 3, q);
      T("📁 ملفّك الإعلاني", 0, -100, { size: 38, color: C.navy, a: q }); SL.forEach((sx) => { strokeRR(sx - 80, -50, 160, 160, 30, hexA(C.teal, 0.45), 3, q); }); }); }
  const items = [[tB, tV, "🔍"], [tV, tL, "📺"], [tL, tX, "📍"]];
  items.forEach(([ta, tb, ic], i) => { const fly = eio(P(t, tb - 0.35, 0.35)), k = pop(t, ta, 0.4); if (k <= 0) return;
    if (fly < 1) { const x = lerp(540, PX + SL[i], fly), y = lerp(760, PY + 30, fly), sc = k * lerp(1, 0.3, fly), q = a * clamp(k * 2) * (1 - 0.3 * fly);
      if (i === 0) searchBar(x, y, sc, q, "سمّاعات لاسلكية", t, ta); else if (i === 1) videoCard(x, y, sc, q, t); else mapCard(x, y, sc, q, t); }
    else { const b = pop(t, tb, 0.4); withT(PX + SL[i], PY + 30, b, b, 0, () => { fillRR(-80, -80, 160, 160, 30, C.tealSoft, a); T(ic, 0, 6, { size: 80, a }); }); } });
  // the target: the meter on the profile fills as the items land
  const filled = items.filter(([, tb]) => t >= tb).length; if (pk > 0 && filled) { const w = 560 * filled / 3; fillRR(PX - 280, PY + 128, 560, 14, 7, hexA(C.navy, 0.08), a); fillRR(PX + 280 - w, PY + 128, w, 14, 7, C.teal, a); }
  // «لا من صوتك»: the microphone, struck out
  const mk = pop(t, tX, 0.4); if (mk > 0) { const q = a * clamp(mk * 2); withT(540, 760, mk, mk, 0, () => { circle(0, 0, 130, "#ffffff", q, 20); ring(0, 0, 130, hexA(C.red, 0.5), 5, q); T("🎙️", 0, 8, { size: 130, a: q }); });
    const x = eio(P(t, tX + 0.15, 0.25)); seg(440, 660, lerp(440, 640, x), lerp(660, 860, x), C.red, 14, a); seg(640, 660, lerp(640, 440, x), lerp(660, 860, x), C.red, 14, a * clamp(x * 2 - 1)); }
};
// ---------- line 4 · memory: a feed of ads scrolls fast, stops on the one that matched… the rest fade, forgotten
const FEED = [["👟", "حذاء رياضي"], ["🍕", "بيتزا"], ["✈️", "رحلات"], ["📚", "كتب"], ["🧴", "عطر"], ["🎮", "ألعاب"], ["🚗", "سيارات"], ["⌚", "ساعة ذكية"], ["🛋️", "أثاث"], ["🎧", "سمّاعات لاسلكية"], ["🥤", "مشروب"], ["📱", "هاتف جديد"], ["👗", "أزياء"], ["🏋️", "نادي رياضي"]];
SCENES.memory = (t) => {
  const s0 = L0(4) - 0.25, s1 = L0(5) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  const tM = AT(4, "طابق", "طابَقَ") - 0.1, tF = AT(4, "وتنسى", "وَتَنْسى") - 0.15, CH = 150, GPF = 22, HI = 9, CY = 990, Y0 = 590, Y1 = 1400;
  const pk = pop(t, s0, 0.4); if (pk <= 0) return;
  // the feed scrolls from far down to the matching card, decelerating onto it
  const u = eo(P(t, s0, Math.max(0.6, tM - s0))), off = lerp(-(CH + GPF) * 7, 0, u);
  ctx.save(); rr(250, Y0, 580, Y1 - Y0, 40); ctx.clip();
  fillRR(250, Y0, 580, Y1 - Y0, 40, hexA(C.navy, 0.04), a);
  FEED.forEach(([ic, lab], i) => { const y = CY + (i - HI) * (CH + GPF) - off; if (y < Y0 - CH || y > Y1 + CH) return; const hi = i === HI, mt = hi ? P(t, tM, 0.3) : 0, fg = hi ? 1 : 1 - 0.7 * P(t, tF, 0.4);
    const q = a * fg; fillRR(280, y - CH / 2, 520, CH, 30, "#ffffff", q, hi ? 20 * mt : 6); if (hi) strokeRR(280, y - CH / 2, 520, CH, 30, C.teal, 3 + 5 * mt, a * (0.3 + 0.7 * mt));
    circle(720, y, 52, hi ? C.tealSoft : "#f1f4f8", q); T(ic, 720, y + 4, { size: 60, a: q }); T(lab, 520, y - 14, { size: 36, color: C.navy, a: q }); T("إعلان", 520, y + 36, { size: 22, color: C.mut, a: q });
    if (!hi && t >= tF) { const k = pop(t, tF + 0.05 * (i % 5), 0.35); withT(330, y, k, k, 0, () => { circle(0, 0, 24, C.red, q * clamp(k * 2) + 0.2 * a); T("✗", 0, 2, { size: 28, color: "#fff", a: a * clamp(k * 2) }); }); }
    if (hi && mt > 0) { const k = pop(t, tM, 0.4); withT(330, y, k, k, 0, () => { circle(0, 0, 30, C.teal, a * clamp(k * 2), 8); T("✓", 0, 3, { size: 34, color: "#fff", a: a * clamp(k * 2) }); }); } });
  ctx.restore();
  if (t >= tM) { const r = imp(t, tM, 0.7); ring(540, CY, 200 + 180 * (1 - r), hexA(C.teal, 0.5), 8 * r + 1, a * r); }
  chip(780, 1470, "✓ واحد تذكّرته", C.teal, "#fff", a, 34, pop(t, tM + 0.3, 0.45));
  chip(470, 1470, "✗ المئات نسيتها", C.red, "#fff", a, 34, pop(t, tF + 0.4, 0.45));
};
// ---------------------------------------------------------------- the stage: hook art, the table, the seedling
SCENES.stage = (t) => {
  hookArt(t);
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
SCENES.order = ["stage", "study", "profile", "memory", "tip", "who", "speed", "outro"];
window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); ev(0.05, "pop"); ev(tEar(), "pop", 1); ev(tEar() + 0.25, "no", 0); ev(tTalk() - 0.1, "swish", 1); ev(tTalk(), "pop", 2); ev(tMin(), "card", 1);
  for (let i = 0; i < 6; i++) ev(tMin() + 0.15 + i * 0.16, "tick", i); ev(tAd(), "pop", 3); ev(tAd() + 0.1, "found", 1); ev(tAd() + 0.25, "no", 1);
  { const s0 = L0(2) - 0.25, tZ = AT(2, "ولم") - 0.1; ev(s0, "swish", 0); for (let i = 0; i < 12; i++) ev(s0 + 0.1 + i * 0.13, "tick", i); ev(s0 + 0.7, "swish", 2); ev(tZ - 0.02, "hit"); ev(tZ, "found", 3); }
  { const s0 = L0(3) - 0.25, tB = AT(3, "بحثك", "بَحْثك") - 0.15, tV = AT(3, "ومشاهداتك", "وَمُشاهَداتك") - 0.15, tL = AT(3, "وموقعك", "وَمَوْقِعك") - 0.15, tX = AT(3, "صوتك", "صَوْتك") - 0.15;
    ev(s0, "swish", 1); ev(s0 + 0.05, "card", 0); [tB, tV, tL].forEach((x, i) => { ev(x, "pop", i); ev([tV, tL, tX][i] - 0.35, "swish", i); ev([tV, tL, tX][i], "card", i + 1); }); for (let i = 0; i < 2; i++) ev(tB + i * 0.22, "tick", i); ev(tX, "pop", 4); ev(tX + 0.15, "no", 2); }
  { const s0 = L0(4) - 0.25, tM = AT(4, "طابق", "طابَقَ") - 0.1, tF = AT(4, "وتنسى", "وَتَنْسى") - 0.15; ev(s0, "swish", 3); for (let i = 0; i < 10; i++) ev(s0 + 0.05 + (tM - s0) * (1 - Math.pow(1 - i / 10, 2)), "tick", i); ev(tM, "found", 1); ev(tM + 0.3, "card", 1); for (let i = 0; i < 5; i++) ev(tF + 0.05 * i, "no", i); ev(tF + 0.4, "card", 2); }
  { const tD = AT(5, "النقطة", "النُّقْطَة") - 0.15, tM = AT(5, "الميكروفون", "المِيكْروفون") - 0.2; ev(L0(5) - 0.25, "swish", 1); ev(L0(5) - 0.2, "card", 0); ev(tD, "pop", 0); ev(tD + 0.3, "found", 0); ev(tM, "pop", 1); ev(tD + 0.6, "card", 1); ev(tD + 0.8, "card", 2); }
  { const tT = AT(6, "توقيت", "تَوْقيت") - 0.15, tA = AT(6, "وإعلانات", "وَإِعْلانات") - 0.15, tK = AT(6, "أكثر", "أَكْثَر") - 0.1; ev(L0(6) - 0.25, "swish", 3); ev(tT, "pop", 0); ev(tT + 0.3, "no", 2); ev(tA, "swish", 2); for (let i = 0; i < 4; i++) ev(tA + 0.15 + i * 0.18, "pop", i); ev(tK, "found", 2); }
  { const tS = AT(7, "يسمعك", "يَسْمَعك") - 0.1, tN = AT(7, "نشاطك", "نَشاطك") - 0.15; ev(L0(7) - 0.3, "swish", 3); ev(L0(7) - 0.25, "card", 0); ev(L0(7) - 0.1, "card", 1); ev(tS, "no", 3); ev(tN + 0.2, "found", 2); ev(tS + 0.73, "hit"); ev(tS + 0.75, "no", 4); }
  { const tf = AT(8, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(8, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
  return { total: TL.total, scenes: TL.scenes, events: e.sort((a, b) => a.t - b.t) };
};
