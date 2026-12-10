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
  const tW = 0.45, tR = Math.max(tW + 1.2, AT(0, "الماء") + 0.1), tS = AT(0, "توقف") - 0.1, tK = AT(0, "تقتله") - 0.15;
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

// ---------- the fix: three steps, then the warning
const STEPS = [["⏻", "طفّيه فوراً", "أطفئه"], ["🔌", "لا تشحنه", "تشحنه"], ["🌬️", "خليه ينشف بالهوا", "يجف"]];
SCENES.tip = (t) => {
  const s0 = L0(4) - 0.25, s1 = L0(5) - 0.25; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  STEPS.forEach(([ic, s, w], i) => { const x = i === 2 ? 540 : i ? 305 : 775, y = i < 2 ? 700 : 940, t0 = AT(4, w) - 0.2, k = pop(t, t0, 0.45); if (k <= 0) return;
    withT(x, y, k, k, 0, () => { const q = a * clamp(k * 2); fillRR(-220, -100, 440, 200, 34, "#ffffff", q, 16); strokeRR(-220, -100, 440, 200, 34, hexA(C.teal, 0.5), 3, q);
      T(ic, 0, -32, { size: 70, a: q }); if (i === 1) seg(-40, -70, 40, 6, C.red, 9, q);
      T(s, 0, 58, { size: 36, color: C.navy, a: q });
      circle(190, -72, 26, C.teal, q, 6); T(String(i + 1), 190, -70, { size: 28, fam: "mono", color: "#fff", a: q }); }); });
  popPill(t, AT(4, "يجف") + 0.35, 540, 1170, 700, 84, "🚫 لا رز · لا سشوار · لا شحن", C.red, "#fff", a, 36);
};
// ---------- who planted it: a forwarded tip, rice in every kitchen, and the rice takes the credit
SCENES.who = (t) => {
  const s0 = L0(5) - 0.25, s1 = L0(6) - 0.3; if (t < s0 || t > s1 + 0.4) return; const a = P(t, s0, 0.35) * (1 - P(t, s1, 0.35));
  const tN = AT(5, "نصيحه", "نصيحة") - 0.15, tJ = AT(5, "نجا") - 0.2, tC = AT(5, "الفضل") - 0.1, tA = AT(5, "أخذ") - 0.25, ba = a * (1 - 0.6 * P(t, tJ, 0.4));
  // three forwarded bubbles
  [[650, 660], [430, 800]].forEach(([x, y], i) => { const k = pop(t, tN + i * 0.35, 0.45); if (k <= 0) return; withT(x, y, k, k, 0, () => { const q = ba * clamp(k * 2);
    fillRR(-230, -50, 460, 100, 30, i % 2 ? "#e9f7f6" : "#ffffff", q, 14); strokeRR(-230, -50, 460, 100, 30, C.line, 2, q);
    T("↪️ مُعاد توجيهها", 200, -24, { size: 20, color: C.mut, align: "right", a: q }); T("حطّه بالرز! 🍚", 0, 14, { size: 38, color: C.navy, a: q }); }); });
  // the survivor: the phone lives, the trophy flies to the rice… and is struck out
  const pa = pop(t, tJ, 0.45); if (pa > 0) { const q = a * clamp(pa * 2); bowl(330, 1210, 150, q); riceHeap(330, 1210, 150, 150, 1, q, 260); phone(760, 1120, 0.5 * pa, q, 0.06, { ok: 1, ic: "😌" }); }
  const tr = eio(P(t, tA, 0.5)); if (tr > 0) { const x = lerp(760, 330, tr), y = lerp(960, 1010, tr) - Math.sin(tr * Math.PI) * 80; T("🏆", x, y, { size: 80, a }); }
  if (t >= tC + 0.15) { const x = P(t, tC + 0.15, 0.25); seg(250, 1010, lerp(250, 410, x), 1010, C.red, 8, a); }
  popPill(t, tC + 0.1, 540, 1330, 600, 72, "✗ كان رح يعيش بلاه كمان", C.red, "#fff", a, 34);
};
// ---------------------------------------------------------------- the stage: hook art, the table, the seedling
SCENES.stage = (t) => {
  hookArt(t); table(t, tableA(t));
  const ea = 1 - eio(P(t, L0(7) - 0.2, 0.5)); if (ea <= 0) return;
  const pose = t < L0(1) - 0.2 ? "confused" : t < L0(4) - 0.2 ? "inspect" : t < L0(5) - 0.2 ? "board" : t < L0(6) - 0.2 ? "shrug" : "clipboard";
  const sw = [L0(1), L0(4), L0(5), L0(6)].reduce((m, x) => Math.max(m, imp(t, x - 0.2, 0.4)), 0);
  SEED(pose, 150, 1880 - 40 * sw, 380, ea, { sy: 1 + 0.06 * sw });
};
// ---------------------------------------------------------------- the rating: a six-step scale (the owner asked for more verdicts than
// كاذبة · تسويقية · صحيحة). The needle sweeps in from «صحيحة», ticks over every step, stops on this episode's verdict; the other steps
// dim, the chosen one bumps, and its one-line meaning appears under the bar. [label, icon, colour, meaning]
const RATES = [["كاذبة", "✗", C.red, "غلط من أساسها"], ["مضلّلة", "⚠️", "#f08a3c", "فيها شي صح… بس النتيجة غلط"], ["قديمة", "⌛", "#9b7fd1", "كانت صح زمان… هلق لأ"],
  ["تسويقية", "📢", C.gold, "مبالغة إعلانات"], ["نص ونص", "🌗", "#5cc6d6", "بتصح بحالات وبتغلط بحالات"], ["صحيحة", "✓", C.teal, "صح، وعليها دليل"]];
const VERDICT = 0, RX0 = 110, RW0 = 860, RY = 790, RSW = RW0 / RATES.length;
const rateLand = () => L0(6) + 0.2 + Math.max(0.9, AT(6, "كاذبه", "كاذبة") - L0(6) - 0.1);
const needleU = (t) => eio(P(t, L0(6) + 0.2, rateLand() - L0(6) - 0.2));
const needleX = (t) => lerp(RX0 + RW0 - RSW / 2, RX0 + (VERDICT + 0.5) * RSW, needleU(t));
SCENES.rate = (t) => {
  const s0 = L0(6) - 0.3, s1 = L0(7) - 0.2; if (t < s0 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  fillRR(60, 600, 960, 670, 48, "#ffffff", a * 0.97, 40); strokeRR(60, 600, 960, 670, 48, hexA(C.red, 0.5), 4, a); T("تصنيف الكذبة", 540, 680, { size: 52, color: C.navy, a });
  const land = rateLand(), done = P(t, land, 0.3), bump = imp(t, land, 0.5);
  RATES.forEach(([s, ic, col], i) => { const on = i === VERDICT, cx = RX0 + (i + 0.5) * RSW, dim = on ? 1 : 1 - 0.6 * done, k = on ? 1 + 0.18 * bump : 1;
    withT(cx, RY + 30, k, k, 0, () => { fillRR(-RSW / 2 + 5, -30, RSW - 10, 60, 30, hexA(col, 0.9), a * dim, on ? 12 * done : 0); T(ic, 0, 4, { size: 32, color: "#fff", a: a * dim }); });
    T(s, cx, RY + 102, { size: 27, color: on ? col : C.navy, a: a * dim }); });
  // the step under the needle glows as it passes
  const ni = Math.floor((needleX(t) - RX0) / RSW); if (t < land && ni >= 0 && ni < RATES.length) fillRR(RX0 + ni * RSW + 5, RY, RSW - 10, 60, 30, "#ffffff", a * 0.35);
  const wob = Math.sin(t * 14) * 22 * (1 - needleU(t)) * (t < land ? 1 : 0) + Math.sin(t * 30) * 6 * imp(t, land, 0.4), nx = needleX(t) + wob;
  poly([[nx - 22, RY - 46], [nx + 22, RY - 46], [nx, RY - 6]], null, 0, a, true, C.navy); circle(nx, RY - 58, 14, C.navy, a);
  if (done > 0) { const [s, , col, m] = RATES[VERDICT]; fillRR(150, RY + 140, 780, 66, 33, hexA(col, 0.1), a * done); T(`${s}: ${m}`, 540, RY + 175, { size: 32, color: col, a: a * done }); }
  const st = AT(6, "السرعه", "السرعة") - 0.05, k = P(t, st, 0.28), sk = imp(t, st + 0.28, 0.4) * Math.sin(t * 60) * 10;
  if (k > 0) withT(540 + sk, 1140, lerp(2.2, 1, eio(k)), lerp(2.2, 1, eio(k)), -0.1, () => { fillRR(-350, -70, 700, 140, 24, "#ffffff", a * clamp(k * 2) * 0.92); strokeRR(-350, -70, 700, 140, 24, C.red, 11, a * clamp(k * 2)); strokeRR(-336, -56, 672, 112, 16, C.red, 4, a * clamp(k * 2)); T("السرعة بتنقذه… مو الرز", 0, 6, { size: 50, color: C.red, a: a * clamp(k * 2) }); });
};
// ---------------------------------------------------------------- the end: the seedling pulls the lie out by its roots, then the follow card
SCENES.outro = (t) => {
  const s0 = L0(7); if (t < s0 - 0.3) return; const e = eo(P(t, s0 - 0.2, 0.5)), tf = AT(7, "تابع") - 0.45, XO = 1 - eio(P(t, tf, 0.35));
  if (XO > 0) { const pull = Math.sin(t * 22) * 6 * (t < tf ? 1 : 0); SEED("uproot", 540 + pull, 1700 + (1 - e) * 600, 760, XO); }
  if (t > tf) SEED("shrug", 540, 1780 + (1 - eo(P(t, tf, 0.5))) * 500, 640, 1);
  followOutro(t, 7);
};
SCENES.order = ["stage", "tip", "who", "rate", "outro"];
window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  { const tW = 0.45, tR = Math.max(tW + 1.2, AT(0, "الماء") + 0.1), tS = AT(0, "توقف") - 0.1, tK = AT(0, "تقتله") - 0.15;
    ev(0.02, "hit"); ev(0.05, "pop"); ev(tW, "swish", 1); ev(tW + 0.35, "drop", 0); ev(tW + 0.4, "hit"); ev(tR, "swish", 2); for (let i = 0; i < 8; i++) ev(tR + 0.3 + i * 0.14, "tick", i); ev(tS + 0.28, "hit"); ev(tS + 0.3, "no", 0); ev(tK, "no", 1); }
  ev(L0(1) - 0.35, "swish", 0); for (let i = 0; i < ROWS.length; i++) ev(L0(1) + 0.05 + i * 0.12, "card", i);
  ROWS.forEach((r, i) => { ev(revealT(r), "pop", i); ev(revealT(r) + 0.35, r.ok ? "found" : "no", i); });
  ev(L0(4) - 0.25, "swish", 1); STEPS.forEach(([, , w], i) => ev(AT(4, w) - 0.2, "pop", i)); ev(AT(4, "يجف") + 0.35, "no", 3);
  ev(L0(5) - 0.25, "swish", 3); for (let i = 0; i < 2; i++) ev(AT(5, "نصيحه", "نصيحة") - 0.15 + i * 0.35, "pop", i); ev(AT(5, "نجا") - 0.2, "card", 2); ev(AT(5, "أخذ") - 0.25, "swish", 2); ev(AT(5, "الفضل"), "no", 3);
  ev(L0(6) + 0.2, "swish", 3); { let pi = -1; for (let t = L0(6) + 0.2; t < rateLand(); t += 1 / 60) { const ni = Math.floor((needleX(t) - RX0) / RSW); if (ni !== pi && pi !== -1) ev(t, "tick", ni); pi = ni; } ev(rateLand(), "no", 4); } ev(AT(6, "السرعه", "السرعة") + 0.23, "hit"); ev(AT(6, "السرعه", "السرعة") + 0.25, "found", 9);
  { const tf = AT(7, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(7, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
  return { total: TL.total, scenes: TL.scenes, events: e.sort((a, b) => a.t - b.t) };
};
