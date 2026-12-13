// The six-step rating card built for #4 and then removed from the rice reel at the owner's request (2026-12-13).
// Kept here, outside the bundle, as the template for any later episode that wants a verdict card again:
// it reads line 6 (L0(6), AT(6, …)); renumber to that episode's rating line and add it to SCENES.order.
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
