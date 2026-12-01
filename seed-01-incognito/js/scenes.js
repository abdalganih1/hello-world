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
// مين زرعها براسك؟ #1 · التصفح الخفي — layout «الكذبة ضد الحقيقة»: the screen is split; the lie on top (soft red),
// the truth below (teal). The seedling stands on the line between them and cuts across it whenever the story switches side.
// Each panel carries its own headline (no big top headline as in خوارزموسفير).
// Lines: 0 hook · 1 the myth · 2 the proof · 3 device only · 4 who still sees you · 5 who planted it · 6 2020 · 7 2024 · 8 rating · 9 next + follow
"use strict";
window.EPISODE = 1;
window.BADGE_AT = () => L0(1);
const SEED = (pose, x, y, h, a = 1, o = {}) => K(pose, x, y, h, { a, bob: 1.2, ...o });
const LIE = { x: 40, y: 160, w: 1000, h: 750, col: C.red, fill: "#fdf0f2", tag: "✗ الكذبة" }, TRU = { x: 40, y: 950, w: 1000, h: 690, col: C.teal, fill: "#e9f7f6", tag: "✓ الحقيقة" };
const DIV = 930;
// which side each line belongs to ("both" = a full-width moment over the divider)
const SIDE = ["lie", "lie", "truth", "truth", "truth", "lie", "truth", "truth", "both", "end"];
const sideAt = (t) => { let k = 0; TL.lines.forEach((l, i) => { if (t >= l.t0 - 0.25) k = i; }); return SIDE[k]; };
const focus = (t, side) => { let v = 0; TL.lines.forEach((l, i) => { const nx = TL.lines[i + 1], a0 = i === 0 ? -1 : l.t0 - 0.3, a1 = nx ? nx.t0 - 0.3 : TL.total; if (SIDE[i] === side || SIDE[i] === "both") v = Math.max(v, P(t, a0, 0.3) * (1 - P(t, a1, 0.3))); }); return v; };
const endA = (t) => 1 - eio(P(t, L0(9) - 0.2, 0.5));
// ---------- the two panels
function panel(R, t, on, a) {
  if (a <= 0) return; const k = 0.4 + 0.6 * on;
  fillRR(R.x, R.y, R.w, R.h, 44, R.fill, a, 18 * on); strokeRR(R.x, R.y, R.w, R.h, 44, hexA(R.col, 0.25 + 0.55 * on), 3 + 3 * on, a);
  const tw = measure(R.tag, 40) + 60; withT(R.x + R.w - 40 - tw / 2, R.y, 1, 1, 0, () => { fillRR(-tw / 2, -32, tw, 64, 32, R.col, a * k, 12 * on); T(R.tag, 0, 3, { size: 40, color: "#fff", a: a * k }); });
}
// panel headlines: each line's caption sits in its own panel and stays there (dimmed) until that panel speaks again
function captions(t) {
  ["lie", "truth"].forEach((side) => { const R = side === "lie" ? LIE : TRU; let cur = null, nxt = null;
    TL.lines.forEach((l, i) => { if (SIDE[i] !== side || !l.cap) return; if (l.instant || t >= l.t0 - 0.15) cur = { l, i }; else if (!nxt) nxt = { l, i }; });
    if (!cur) return; const c = cur.l.cap, t0 = cur.l.instant ? -1 : cur.l.t0 - 0.12, on = focus(t, side), a = endA(t) * (0.45 + 0.55 * on) * (1 - win(t, L0(8) - 0.3, L0(9) - 0.2, 0.3));
    const tp = c.pAt && !cur.l.instant ? Math.max(t0 + 0.25, AT(cur.i, c.pAt) - 0.05) : t0 + 0.3;
    headlineLine(c.k, R.y + 90, 42, t0, a, { color: C.ink, instant: cur.l.instant, marker: false });
    headlineLine(c.p, R.y + 168, 72, cur.l.instant ? -1 : (c.k ? tp : t0), a, { em: c.em, instant: cur.l.instant, marker: true, emColor: R.col }); });
}
// the divider + the seedling's cut whenever the story switches side
function divider(t, a) {
  if (a <= 0) return; seg(80, DIV, 1000, DIV, hexA(C.navy, 0.15), 4, a);
  [2, 5, 6, 8].forEach((li) => { const t0 = L0(li) - 0.35, u = P(t, t0, 0.45); if (u <= 0 || u >= 1.6) return; const x = lerp(1040, 40, eio(Math.min(1, u)));
    seg(x, DIV, 1040, DIV, hexA(C.teal, 0.9 * (1 - P(t, t0 + 0.45, 0.4))), 10, a); halo(x, DIV, 90, "rgba(31,181,181,0.55)", a * (u < 1 ? 1 : 0)); if (u < 1) T("✂️", x - 10, DIV - 4, { size: 56, a }); });
}
const PC = (R) => [R.x + R.w / 2, R === LIE ? 645 : 1400]; // content centres, below each panel's headline

// ---------- the panel contents (drawn around 0,0 inside a panel)
function gIncognito(t, a, ghost) { browser(0, -10, 600, 340, a, { title: "incognito" }); spy(0, 10, 0.9, a); if (ghost > 0) withT(250, -150 + Math.sin(t * 3) * 8, ghost, ghost, 0, () => T("👻", 0, 0, { size: 110, a })); }
function gProof(t, a) {
  browser(0, 0, 760, 480, a, { title: "incognito · ip-check.example" }); spy(310, -185, 0.3, a);
  [["🌐", "IP:  185.•••.•••.12", L0(2) + 0.4], ["📍", "مدينتك", AT(2, "مدينتي") - 0.1], ["📡", "مزود الإنترنت", AT(2, "ومزود") - 0.1]].forEach(([ic, s, t0], i) => {
    const p = pop(t, t0, 0.4), y = -90 + i * 118; withT(0, y, p, p, 0, () => { fillRR(-320, -46, 640, 92, 22, "#33415c", a * clamp(p * 2)); T(ic, 255, 2, { size: 46, a: a * clamp(p * 2) });
      T(s, 205, 3, { size: i ? 40 : 36, color: "#e9f1f8", fam: i ? "Cairo" : "mono", align: "right", a: a * clamp(p * 2) }); if (i) { circle(-260, 0, 28, C.red, a * clamp(p * 2)); T("✓", -260, 2, { size: 32, color: "#fff", a: a * clamp(p * 2) }); } }); });
}
function gDevice(t, a) { // you (right) -> the device -> the next person (left)
  withT(0, 0, 0.9, 0.9, 0, () => { fillRR(-110, -200, 220, 400, 40, C.navy, a, 24); fillRR(-94, -176, 188, 352, 26, "#eef4f8", a); T("🕘", 0, -90, { size: 60, a }); T("∅", 0, 20, { size: 90, fam: "mono", color: C.mut, a }); });
  T("👤", 300, 0, { size: 110, a }); T("أنت", 300, 100, { size: 34, color: C.navy, a }); arrow(210, 0, 140, 0, C.teal, 6, a, 18);
  const tb = AT(3, "بعدك") - 0.15, p = pop(t, tb, 0.45); withT(-300, 0, p, p, 0, () => { T("👤", 0, 0, { size: 110, a: a * clamp(p * 2) }); T("من بعدك", 0, 100, { size: 34, color: C.navy, a: a * clamp(p * 2) }); });
  if (t > tb) { arrow(-140, 0, -210, 0, C.teal, 6, a * P(t, tb, 0.3), 18); const k = pop(t, tb + 0.3, 0.4); withT(-300, -120, k, k, 0, () => { circle(0, 0, 34, C.teal, a * clamp(k * 2)); T("✓", 0, 3, { size: 38, color: "#fff", a: a * clamp(k * 2) }); }); }
}
function gEyes(t, a) {
  withT(0, 120, 0.8, 0.8, 0, () => { fillRR(-230, -150, 460, 290, 24, C.navy, a, 26); fillRR(-210, -130, 420, 250, 14, "#26324a", a); fillRR(-280, 140, 560, 30, 15, C.card2, a); spy(0, 10, 0.75, a); });
  [["🌐", "المواقع", "المواقع", 330], ["📡", "المزود", "ومزود", 0], ["🏫", "العمل · الجامعة", "وعملك", -330]].forEach(([ic, lab, w, x]) => { const tw = AT(4, w) - 0.15, p = pop(t, tw, 0.45), y = -170;
    if (t < tw - 0.05) { fillRR(x - 110, y - 90, 220, 180, 34, hexA(C.navy, 0.05), a); T("؟", x, y, { size: 70, color: hexA(C.navy, 0.25), a }); return; }
    const dx = -x, dy = 120 - y, d = Math.hypot(dx, dy); withT(x, y, 0.82 * p, 0.82 * p, 0, () => watcher(0, 0, ic, "", a * clamp(p * 2), [dx / d, dy / d])); T(lab, x, y + 118, { size: 30, color: C.navy, a: a * clamp(p * 2) }); });
}
function gWho(t, a) {
  const p = pop(t, AT(5, "الاسم") - 0.1, 0.5), q = pop(t, AT(5, "قبعة") - 0.1, 0.5), g = pop(t, AT(5, "أشباح") - 0.2, 0.5);
  withT(0, -150, p, p, 0, () => { fillRR(-240, -54, 480, 108, 54, C.navy, a * clamp(p * 2), 20); T("Incognito", 0, 4, { size: 58, color: "#fff", fam: "mono", a: a * clamp(p * 2) }); });
  withT(-80, 90, q, q, 0, () => { circle(0, 0, 140, "#ffffff", a * clamp(q * 2), 24); spy(0, 0, 1.05, a * clamp(q * 2), C.navy); });
  if (g > 0) { arrow(80, 90, 170, 90, C.red, 6, a * clamp(g * 2), 18); withT(250, 90 + Math.sin(t * 3) * 10, g, g, 0, () => T("👻", 0, 0, { size: 110, a: a * clamp(g * 2) })); }
}
function gCourt(t, a) {
  const m = eio(P(t, L0(7) - 0.2, 0.8)); seg(-340, -150, 340, -150, C.line, 10, a); seg(-340, -150, lerp(-340, 340, 0.1 + 0.9 * m), -150, C.teal, 10, a);
  [["2020", "⚖️", "دعوى جماعية", 340, L0(6)], ["2024", "🤝", "تسوية", -340, L0(7)]].forEach(([y, ic, lab, x, t0]) => { const p = pop(t, t0 + 0.1, 0.45); withT(x, -150, p, p, 0, () => { circle(0, 0, 62, "#ffffff", a * clamp(p * 2), 18); ring(0, 0, 62, C.teal, 5, a * clamp(p * 2)); T(ic, 0, 4, { size: 62, a: a * clamp(p * 2) }); });
    T(y, x, -240, { size: 42, fam: "mono", color: C.navy, a: a * clamp(p * 2) }); });
  if (t > L0(7)) { const r = P(t, L0(7) + 0.2, 0.3), u = eio(P(t, L0(7) + 0.4, Math.max(1.2, L1(7) - L0(7) - 0.6)));
    withT(0, 110, 0.7, 0.7, 0, () => records(0, 0, t, L0(7) - 0.4, a * r, 30, -260)); withT(0, 250, 1, 1, 0, () => { fillRR(-240, -42, 480, 84, 42, "#ffffff", a * r, 10); T("🗑️ " + Math.round(lerp(0, 1e9, u)).toLocaleString("en-US") + "+", 0, 4, { size: 44, fam: "mono", color: C.teal, a: a * r }); }); }
}
// ---------------------------------------------------------------- the stage: panels, contents, the seedling on the line
SCENES.stage = (t) => {
  const ea = endA(t) * (1 - 0.7 * win(t, L0(8) - 0.3, L0(9) - 0.2, 0.3)); if (ea <= 0) return; const fl = focus(t, "lie"), ft = focus(t, "truth"), sd = sideAt(t);
  // the panels open on frame 0: the lie first, the truth below, still empty
  panel(LIE, t, fl, ea); panel(TRU, t, ft, ea);
  divider(t, ea);
  // lie side
  const [lx, ly] = PC(LIE); const la = (k) => ea * (0.35 + 0.65 * fl) * k;
  const li = t < L0(5) - 0.3 ? "inc" : "who";
  if (li === "inc") withT(lx, ly, 1, 1, 0, () => gIncognito(t, la(1), pop(t, t < L0(1) ? 0.6 : AT(1, "يعرف") - 0.1, 0.45)));
  else withT(lx, ly - 12, 1, 1, 0, () => gWho(t, la(1)));
  // truth side
  const [tx, ty] = PC(TRU); const ta2 = ea * (0.35 + 0.65 * ft);
  if (t < L0(2) - 0.3) T("؟", tx, ty, { size: 220, color: hexA(C.teal, 0.25), a: ea });
  else { const k = (i0, i1) => win(t, L0(i0) - 0.3, i1 != null ? L0(i1) - 0.2 : 1e9, 0.25);
    const kp = k(2, 3), kd = k(3, 4), ke = k(4, 6), kc = t >= L0(6) - 0.3 ? P(t, L0(6) - 0.3, 0.25) : 0;
    if (kp > 0) withT(tx, ty, 0.85, 0.85, 0, () => gProof(t, ta2 * kp)); if (kd > 0) withT(tx, ty, 1, 1, 0, () => gDevice(t, ta2 * kd));
    if (ke > 0) withT(tx, ty - 6, 0.85, 0.85, 0, () => gEyes(t, ta2 * ke)); if (kc > 0) withT(tx, ty - 12, 0.8, 0.8, 0, () => gCourt(t, ta2 * kc)); }
  // the seedling: on the line, at the side that is not speaking
  const pose = t < L0(1) - 0.2 ? "confused" : t < L0(2) - 0.2 ? "board" : t < L0(5) - 0.2 ? "inspect" : t < L0(6) - 0.2 ? "shrug" : "clipboard";
  const x = 150, cut = [2, 5, 6, 8].some((li2) => win(t, L0(li2) - 0.35, L0(li2) + 0.2, 0.15) > 0), hop = cut ? Math.sin(P(t, L0([2, 5, 6, 8].find((li2) => win(t, L0(li2) - 0.35, L0(li2) + 0.2, 0.15) > 0)) - 0.35, 0.55) * Math.PI) * 80 : 0;
  SEED(pose, x, DIV + 40 - hop, 310, ea);
};
// ---------------------------------------------------------------- the rating: a full-width card over the divider, both panels dimmed
SCENES.rate = (t) => {
  const s0 = L0(8) - 0.3, s1 = L0(9) - 0.2; if (t < s0 || t > s1 + 0.3) return; const a = P(t, s0, 0.3) * (1 - P(t, s1, 0.3));
  fillRR(70, 650, 940, 560, 48, "#ffffff", a * 0.97, 40); strokeRR(70, 650, 940, 560, 48, hexA(C.gold, 0.6), 4, a); T("تصنيف الكذبة", 540, 730, { size: 52, color: C.navy, a });
  const X0 = 140, W0 = 800, Y0 = 830; [["كاذبة ✗", C.red], ["تسويقية 📢", C.gold], ["صحيحة ✓", C.teal]].forEach(([s, col], i) => { fillRR(X0 + i * (W0 / 3) + 6, Y0, W0 / 3 - 12, 60, 30, hexA(col, 0.85), a); T(s, X0 + (i + 0.5) * (W0 / 3), Y0 + 100, { size: 34, color: C.navy, a }); });
  const u = eio(P(t, L0(8) + 0.2, 1.1)), wob = Math.sin(t * 14) * 30 * (1 - u), nx = lerp(X0 + W0 - 40, X0 + W0 / 2, u) + wob; poly([[nx - 22, Y0 - 46], [nx + 22, Y0 - 46], [nx, Y0 - 6]], null, 0, a, true, C.navy); circle(nx, Y0 - 58, 14, C.navy, a);
  const st = AT(8, "تسويقية") + 0.1, k = P(t, st, 0.28), sk = imp(t, st + 0.28, 0.4) * Math.sin(t * 60) * 10;
  if (k > 0) withT(540 + sk, 1090, lerp(2.2, 1, eio(k)), lerp(2.2, 1, eio(k)), -0.12, () => { strokeRR(-260, -70, 520, 140, 24, C.gold, 11, a * clamp(k * 2)); strokeRR(-246, -56, 492, 112, 16, C.gold, 4, a * clamp(k * 2)); T("كذبة تسويقية", 0, 6, { size: 66, color: C.gold, a: a * clamp(k * 2) }); });
};
// ---------------------------------------------------------------- the end: the panels fold away, the seedling pulls the lie out by its roots, then the follow card
SCENES.outro = (t) => {
  const s0 = L0(9); if (t < s0 - 0.3) return; const e = eo(P(t, s0 - 0.2, 0.5)), tf = AT(9, "تابع") - 0.45, XO = 1 - eio(P(t, tf, 0.35));
  if (XO > 0) { const pull = Math.sin(t * 22) * 6 * (t < tf ? 1 : 0); SEED("uproot", 540 + pull, 1700 + (1 - e) * 600, 760, XO); headlineLine("شو الكذبة الجاية؟", 420, 46, s0 - 0.1, XO, { color: C.ink, marker: false }); headlineLine("اكتبها بالتعليقات 👇", 520, 80, AT(9, "اكتبها") - 0.05, XO, { em: "بالتعليقات", marker: true }); }
  if (t > tf) SEED("shrug", 540, 1780 + (1 - eo(P(t, tf, 0.5))) * 500, 640, 1);
  followOutro(t, 9);
};
SCENES.order = ["stage", "rate", "outro"];
window.collectSfx = () => {
  const e = [], ev = (t, k, v = 0) => e.push({ t: +t.toFixed(3), k, v });
  ev(0.02, "hit"); ev(0.6, "pop"); ev(AT(1, "يعرف") - 0.1, "pop", 1);
  [2, 5, 6, 8].forEach((li, i) => ev(L0(li) - 0.35, "swish", i));
  ev(L0(2) + 0.4, "card"); ev(AT(2, "مدينتي") - 0.1, "no"); ev(AT(2, "ومزود") - 0.1, "no", 1);
  ev(AT(3, "بعدك") - 0.15, "pop", 1); ev(AT(3, "بعدك") + 0.15, "found", 4);
  ["المواقع", "ومزود", "وعملك"].forEach((w, i) => ev(AT(4, w) - 0.15, "no", i));
  ev(AT(5, "الاسم") - 0.1, "pop"); ev(AT(5, "قبعة") - 0.1, "pop", 1); ev(AT(5, "أشباح") - 0.2, "swish", 2);
  ev(L0(6) + 0.1, "hit"); ev(L0(7) + 0.1, "pop", 2); ev(L0(7) + 0.2, "rise", 2);
  ev(L0(8) + 0.2, "swish", 3); ev(AT(8, "تسويقية") + 0.38, "hit"); ev(AT(8, "تسويقية") + 0.4, "found", 9);
  { const tf = AT(9, "تابع") - 0.2, tt = Math.max(tf + 0.85, AT(9, "إنجاز") + 0.05); ev(tf, "card"); ev(tt - 0.04, "pop", 2); ev(tt + 0.04, "found", 9); ev(tt + 0.2, "rise", 3); }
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
