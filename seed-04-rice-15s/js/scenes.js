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
// مين زرعها براسك؟ #4 · 15-second cut: the hook (water → rice → «✋ توقّف!»), a phone cutaway (the rice dries the surface,
// the water stays trapped on the board), the drops on the board stay trapped («أمّا الماء في الداخل…»), then a board close-up where rust blooms
// while a stopwatch ticks («وكل ساعة انتظار، يأكل الماء الدارة بالصدأ»). Then the stopwatch takeaway («السرعة هي التي تنقذ الهاتف… لا الأرز»). Lines: 0 hook · 1 surface · 2 rust · 3 speed.
"use strict";
window.EPISODE = 4;
window.BADGE_AT = () => L0(1);
const SEED = (pose, x, y, h, a = 1, o = {}) => K(pose, x, y, h, { a, bob: 1.2, ...o });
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

function popPill(t, t0, x, y, w, h, s, bg, fg, a, sz = 36) { const k = pop(t, t0, 0.45); if (k <= 0) return; withT(x, y, k, k, 0, () => { fillRR(-w / 2, -h / 2, w, h, h / 2, bg, a * clamp(k * 2), 12); T(s, 0, 3, { size: sz, color: fg, a: a * clamp(k * 2) }); }); }
// ---------- hook (fast): the phone splashes into water, is dropped into rice, «✋ توقّف!»
const HT = () => { const tW = 0.3, tR = Math.max(tW + 1.0, AT(0, "الماء") - 0.1), tS = AT(0, "توقف") - 0.1; return { tW, tR, tS }; };
function hookArt(t) { const a = 1 - P(t, L0(1) - 0.3, 0.3); if (a <= 0) return; const { tW, tR, tS } = HT();
  const wa = a * (1 - P(t, tR, 0.3)), ra = a * P(t, tR, 0.3);
  if (wa > 0) { fillRR(240, 880, 600, 440, 40, "#ffffff", wa * 0.9, 16); strokeRR(240, 880, 600, 440, 40, hexA(WATER, 0.5), 4, wa); waterBox(250, 890, 830, 1310, 960, t, wa); }
  const p = pop(t, 0.02, 0.35), fall = eio(P(t, tW, 0.4)), lift = eio(P(t, tR, 0.45));
  let x = 540, y = lerp(700, 1150, fall), s = lerp(0.9, 0.7, fall) * p, rot = lerp(-0.25, 0.35, fall);
  if (lift > 0) { y = lerp(1150, 1130, lift) - Math.sin(lift * Math.PI) * 240; s = lerp(0.7, 0.62, lift); rot = lerp(0.35, -0.12, lift); }
  const sp = P(t, tW + 0.3, 0.7); if (sp > 0 && sp < 1) for (let i = 0; i < 14; i++) { const ang = -Math.PI / 2 + (rnd(i) - 0.5) * 2.2, v = 260 + 180 * rnd(i + 30), dx = Math.cos(ang) * v * sp, dy = Math.sin(ang) * v * sp + 600 * sp * sp; circle(540 + dx, 960 + dy, 10 * (1 - sp) + 4, hexA(WATER, 0.7), wa * (1 - sp)); }
  if (sp > 0) { const r = imp(t, tW + 0.3, 0.6); ring(540, 965, 60 + 220 * (1 - r), hexA(WATER, 0.6), 6 * r + 1, wa * r); }
  if (fall >= 1 && wa > 0) for (let i = 0; i < 8; i++) { const u = ((t - tW) * 0.8 + rnd(i * 7)) % 1; ring(500 + rnd(i * 3) * 80, lerp(1100, 970, u), 6 + 6 * rnd(i), hexA(WATER, 0.8), 3, wa * (1 - u)); }
  if (ra > 0) bowl(540, 1270, 260, ra);
  phone(x, y, s, a, rot, { wet: fall });
  if (ra > 0) { const h = eo(P(t, tR + 0.2, 0.9)); riceHeap(540, 1270, 260, 330, Math.max(0.12, h), ra);
    for (let i = 0; i < 40; i++) { const d0 = tR + 0.1 + rnd(i * 9) * 0.8, u = (t - d0) / 0.45; if (u <= 0 || u >= 1) continue; withT(420 + rnd(i * 9 + 1) * 240, lerp(600, 1050, u * u), 1, 1, rnd(i) * 3, () => { A(ra); ctx.beginPath(); ctx.ellipse(0, 0, 11, 4.5, 0, 0, 6.2832); ctx.fillStyle = "#fffdf6"; ctx.fill(); ctx.strokeStyle = "#d9ceb3"; ctx.lineWidth = 1.5; ctx.stroke(); }); } }
  stamp(540, 820, "✋ توقّف!", t, tS, a, 560, 76);
}
// ---------- the cutaway: rice grains sweep round the phone and wipe the drops on its surface… the drops on the board stay
const OUT_D = [[-150, -300], [150, -250], [165, 40], [-160, 120], [140, 300], [-140, -60]], IN_D = [[-50, -120], [60, -40], [-30, 70], [70, 150], [-70, 220]];
SCENES.surface = (t) => {
  const s0 = L0(1) - 0.3, s1 = L0(2) - 0.25; if (t < s0 || t > s1 + 0.35) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  const k = pop(t, s0 + 0.05, 0.4), q = a * clamp(k * 2), CX = 540, CY = 900, tD = AT(1, "يجفف") - 0.1, tI = AT(1, "أما") - 0.05;
  withT(CX, CY, k, k, 0, () => {
    fillRR(-180, -360, 360, 720, 56, C.navy, q, 22); fillRR(-156, -334, 312, 668, 40, "#eaf3f7", q);
    // the board inside: traces and chips
    fillRR(-120, -250, 240, 520, 20, "#d7ece4", q); for (let i = 0; i < 7; i++) seg(-100, -210 + i * 72, 100, -210 + i * 72 + (i % 2 ? 30 : -20), hexA(C.teal2, 0.5), 4, q);
    fillRR(-60, -170, 120, 80, 10, C.ink, q); fillRR(-80, 90, 70, 60, 8, C.ink, q); fillRR(20, 120, 60, 50, 8, C.ink, q);
    // drops trapped on the board: they pulse red once the line says «السطح»
    const ip = P(t, tI, 0.3); IN_D.forEach(([dx, dy], i) => { const r = 16 + 5 * Math.sin(t * 5 + i); if (ip > 0) halo(dx, dy, 60, hexA(C.red, 0.35), q * ip); circle(dx, dy, r, hexA(WATER, 0.8), q); circle(dx - r * 0.3, dy - r * 0.3, r * 0.3, "#fff", q * 0.8); });
    // drops on the outside: wiped one by one as the rice passes
    OUT_D.forEach(([dx, dy], i) => { const tw = tD + 0.12 + i * 0.12, g = 1 - P(t, tw, 0.2); if (g <= 0) return; const r = 14; circle(dx * 1.12, dy * 1.12, r * g, hexA(WATER, 0.7), q); });
  });
  // rice grains swirling round the outline
  if (t > tD - 0.1) for (let i = 0; i < 90; i++) { const u = (t - tD) * 0.9 + i / 90 + (i % 3) * 0.004, an = u * 6.2832, rx = 225 + (i % 3) * 16, ry = 405 + (i % 3) * 16, x = CX + Math.cos(an) * rx, y = CY + Math.sin(an) * ry, ga = a * clamp(P(t, tD - 0.1, 0.25));
    withT(x, y, 1, 1, an + 1.57, () => { A(ga); ctx.beginPath(); ctx.ellipse(0, 0, 17, 7, 0, 0, 6.2832); ctx.fillStyle = "#fffdf6"; ctx.fill(); ctx.strokeStyle = "#cfc2a3"; ctx.lineWidth = 2; ctx.stroke(); }); }
  OUT_D.forEach(([dx, dy], i) => sparkle(CX + dx * 1.12 * k, CY + dy * 1.12 * k, tD + 0.12 + i * 0.12, { n: 8, r: 70, dur: 0.6 }));
};
SCENES.stage = (t) => { hookArt(t);
  const pose = t < L0(1) - 0.2 ? "confused" : t < L0(2) - 0.2 ? "inspect" : "clipboard", sw = [L0(1), L0(2), L0(3)].reduce((m, x) => Math.max(m, imp(t, x - 0.2, 0.4)), 0);
  SEED(pose, 150, 1880 - 40 * sw, 380, 1, { sy: 1 + 0.06 * sw }); };
// ---------- every hour of waiting: a close-up of the board, rust blooms round each trapped drop, a stopwatch ticks, a chip sparks
const RD = [[380, 860], [700, 800], [520, 1050], [780, 1120], [330, 1200]];
SCENES.rust = (t) => {
  const s0 = L0(2) - 0.3, s1 = L0(3) - 0.25; if (t < s0 || t > s1 + 0.35) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3)), k = pop(t, s0 + 0.05, 0.45), q = a * clamp(k * 2);
  const tH = AT(2, "ساعه", "ساعة") - 0.1, tE = AT(2, "يأكل") - 0.1, tS = AT(2, "بالصدأ") - 0.1;
  withT(540, 1000, k, k, 0, () => {
    fillRR(-430, -330, 860, 660, 40, "#cfe7dc", q, 18); strokeRR(-430, -330, 860, 660, 40, hexA(C.teal2, 0.4), 4, q);
    for (let i = 0; i < 9; i++) { const y = -290 + i * 72; seg(-400, y, 400, y + (i % 2 ? 26 : -18), hexA(C.teal2, 0.45), 5, q); }
    for (let i = 0; i < 12; i++) circle(-380 + (i % 6) * 152, i < 6 ? -300 : 300, 9, "#c9a227", q);
    fillRR(-150, -200, 240, 150, 16, C.ink, q); fillRR(120, 40, 170, 120, 14, C.ink, q); fillRR(-330, 90, 150, 110, 14, C.ink, q);
    for (let i = 0; i < 6; i++) { fillRR(-140 + i * 38, -214, 14, 14, 3, "#9aa7b8", q); fillRR(-140 + i * 38, -64, 14, 14, 3, "#9aa7b8", q); }
  });
  // rust: brown-orange blooms that grow round each drop once the water «eats» the board
  RD.forEach(([x, y], i) => { const g = eo(P(t, tE + i * 0.18, 1.6)); if (g > 0) for (let j = 0; j < 7; j++) { const an = rnd(i * 13 + j) * 6.28, d = 30 * rnd(i * 7 + j) * g, r = (34 + 26 * rnd(i * 5 + j)) * g; circle(x + Math.cos(an) * d, y + Math.sin(an) * d, r, hexA(j % 2 ? "#b5651d" : "#8b4513", 0.42), q); }
    const r = 20 + 4 * Math.sin(t * 5 + i); circle(x, y, r, hexA(WATER, 0.85), q); circle(x - r * 0.3, y - r * 0.3, r * 0.3, "#fff", q * 0.8); });
  // a chip shorts out on «بالصدأ»
  if (t >= tS) { const r = imp(t, tS, 0.7); halo(745, 1100, 200, hexA(C.red, 0.35), a * (0.4 + 0.6 * r)); sparkle(745, 1100, tS, { n: 20, r: 180 }); T("⚡", 745, 1105, { size: 90 * (0.8 + 0.4 * r), a: a * clamp(P(t, tS, 0.15)) }); }
  // the stopwatch: pops on «ساعة», its hand races
  const sp = pop(t, tH, 0.4); if (sp > 0) withT(880, 555, sp * 0.8, sp * 0.8, 0, () => { const sq = a * clamp(sp * 2); fillRR(-18, -112, 36, 24, 8, C.navy, sq); circle(0, 0, 96, "#ffffff", sq, 14); ring(0, 0, 86, C.navy, 9, sq);
    const an = (t - tH) * 7; seg(0, 0, Math.sin(an) * 66, -Math.cos(an) * 66, C.red, 7, sq); circle(0, 0, 10, C.red, sq); });
};
// ---------- the takeaway: a stopwatch races, the phone lives ✓, the rice bowl is struck out
SCENES.speed = (t) => {
  const s0 = L0(3) - 0.3, s1 = TL.total + 1; if (t < s0 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  // the stopwatch: face, ticks, a hand racing round and a teal arc filling behind it
  const sp = pop(t, s0 + 0.05, 0.45), q = a * clamp(sp * 2), CX = 540, CY = 760, R = 180;
  withT(CX, CY, sp, sp, 0, () => { fillRR(-34, -R - 58, 68, 40, 12, C.navy, q); circle(0, 0, R + 18, "#ffffff", q, 18); ring(0, 0, R, C.navy, 14, q);
    for (let i = 0; i < 12; i++) { const an = i / 12 * 6.2832, r0 = i % 3 ? R - 26 : R - 40; seg(Math.sin(an) * r0, -Math.cos(an) * r0, Math.sin(an) * (R - 12), -Math.cos(an) * (R - 12), C.navy, i % 3 ? 4 : 7, q); }
    const u = (t - L0(3)) * 0.55, an = u * 6.2832; if (u > 0) { A(q * 0.35); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R - 50, -Math.PI / 2, -Math.PI / 2 + Math.min(an, 6.28)); ctx.closePath(); ctx.fillStyle = C.teal; ctx.fill(); }
    seg(0, 0, Math.sin(an) * (R - 46), -Math.cos(an) * (R - 46), C.red, 9, q); circle(0, 0, 16, C.red, q); T("⚡", 0, 92, { size: 56, a: q }); });
  // the phone lives on «تنقذ»
  const tP = AT(3, "تنقذ") - 0.15, pp = pop(t, tP, 0.45); if (pp > 0) { phone(820, 1090, 0.5 * pp, a, 0.08, { ok: clamp(P(t, tP + 0.2, 0.3)), ic: "😌" }); sparkle(820, 1090, tP + 0.2, { n: 14, r: 150 }); }
  // the rice bowl, struck out on «لا الأرز»
  const tB = AT(3, "الهاتف") - 0.1, bp = pop(t, tB, 0.45); if (bp > 0) { const bq = a * clamp(bp * 2); bowl(270, 1140, 140, bq); riceHeap(270, 1140, 140, 140, 1, bq, 240); }
  const tX = AT(3, "لا") - 0.1; if (t >= tX) { const x = eio(P(t, tX, 0.3)); seg(140, 1010, lerp(140, 400, x), lerp(1010, 1200, x), C.red, 12, a); seg(400, 1010, lerp(400, 140, x), lerp(1010, 1200, x), C.red, 12, a * clamp(x * 2 - 1)); }
};
SCENES.order = ["stage", "surface", "rust", "speed"];
window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  { const { tW, tR, tS } = HT(); ev(0.02, "hit"); ev(0.04, "pop"); ev(tW, "swish", 1); ev(tW + 0.3, "drop", 0); ev(tW + 0.35, "hit"); ev(tR, "swish", 2); for (let i = 0; i < 6; i++) ev(tR + 0.2 + i * 0.12, "tick", i); ev(tS + 0.28, "hit"); ev(tS + 0.3, "no", 0); }
  ev(L0(1) - 0.3, "swish", 0); { const tD = AT(1, "يجفف") - 0.1; for (let i = 0; i < 6; i++) ev(tD + 0.12 + i * 0.12, "tick", i); ev(AT(1, "أما") - 0.05, "no", 2); }
  ev(L0(2) - 0.3, "swish", 3); { const tH = AT(2, "ساعه", "ساعة") - 0.1; ev(tH, "pop", 1); for (let k = 0; k < 8; k++) ev(tH + 0.15 + k * 0.25, "tick", k); } for (let i = 0; i < 5; i++) ev(AT(2, "يأكل") - 0.1 + i * 0.18, "drop", i); ev(AT(2, "بالصدأ") - 0.1, "hit"); ev(AT(2, "بالصدأ") - 0.08, "no", 3);
  ev(L0(3) - 0.3, "swish", 3); for (let k = 0; k < 6; k++) ev(L0(3) + 0.1 + k * 0.3, "tick", k); ev(AT(3, "تنقذ") + 0.05, "found", 2); ev(AT(3, "الهاتف") - 0.1, "pop", 1); ev(AT(3, "لا") - 0.1, "no", 3); ev(AT(3, "لا") + 0.2, "hit");
  return { total: TL.total, scenes: TL.scenes, events: e.sort((a, b) => a.t - b.t) };
};
