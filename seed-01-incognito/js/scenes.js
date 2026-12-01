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
// مين زرعها براسك؟ #1 · التصفح الخفي — host: the seedling (not خوارزمو). Built from the owner's script, voiced by George in simple MSA.
// Lines: 0 hook (think incognito hides you from everyone… who planted it?) · 1 the myth · 2 the proof (the site knows my city + ISP)
// 3 it only keeps nothing on your device · 4 sites / ISP / work or university see you as usual · 5 who planted it: the name + the icon
// 6 2020 class action · 7 2024 settlement: delete billions of records · 8 the lie rating: marketing · 9 the next lie? + follow
"use strict";
window.EPISODE = 1;
window.BADGE_AT = () => L0(1); // the hook headline already says the series name: the badge comes in after it
const SEED = (pose, x, y, h, a = 1, o = {}) => K(pose, x, y, h, { a, bob: 1.2, ...o });
const sc = (name) => { const s = SCN[name]; return s ? [s.t0, s.t1] : [0, 0]; };
const sceneA = (t, name) => { const [s0, s1] = sc(name); if (t < s0 - 0.1 || t > s1 + 0.3) return 0; return P(t, s0, 0.3) * (1 - P(t, s1 - 0.05, 0.3)); };

// ---------------------------------------------------------------- 0. HOOK: the incognito window, a puzzled seedling
SCENES.hook = (t) => {
  const a = 1 - P(t, SCN.hook.t1 - 0.05, 0.3); if (a <= 0) return;
  const zoom = 1 + 0.04 * Math.sin(t * 1.4); withT(540, 720, zoom, zoom, 0, () => { browser(0, 0, 620, 380, a, { title: "incognito" }); spy(0, 30, 1.0, a); });
  for (let k = 0; k < 3; k++) { const u = ((t * 0.7 + k / 3) % 1); T("؟", 300 + k * 90, 1180 - u * 160, { size: 70 + k * 14, color: hexA(C.teal, 0.9), a: a * (1 - u) }); }
  SEED("confused", 640, 1800, 700, a);
};
// ---------------------------------------------------------------- 1. THE MYTH: the seedling holds a board — a ghost behind the spy icon
SCENES.myth = (t) => {
  const a = sceneA(t, "myth"); if (a <= 0) return; const H = 760, X = 540, Y = 1760, m = META.board, w = H * m.w / m.h;
  const x0 = X - w / 2, y0 = Y - H, bx = x0 + w * 0.56, by = y0 + H * 0.35, bw = w * 0.43, bh = H * 0.635; // the board's face (measured on the cut-out)
  fillRR(bx, by, bw, bh, 20, "#ffffff", a); SEED("board", X, Y, H, a); const p = pop(t, L0(1) + 0.3, 0.45);
  withT(bx + bw * 0.54, by + bh * 0.34, p, p, 0, () => { spy(0, 0, 0.62, a, C.navy); }); const g = pop(t, AT(1, "يعرف") - 0.1, 0.45); withT(bx + bw * 0.54, by + bh * 0.7, g, g, Math.sin(t * 3) * 0.08, () => T("👻", 0, 0, { size: 100, a }));
};
// ---------------------------------------------------------------- 2. THE PROOF: an IP-check page opened in incognito still shows my city and my ISP
SCENES.proof = (t) => {
  const a = sceneA(t, "proof"); if (a <= 0) return; const X = 600, Y = 800;
  browser(X, Y, 820, 600, a, { title: "incognito · ip-check.example" }); spy(X + 330, Y - 230, 0.32, a);
  [["🌐", "IP:  185.•••.•••.12", L0(2) + 0.4], ["📍", "مدينتك", AT(2, "مدينتي") - 0.1], ["📡", "مزود الإنترنت", AT(2, "ومزود") - 0.1]].forEach(([ic, s, t0], i) => {
    const p = pop(t, t0, 0.4), y = Y - 120 + i * 140; withT(X, y, p, p, 0, () => { fillRR(-340, -52, 680, 104, 24, "#33415c", a * clamp(p * 2)); T(ic, 270, 2, { size: 52, a: a * clamp(p * 2) });
      T(s, 220, 3, { size: i ? 44 : 40, color: "#e9f1f8", fam: i ? "Cairo" : "mono", align: "right", a: a * clamp(p * 2) }); if (i) { circle(-270, 0, 30, C.red, a * clamp(p * 2)); T("✓", -270, 2, { size: 34, color: "#fff", a: a * clamp(p * 2) }); } }); });
  SEED("inspect", 230, 1810, 520, a);
};
// ---------------------------------------------------------------- 3. THE TRUTH: it keeps nothing on the device — so it hides you from the next person on it, only
SCENES.truth = (t) => {
  const a = sceneA(t, "truth"); if (a <= 0) return;
  withT(540, 820, 1, 1, 0, () => { fillRR(-110, -200, 220, 400, 40, C.navy, a, 24); fillRR(-94, -176, 188, 352, 26, "#eef4f8", a); T("🕘", 0, -90, { size: 60, a }); T("∅", 0, 20, { size: 90, fam: "mono", color: C.mut, a }); });
  T("👤", 860, 820, { size: 120, a }); T("أنت", 860, 930, { size: 36, color: C.navy, a }); arrow(760, 820, 680, 820, C.teal, 6, a, 18);
  const tb = AT(3, "بعدك") - 0.15, p = pop(t, tb, 0.45); withT(220, 820, p, p, 0, () => { T("👤", 0, 0, { size: 120, a: a * clamp(p * 2) }); T("من بعدك", 0, 110, { size: 36, color: C.navy, a: a * clamp(p * 2) }); });
  if (t > tb) { arrow(400, 820, 320, 820, C.teal, 6, a * P(t, tb, 0.3), 18); const k = pop(t, tb + 0.4, 0.4); withT(220, 690, k, k, 0, () => { circle(0, 0, 36, C.teal, a * clamp(k * 2)); T("✓", 0, 3, { size: 40, color: "#fff", a: a * clamp(k * 2) }); }); }
  SEED("shrug", 300, 1800, 520, a);
};
// ---------------------------------------------------------------- 4. THE EYES: websites, the ISP, work or university
SCENES.eyes = (t) => {
  const a = sceneA(t, "eyes"); if (a <= 0) return; const LX = 540, LY = 1120;
  withT(LX, LY, 1, 1, 0, () => { fillRR(-230, -150, 460, 290, 24, C.navy, a, 26); fillRR(-210, -130, 420, 250, 14, "#26324a", a); fillRR(-280, 140, 560, 30, 15, C.card2, a); }); spy(LX, LY + 10, 0.75, a);
  [["🌐", "المواقع", "المواقع", 840, 690], ["📡", "مزود الإنترنت", "ومزود", 540, 620], ["🏫", "العمل · الجامعة", "وعملك", 240, 690]].forEach(([ic, lab, w, x, y]) => { const tw = AT(4, w) - 0.15, p = pop(t, tw, 0.45);
    if (t < tw - 0.05) { fillRR(x - 130, y - 110, 260, 220, 40, hexA(C.navy, 0.05), a); T("؟", x, y, { size: 80, color: hexA(C.navy, 0.25), a }); return; }
    const dx = LX - x, dy = LY - y, d = Math.hypot(dx, dy); withT(x, y, p, p, 0, () => watcher(0, 0, ic, "", a * clamp(p * 2), [dx / d, dy / d])); T(lab, x, y + 150, { size: 34, color: C.navy, a: a * clamp(p * 2) });
    A(a * clamp(p * 2)); ctx.setLineDash([12, 12]); ctx.lineDashOffset = -t * 40; seg(x + dx * 0.25, y + 80, LX - dx * 0.25, LY - 150, hexA(C.red, 0.6), 4, a * clamp(p * 2)); ctx.setLineDash([]); });
  SEED("confused", 880, 1820, 380, a);
};
// ---------------------------------------------------------------- 5. WHO PLANTED IT: the name and the icon — a spy hat, so we believed we were ghosts
SCENES.who = (t) => {
  const a = sceneA(t, "who"); if (a <= 0) return; const p = pop(t, AT(5, "الاسم") - 0.1, 0.5), q = pop(t, AT(5, "قبعة") - 0.1, 0.5), g = pop(t, AT(5, "أشباح") - 0.2, 0.5);
  withT(540, 640, p, p, 0, () => { fillRR(-260, -60, 520, 120, 60, C.navy, a * clamp(p * 2), 20); T("Incognito", 0, 4, { size: 64, color: "#fff", fam: "mono", a: a * clamp(p * 2) }); });
  withT(540, 900, q, q, 0, () => { circle(0, 0, 170, "#ffffff", a * clamp(q * 2), 26); spy(0, 0, 1.25, a * clamp(q * 2), C.navy); });
  if (g > 0) { arrow(740, 900, 830, 900, C.teal, 6, a * clamp(g * 2), 18); withT(910, 900 + Math.sin(t * 3) * 10, g, g, 0, () => T("👻", 0, 0, { size: 120, a: a * clamp(g * 2) })); }
  SEED("inspect", 260, 1820, 470, a);
};
// ---------------------------------------------------------------- 6-7. THE COURT: the 2020 class action -> the 2024 settlement, billions of records deleted
SCENES.court = (t) => {
  const a = sceneA(t, "court"); if (a <= 0) return; const m = eio(P(t, L0(7) - 0.2, 0.8));
  seg(180, 700, 900, 700, C.line, 10, a); seg(180, 700, lerp(180, 900, 0.1 + 0.9 * m), 700, C.teal, 10, a);
  [["2020", "⚖️", "دعوى جماعية", 180, L0(6)], ["2024", "🤝", "تسوية", 900, L0(7)]].forEach(([y, ic, lab, x, t0]) => { const p = pop(t, t0 + 0.1, 0.45); withT(x, 700, p, p, 0, () => { circle(0, 0, 70, "#ffffff", a * clamp(p * 2), 18); ring(0, 0, 70, C.teal, 5, a * clamp(p * 2)); T(ic, 0, 4, { size: 70, a: a * clamp(p * 2) }); });
    T(y, x, 600, { size: 48, fam: "mono", color: C.navy, a: a * clamp(p * 2) }); T(lab, x, 810, { size: 40, color: C.navy, a: a * clamp(p * 2) }); });
  if (t > L0(7)) { const r = P(t, L0(7) + 0.2, 0.3); records(540, 1060, t, L0(7) - 0.4, a * r, 40); const u = eio(P(t, L0(7) + 0.4, Math.max(1.2, L1(7) - L0(7) - 0.6)));
    withT(540, 1330, 1, 1, 0, () => { fillRR(-260, -48, 520, 96, 48, C.tealSoft, a * r, 10); T("🗑️ " + Math.round(lerp(0, 1e9, u)).toLocaleString("en-US") + "+", 0, 4, { size: 50, fam: "mono", color: C.teal, a: a * r }); }); }
  SEED("clipboard", 900, 1820, 420, a);
};
// ---------------------------------------------------------------- 8. THE LIE RATING: true · marketing · false — the needle stops on marketing, then the stamp
SCENES.rate = (t) => {
  const a = sceneA(t, "rate"); if (a <= 0) return; const X0 = 170, W0 = 740, Y0 = 760, seg3 = [["كاذبة ✗", C.red], ["تسويقية 📢", C.gold], ["صحيحة ✓", C.teal]];
  seg3.forEach(([s, col], i) => { fillRR(X0 + i * (W0 / 3) + 6, Y0, W0 / 3 - 12, 64, 32, hexA(col, 0.85), a); T(s, X0 + (i + 0.5) * (W0 / 3), Y0 + 110, { size: 36, color: C.navy, a }); });
  const u = eio(P(t, L0(8) + 0.2, 1.1)), wob = Math.sin(t * 14) * 30 * (1 - u), nx = lerp(X0 + W0 - 40, X0 + W0 / 2, u) + wob; poly([[nx - 22, Y0 - 50], [nx + 22, Y0 - 50], [nx, Y0 - 8]], null, 0, a, true, C.navy); circle(nx, Y0 - 62, 14, C.navy, a);
  const st = AT(8, "تسويقية") + 0.1, k = P(t, st, 0.28), sk = imp(t, st + 0.28, 0.4) * Math.sin(t * 60) * 10;
  if (k > 0) withT(540 + sk, 1120, lerp(2.2, 1, eio(k)), lerp(2.2, 1, eio(k)), -0.14, () => { strokeRR(-280, -80, 560, 160, 26, C.gold, 12, a * clamp(k * 2)); strokeRR(-264, -64, 528, 128, 18, C.gold, 4, a * clamp(k * 2)); T("كذبة تسويقية", 0, 6, { size: 72, color: C.gold, a: a * clamp(k * 2) }); });
  SEED("clipboard", 860, 1820, 440, a);
};
// ---------------------------------------------------------------- 9. OUTRO: the seedling pulls the lie out by its roots, then the follow card
SCENES.outro = (t) => {
  const s0 = SCN.outro.t0; if (t < s0 - 0.1) return; const e = eo(P(t, s0, 0.5)), tf = AT(9, "تابع") - 0.45, XO = 1 - eio(P(t, tf, 0.35));
  if (XO > 0) { const pull = Math.sin(t * 22) * 6 * (t < tf ? 1 : 0); SEED("uproot", 540 + pull, 1760 + (1 - e) * 600, 760, XO); }
  if (t > tf) SEED("shrug", 540, 1780 + (1 - eo(P(t, tf, 0.5))) * 500, 640, 1);
  followOutro(t, 9);
};
SCENES.order = ["hook", "myth", "proof", "truth", "eyes", "who", "court", "rate", "outro"];
window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); ev(L0(1) + 0.3, "pop"); ev(AT(1, "يعرف") - 0.1, "pop", 1);
  ev(L0(2) + 0.4, "card"); ev(AT(2, "مدينتي") - 0.1, "no"); ev(AT(2, "ومزود") - 0.1, "no", 1);
  ev(AT(3, "بعدك") - 0.15, "pop", 1); ev(AT(3, "بعدك") + 0.25, "found", 4);
  ["المواقع", "ومزود", "وعملك"].forEach((w, i) => ev(AT(4, w) - 0.15, "no", i));
  ev(AT(5, "الاسم") - 0.1, "pop"); ev(AT(5, "قبعة") - 0.1, "pop", 1); ev(AT(5, "أشباح") - 0.2, "swish", 2);
  ev(L0(6) + 0.1, "hit"); ev(L0(7) + 0.1, "pop", 2); ev(L0(7) + 0.2, "rise", 2);
  ev(L0(8) + 0.2, "swish", 3); ev(AT(8, "تسويقية") + 0.38, "hit"); ev(AT(8, "تسويقية") + 0.4, "found", 9);
  { const tf = AT(9, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(9, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
  TL.scenes.slice(1).forEach((s) => ev(s.t0, "swish", 9));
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
